#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Spellbook 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (34, 48, 77)
SIGNAL = (161, 63, 38)
GREEN = (47, 93, 82)
TRACK = (231, 226, 212)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


def icons() -> None:
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Spellbook">\n'
        '<rect width="64" height="64" rx="13" fill="#22304d"/>\n'
        '<text x="32" y="43" text-anchor="middle" font-family="Georgia,serif" font-size="30" font-weight="700" fill="#f6f3e9">Aa</text>\n'
        '<rect x="16" y="49" width="32" height="3" rx="1.5" fill="#d47a60"/>\n'
        "</svg>\n"
    )
    (ASSETS / "favicon.svg").write_text(svg, encoding="utf-8")

    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        f = serif_b(int(size * 30 / 64))
        t = "Aa"
        box = d.textbbox((0, 0), t, font=f)
        d.text(((size - (box[2] - box[0])) / 2 - box[0], size * 0.20 - box[1]), t, font=f, fill=(246, 243, 233))
        d.rounded_rectangle([size * 0.25, size * 0.76, size * 0.75, size * 0.81], radius=int(size * 0.02), fill=(212, 122, 96))
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    d.text((74, 60), "Aa", font=serif_b(34), fill=(246, 243, 233))
    d.rectangle([78, 94, 104, 96], fill=(212, 122, 96))
    d.text((136, 58), "Spellbook", font=serif_b(40), fill=INK)
    d.text((138, 104), "표기로 찾는 해외 기록 · names, many spellings", font=sans(19), fill=MUT)

    d.text((64, 168), "같은 나라, 다른 이름", font=serif_b(56), fill=INK)
    d.text((64, 238), "표기를 바꿔 다시 찾는다", font=serif_b(56), fill=INK)
    d.text((64, 330), "Joseon·Chosen·Corea — 표기 후보와 기관별 검색 링크,", font=sans(23), fill=INK2)
    d.text((64, 366), "찾은 기록 대장으로 조사의 빈 곳을 가립니다.", font=sans(23), fill=INK2)

    d.rounded_rectangle([792, 140, 1140, 500], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((820, 164), "표본 · 조선 (Chosen 조사)", font=sans_b(19), fill=INK)
    d.rounded_rectangle([820, 200, 896, 278], radius=12, fill=(248, 231, 224), outline=SIGNAL, width=2)
    d.text((842, 218), "D", font=serif_b(40), fill=SIGNAL)
    d.text((916, 208), "60.8", font=serif_b(54), fill=NAVY)
    d.text((1046, 238), "/ 100", font=mono(22), fill=FAINT)
    x = 820
    for word, off in [("Joseon", False), ("Chosen", False), ("Korea", False), ("Corea", True)]:
        w = 18 + int(len(word) * 9.2)
        d.rounded_rectangle([x, 300, x + w, 328], radius=14, fill=(255, 254, 249) if not off else CARD, outline=RULE, width=1)
        d.text((x + 9, 306), word, font=mono(15), fill=NAVY if not off else FAINT)
        x += w + 6
    y = 352
    for label, value, col in [("표기 커버리지", "18.8 / 35", SIGNAL), ("기관 커버리지", "10.7 / 25", SIGNAL), ("발견 기록", "11.3 / 20", SIGNAL), ("기록 품질", "20.0 / 20", GREEN)]:
        d.text((820, y), label, font=sans(17), fill=INK2)
        d.text((1048, y), value, font=mono(16), fill=col)
        d.line([820, y + 28, 1112, y + 28], fill=RULE, width=1)
        y += 36
    d.text((64, 536), "changgi.github.io/spellbook · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
