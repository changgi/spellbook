#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Spellbook 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Spellbook — One spelling changes a century of records",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "One spelling changes a century of records",
        "og:description": "Joseon, Chosen, Corea — the same place under different spellings returns different records. Spellbook builds evidenced spelling candidates, archive search links and a finder's ledger, then says how wide the search really was.",
        "twitter:title": "Spellbook — One spelling changes a century of records",
        "twitter:description": "Spelling candidates, archive links and a finder's ledger on one screen. In the browser only.",
        "description": "Type a name and Spellbook builds spelling candidates with their era and evidence, search links for seven archives, and a ledger of what you find — then judges how wide and firm the search was. Nothing leaves the browser.",
    },
    "__css": "",
    # ── 머리말 ───────────────────────────────────────────────────
    "Spellbook 홈": "Spellbook home",
    "표기로 찾는 해외 기록": "Finding overseas records by spelling",
    "주요 섹션": "Main sections",
    "찾을 것": "Subject",
    "표기": "Spellings",
    "기관": "Archives",
    "판정": "Verdict",
    "대장": "Ledger",
    "보고서": "Report",
    "규칙": "Rules",
    "찾을 낱말로 바로 가기": "Skip to the subject",
    # ── 히어로 ───────────────────────────────────────────────────
    "같은 나라, 다른 이름": "One country, many names",
    "표기를 바꿔 다시 찾는다": "change the spelling, search again",
    "Joseon·Chosen·Corea — 같은 땅을 부르던 이름이 다르면 검색은 다른 결과를 냅니다. 낱말을 넣으면 시대와 근거가 붙은 표기 후보, 기관별 검색 링크, 찾은 기록을 남길 대장을 만들고 어디까지 뒤졌는지 판정합니다. 입력은 저장되지도 전송되지도 않습니다.": "Joseon, Chosen, Corea — when the names for the same ground differ, search returns different records. Type a name and Spellbook builds spelling candidates with their era and evidence, search links for each archive, and a ledger for what you find — then judges how far the search went. Nothing you type is stored or sent.",
    "표본으로 보기": "See the sample",
    "내 낱말 넣기": "Use my own term",
    "판정 규칙": "Verdict rules",
    "기관": "Archives",
    "낱말 사전": "lexicon terms",
    "점 만점": "out of 100",
    "전송": "sent",
    "표본 조사 판정 요약": "Sample search verdict summary",
    "표본 · 조선 (Chosen 조사)": "Sample · Joseon (a Chosen search)",
    "표기 7 · 기관 7": "7 spellings · 7 archives",
    "핵심 표기 3/3 · 기관 4/7": "core spellings 3/3 · archives 4/7",
    "네 축": "Four axes",
    "표기 커버리지": "Spelling coverage",
    "기관 커버리지": "Archive coverage",
    "발견 기록": "Findings",
    "기록 품질": "Record quality",
    "시도한 표기": "Spellings tried",
    "대장": "Ledger",
    "3건": "3",
    "확인": "Confirmed",
    "1건": "1",
    "남은 기관": "Archives left",
    "3곳": "3",
    # ── 01 찾을 것 ───────────────────────────────────────────────
    "01 — 찾을 것": "01 — Subject",
    "찾으려는 낱말 하나": "One term to look for",
    "나라·지명·인물을 넣으면 그 이름이 문서에 적혔던 표기를 시대와 근거와 함께 꺼냅니다. 사전에 없는 낱말은 그대로 한 표기로 시작하니, 문헌에서 본 표기를 직접 더하세요.": "Enter a country, a place or a person and Spellbook brings out the spellings that name carried in documents, with their era and evidence. A term outside the lexicon starts as a single spelling; add what you met in the sources yourself.",
    "낱말": "Term",
    "찾을 낱말": "Term to look for",
    "종류": "Type",
    "나라": "Country",
    "지명": "Place",
    "인물": "Person",
    "기관": "Organisation",
    "표기 후보 보기": "Show spelling candidates",
    "사전에 있는 낱말은 근거가 붙은 표기를, 없는 낱말은 입력한 그대로를 첫 후보로 시작합니다.": "A term in the lexicon brings evidenced spellings; a term outside it starts with exactly what you typed as the first candidate.",
    # ── 02 표기 ──────────────────────────────────────────────────
    "02 — 표기": "02 — Spellings",
    "이 이름은 어떤 철자로 적혔나": "How was this name written",
    "근거 등급 A는 표기법·법령·공식 문서, B는 그 시대의 관용, C는 일본어 로마자처럼 검색에만 쓰는 표기입니다. 시도한 표기는 판정에 들어갑니다.": "Evidence grade A is a romanisation rule, law or official document; B is the usage of the period; C is a form used only for searching, such as a Japanese romanisation. Spellings marked as tried count in the verdict.",
    "표기": "Spelling",
    "시대": "Era",
    "근거": "Evidence",
    "등급": "Grade",
    "시도": "Tried",
    "문헌에서 본 표기 더하기": "Add a spelling met in a source",
    "B · 관용": "B · usage",
    "A · 공식": "A · official",
    "C · 검색용": "C · search only",
    "더하기": "Add",
    # ── 03 기관 ──────────────────────────────────────────────────
    "03 — 기관": "03 — Archives",
    "어디부터 뒤질까": "Where to search first",
    "표기를 고르면 그 표기로 각 기관의 검색을 엽니다. 링크는 새 탭에서 열리고, 뒤진 기관은 직접 표시하세요. 기관마다 소장 성격이 달라 같은 표기로도 결과가 다릅니다.": "Pick a spelling and each archive's search opens with it. Links open in a new tab; mark the archives you have searched yourself. Each archive holds different material, so the same spelling returns different records.",
    "검색에 쓸 표기": "Spelling for the links",
    "지금 보는 표기": "Current spelling",
    "이 표기로 7개 링크 복사": "Copy the seven links",
    "일부 기관은 자동 요청을 막습니다. 링크가 열리지 않으면 브라우저 주소창에 그대로 붙여 넣으세요.": "Some archives block automated requests. If a link does not open, paste it into the browser address bar as it is.",
    # ── 04 판정 ──────────────────────────────────────────────────
    "04 — 판정": "04 — Verdict",
    "어디까지 뒤졌고, 어디가 비었나": "How far the search went, and where it is empty",
    "점수는 네 축의 합입니다. 점수와 별도로, 이 도구로는 판정할 수 없는 것(동명이인, 같은 이름의 다른 대상, 기관 목록에 없는 소장처)을 늘 함께 적습니다.": "The score is the sum of four axes. Apart from the score, the page always says what this tool cannot judge — namesakes, a different subject under the same name, and holdings outside the listed archives.",
    "판정 점수": "Verdict score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "발견한 것": "What was found",
    "다음에 할 일": "What to do next",
    "심각도 필터": "Filter by severity",
    "전체": "All",
    # ── 05 대장 ──────────────────────────────────────────────────
    "05 — 대장": "05 — Ledger",
    "찾은 것은 조건과 함께 남긴다": "Keep what you find, with its conditions",
    "기관·표기·식별번호·연도·링크·판정을 한 줄로 남깁니다. 확인은 원문을 봤을 때, 추정은 목록·요약만 봤을 때, 보류는 관련은 있으나 대상이 같은지 모를 때 씁니다.": "One line holds archive, spelling, identifier, year, link and verdict. Confirmed means you saw the original; estimated means you saw only a catalogue entry or summary; held means it is related but you cannot tell whether it is the same subject.",
    "대장에 더하기": "Add to the ledger",
    "자료명": "Title",
    "식별번호": "Identifier",
    "연도": "Year",
    "링크": "Link",
    "확인 — 원문을 봤다": "Confirmed — I saw the original",
    "추정 — 목록만 봤다": "Estimated — I saw only a catalogue entry",
    "보류 — 같은 대상인지 모르겠다": "Held — unsure it is the same subject",
    "식별번호와 링크가 있으면 나중에 다시 찾을 수 있습니다. 비워 두어도 대장에는 남고, 기록 품질에서만 감점됩니다.": "An identifier and a link let you find it again. Leaving them empty still keeps the record; only record quality loses points.",
    "지우기": "Remove",
    # ── 06 보고서 ────────────────────────────────────────────────
    "06 — 보고서": "06 — Report",
    "숫자에 조건을 붙여": "Put the conditions next to the numbers",
    "문장마다 그 숫자가 나온 조건(표기 수·기관 수·대장 건수·판정 규칙)을 함께 적습니다. 이 보고서는 기록의 가치를 판정하지 않고, 뒤진 자리와 남은 자리만 남깁니다.": "Every sentence carries the conditions that produced the number — spellings, archives, ledger entries and the rule version. This report does not judge the value of the records; it leaves the places searched and the places left.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 07 규칙 ──────────────────────────────────────────────────
    "07 — 규칙": "07 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "표기는 근거와 함께": "Spellings come with evidence",
    "사전의 표기는 표기법·법령·공식 문서(A), 그 시대의 관용(B), 검색에만 쓰는 파생 표기(C)로 나눕니다. 근거가 약한 표기는 적게 세고, 확인하지 않은 표기를 지어내지 않습니다.": "Each spelling is graded A (a romanisation rule, law or official document), B (the usage of its period) or C (a derived form used only for searching). Weaker evidence counts for less, and no spelling is invented without a source.",
    "뒤진 자리와 찾은 것": "The ground covered and what was found",
    "표기 커버리지 35 · 기관 커버리지 25 · 발견 기록 20 · 기록 품질 20입니다. 확인 1점, 추정 0.7점, 보류 0.3점으로 세고, 만점 기준은 확인 3건입니다. 점수는 조사가 얼마나 넓고 단단한지를 재는 것이지 기록의 가치를 재는 것이 아닙니다.": "Spelling coverage 35, archive coverage 25, findings 20 and record quality 20. A confirmed record counts 1, an estimate 0.7 and a held record 0.3; three confirmed records fill the axis. The score measures how wide and firm the search was, not the value of the records.",
    "입력은 남지 않는다": "Nothing you type stays",
    "낱말과 대장은 브라우저 안에서만 다루고, 저장하거나 전송하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상의 조사 기록입니다.": "Terms and ledger entries live in the browser only; nothing is stored or sent. The report and CSV are made only when the user saves them. Every sample is an invented search.",
    "같은 표기라도 다른 대상을 가리킬 수 있습니다(동명이인·다른 나라의 같은 지명). 이 도구는 검색 결과의 내용을 보지 않으므로, 대장의 판정은 사람이 원문을 보고 정해야 합니다. 기관 목록은 널리 쓰이는 7곳이며, 소장처가 더 있으면 표기 링크를 직접 만들어 쓰세요.": "The same spelling can point to a different subject — a namesake, or a place of the same name in another country. This tool does not read the search results, so a person must set each verdict after seeing the original. The archive list covers seven widely used institutions; for others, build the search link yourself.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "낱말의 표기 후보와 기관별 검색 링크를 만들고, 찾은 기록을 대장으로 남겨 해외 소장 한국 기록 조사의 빈 곳을 가리는 정적 페이지입니다. 입력을 저장하거나 어디로 보내지 않습니다.": "A static page that builds spelling candidates and archive search links, keeps the records you find in a ledger, and shows where an overseas-Korean-records search is still empty. It neither stores nor sends your input.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "User guide",
    "MIT 라이선스": "MIT licence",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 표기와 대장을 다룹니다. JavaScript를 켜 주세요.": "This tool works on spellings and the ledger in your browser. Please turn on JavaScript.",
}


def main() -> None:
    (ROOT / "data" / "i18n-ko-en.json").write_text(
        json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    keys = [k for k in DICT if not k.startswith("__")]
    print(f"{len(keys)} keys written")


if __name__ == "__main__":
    main()
