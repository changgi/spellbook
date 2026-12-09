#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""화면 실조작 검증 (Playwright) — 표본 → 표기 토글 → 기관 토글 → 대장 추가·삭제 →
낱말 바꾸기 → 사전에 없는 낱말 → 내보내기 → 영문판 → 모바일.

정적 서버를 이 프로세스 안에서 띄우고 실제 브라우저로 눌러 확인한다. 실패하면 종료코드 1.

사용법: python3 scripts/e2e_check.py [--shots snapshots]
"""
from __future__ import annotations

import argparse
import functools
import http.server
import os
import pathlib
import re
import socketserver
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parents[1]
for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")
sys.path.insert(0, str(ROOT / "scripts"))

import sandbox_browser as sb  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

HANGUL = re.compile(r"[\uac00-\ud7af]")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(directory: pathlib.Path, port: int = 0):
    handler = functools.partial(Quiet, directory=str(directory))
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", port), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--shots", default="")
    args = ap.parse_args()

    shots = pathlib.Path(args.shots) if args.shots else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)

    httpd = serve(ROOT)
    port = httpd.server_address[1]
    url = f"http://127.0.0.1:{port}/index.html"

    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        browser = sb.launch(p, attempts=5, retry_wait=(0.5, 1.0, 2.0, 3.0))
        ctx = browser.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True)
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))

        resp = None
        for _ in range(3):
            try:
                resp = page.goto(url, wait_until="load", timeout=30000)
                break
            except Exception:
                page.wait_for_timeout(500)
        page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)

        check("응답 200", resp is not None and resp.status == 200, str(resp.status if resp else "none"))
        check("h1 하나", page.locator("h1").count() == 1)
        check("표본 자동 판정 — 낱말 상태", "조선" in page.inner_text("#term-status"), page.inner_text("#term-status"))
        check("표본 점수 61.9", abs(float(page.inner_text("#score")) - 61.9) < 0.05, page.inner_text("#score"))
        check("등급 D", page.inner_text("#grade") == "D", page.inner_text("#grade"))
        check("표기 7행", page.locator("#variant-body tr").count() == 7, str(page.locator("#variant-body tr").count()))
        check("기관 7장", page.locator(".inst-card").count() == 7, str(page.locator(".inst-card").count()))
        check("대장 3행", page.locator("#ledger-body tr").count() == 3, str(page.locator("#ledger-body tr").count()))
        check("발견 3건", page.locator("#findings li").count() == 3, str(page.locator("#findings li").count()))
        check("네 축 막대", page.locator("#axis-bars .axis").count() == 4, str(page.locator("#axis-bars .axis").count()))
        check("할 일 카드 3장", page.locator("#fix-cards .fixcard").count() == 3, str(page.locator("#fix-cards .fixcard").count()))
        check("보고서 문장 6개", page.locator("#report-body li").count() == 6, str(page.locator("#report-body li").count()))
        check("기관 검색 링크 7개", page.locator(".inst-card a[href^='https://']").count() == 7, str(page.locator(".inst-card a[href^='https://']").count()))
        check("기관 링크 새 탭", page.locator(".inst-card a[target='_blank']").count() == 7, str(page.locator(".inst-card a[target='_blank']").count()))

        if shots:
            page.screenshot(path=str(shots / "spellbook-01-sample-1920.png"), full_page=True)

        # 표기 하나를 시도하면 점수가 오른다
        before = float(page.inner_text("#score"))
        page.locator("#variant-body tr").nth(3).locator("button.toggle").click()
        page.wait_for_timeout(300)
        after = float(page.inner_text("#score"))
        check("표기 토글 — 점수 상승", after > before, f"{before} → {after}")
        check("표기 토글 — 상태 바뀜", page.locator("#variant-body tr").nth(3).locator("button.toggle").get_attribute("aria-pressed") == "true")

        # 기관 하나를 뒤졌다고 표시하면 기관 커버리지가 오른다
        before = float(page.inner_text("#score"))
        page.locator(".inst-card").nth(3).locator("button.toggle").click()
        page.wait_for_timeout(300)
        after = float(page.inner_text("#score"))
        check("기관 토글 — 점수 상승", after > before, f"{before} → {after}")

        # 대장에 한 건 더한다
        page.select_option("#l-inst", "loc")
        page.select_option("#l-form", "Joseon")
        page.fill("#l-title", "Korean manuscripts, 1905")
        page.fill("#l-id", "MSS-1905-12")
        page.fill("#l-date", "1905")
        page.fill("#l-url", "https://www.loc.gov/item/19051234/")
        page.select_option("#l-verdict", "confirm")
        page.click("#add-entry")
        page.wait_for_timeout(300)
        check("대장 추가 — 4행", page.locator("#ledger-body tr").count() == 4, str(page.locator("#ledger-body tr").count()))
        check("대장 추가 — 확인 2건", page.locator("#ledger-body .vc-chip").filter(has_text="확인").count() == 2, str(page.locator("#ledger-body .vc-chip").count()))

        # 마지막 행을 지운다
        page.locator("#ledger-body tr").last.locator("button").click()
        page.wait_for_timeout(300)
        check("대장 삭제 — 3행", page.locator("#ledger-body tr").count() == 3, str(page.locator("#ledger-body tr").count()))

        # 표기를 직접 더한다
        page.fill("#add-form", "Tiosen")
        page.fill("#add-era", "1910~1945")
        page.fill("#add-basis", "지도 여백의 표기")
        page.select_option("#add-grade", "C")
        page.click("#add-variant")
        page.wait_for_timeout(300)
        check("표기 더하기 — 8행", page.locator("#variant-body tr").count() == 8, str(page.locator("#variant-body tr").count()))

        # 낱말을 바꾼다
        page.fill("#term-input", "서울")
        page.click("#look-btn")
        page.wait_for_timeout(500)
        check("낱말 바꾸기 — 서울 6표기", page.locator("#variant-body tr").count() == 6, str(page.locator("#variant-body tr").count()))
        check("낱말 바꾸기 — 안내 문장", "사전에 있는" in page.inner_text("#term-status"), page.inner_text("#term-status"))
        page.fill("#term-input", "함흥")
        page.click("#look-btn")
        page.wait_for_timeout(500)
        check("사전에 없는 낱말 — 1표기", page.locator("#variant-body tr").count() == 1, str(page.locator("#variant-body tr").count()))
        check("사전에 없는 낱말 — 안내", "사전에 없는" in page.inner_text("#term-status"), page.inner_text("#term-status"))

        # 표본으로 되돌리고 심각도 필터
        page.click("#sample-load")
        page.wait_for_timeout(400)
        check("표본 복귀 — 61.9", abs(float(page.inner_text("#score")) - 61.9) < 0.05, page.inner_text("#score"))
        page.click('.seg[data-sev="high"]')
        page.wait_for_timeout(200)
        check("높음 필터 0건", "찾지 못했습니다" in page.inner_text("#findings"), page.inner_text("#findings")[:30])
        page.click('.seg[data-sev="med"]')
        page.wait_for_timeout(200)
        check("보통 필터 1건", page.locator("#findings li").count() == 1, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="all"]')

        # 내보내기
        with page.expect_download() as dl:
            page.click("#export-csv")
        text = pathlib.Path(dl.value.path()).read_text(encoding="utf-8-sig")
        check("CSV 내려받기", "식별번호" in text.splitlines()[0] and text.count("\n") >= 4, text.splitlines()[0][:40])
        with page.expect_download() as dl2:
            page.click("#export-md")
        md = pathlib.Path(dl2.value.path()).read_text(encoding="utf-8")
        check("Markdown 내려받기", "표기 조사 판정" in md, md[:40])
        page.click("#copy-report")
        page.wait_for_timeout(300)

        # 영문판
        en = ctx.new_page()
        en.on("console", lambda m: errors.append("en:" + m.text) if m.type == "error" else None)
        en.goto(url + "?lang=en", wait_until="load")
        en.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)
        check("영문 html lang", en.evaluate("document.documentElement.lang") == "en", en.evaluate("document.documentElement.lang"))
        body = en.inner_text("body")
        ratio = len(HANGUL.findall(body)) / max(1, len(re.findall(r"[A-Za-z\uac00-\ud7af]", body)))
        check("영문판 한글 0.1% 미만", ratio < 0.001, f"{ratio:.4f}")
        check("영문 표본 점수 61.9", en.inner_text("#score") == "61.9", en.inner_text("#score"))
        check("영문 기관 7장", en.locator(".inst-card").count() == 7, str(en.locator(".inst-card").count()))
        if shots:
            en.screenshot(path=str(shots / "spellbook-06-en-1920.png"), full_page=True)
        en.close()

        # 모바일
        mob = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mp = mob.new_page()
        mp.on("console", lambda m: errors.append("m:" + m.text) if m.type == "error" else None)
        mp.goto(url, wait_until="load")
        mp.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)
        ow = mp.evaluate("Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
        check("390 가로 넘침 0", ow <= 1, f"{ow}px")
        small = mp.evaluate("""() => [...document.querySelectorAll('a,button,input,select,textarea,summary')]
            .filter(el => el.offsetParent !== null)
            .filter(el => Number(getComputedStyle(el).opacity) > 0.05)
            .filter(el => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && (r.height < 44 || r.width < 24); }).length""")
        check("390 터치 타겟 44px", small == 0, f"{small} small")
        if shots:
            mp.screenshot(path=str(shots / "spellbook-07-390.png"), full_page=True)
        mob.close()

        check("콘솔 오류 0", len(errors) == 0, "; ".join(errors[:3]))
        ctx.close()
        browser.close()

    passed = sum(1 for _, ok, _ in results if ok)
    print(f"\n{passed}/{len(results)} 통과")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
