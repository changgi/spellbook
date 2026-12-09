import { describe, it, expect } from "vitest";
import {
  judge, lookup, emptyState, sampleState, searchUrl, toCsv,
  INSTITUTIONS, TYPES, LEXICON, GRADES, VERSION,
} from "../assets/spellbook.js";

const codes = (r) => r.findings.map((f) => f.code);
const goodRow = (i) => ({
  inst: INSTITUTIONS[i % INSTITUTIONS.length].id,
  form: "Joseon",
  title: `Record ${i}`,
  id: `ID-${i}`,
  date: "1920",
  url: `https://example.org/${i}`,
  verdict: "confirm",
});

describe("표기 사전", () => {
  it("조선을 찾는다", () => {
    const e = lookup("조선");
    expect(e.known).toBe(true);
    expect(e.term).toBe("조선");
    expect(e.type).toBe("country");
    expect(e.variants.length).toBe(7);
    expect(e.variants.map((v) => v.form)).toContain("Chosen");
  });

  it("영문 표기로도 같은 낱말을 찾는다", () => {
    const e = lookup("Chosen");
    expect(e.known).toBe(true);
    expect(e.term).toBe("조선");
    expect(e.asked).toBe("Chosen");
  });

  it("사전에 없는 낱말은 null", () => {
    expect(lookup("함흥차사")).toBe(null);
    expect(lookup("")).toBe(null);
  });

  it("앞뒤 공백을 지운다", () => {
    expect(lookup("  서울 ").term).toBe("서울");
  });

  it("사전은 11개 낱말", () => {
    expect(Object.keys(LEXICON).length).toBe(11);
  });
});

describe("시작 상태", () => {
  it("사전에 있는 낱말 — 표기는 모두 미시도", () => {
    const s = emptyState("서울");
    expect(s.known).toBe(true);
    expect(s.variants.every((v) => !v.tried)).toBe(true);
    expect(s.ledger).toEqual([]);
    expect(Object.values(s.instTried).every((v) => v === false)).toBe(true);
    expect(s.selected).toBe("Seoul");
  });

  it("사전에 없는 낱말 — 입력한 그대로 한 표기", () => {
    const s = emptyState("함흥");
    expect(s.known).toBe(false);
    expect(s.variants.length).toBe(1);
    expect(s.variants[0].form).toBe("함흥");
    expect(s.variants[0].custom).toBe(true);
    expect(s.variants[0].grade).toBe("C");
  });

  it("표본 — 조선 3표기·4기관·3건", () => {
    const s = sampleState();
    expect(s.variants.filter((v) => v.tried).length).toBe(3);
    expect(Object.values(s.instTried).filter(Boolean).length).toBe(4);
    expect(s.ledger.length).toBe(3);
  });
});

describe("판정", () => {
  const sample = judge(sampleState());

  it("표본 — 61.9 D", () => {
    expect(sample.score).toBe(61.9);
    expect(sample.grade).toBe("D");
    expect(sample.band).toBe("poor");
  });

  it("표본 — 네 축", () => {
    expect(sample.axes.variant).toBe(18.8);
    expect(sample.axes.inst).toBe(14.3);
    expect(sample.axes.find).toBe(13.3);
    expect(sample.axes.quality).toBe(15.5);
  });

  it("표본 — 통계", () => {
    expect(sample.stats.variants).toBe(7);
    expect(sample.stats.tried).toBe(3);
    expect(sample.stats.core).toBe(3);
    expect(sample.stats.coreTried).toBe(3);
    expect(sample.stats.instTried).toBe(4);
    expect(sample.stats.confirm).toBe(1);
    expect(sample.stats.probable).toBe(1);
    expect(sample.stats.hold).toBe(1);
  });

  it("표본 — 식별번호·링크 누락을 남긴다", () => {
    expect(codes(sample)).toContain("id_missing");
    expect(codes(sample)).toContain("url_missing");
    expect(codes(sample)).toContain("inst_untried");
  });

  it("네 축 합이 점수와 같다", () => {
    const sum = sample.axes.variant + sample.axes.inst + sample.axes.find + sample.axes.quality;
    expect(Math.abs(sum - sample.score)).toBeLessThan(0.11);
  });

  it("모두 시도하고 확인 3건이면 100 A+", () => {
    const s = sampleState();
    s.variants.forEach((v) => { v.tried = true; });
    INSTITUTIONS.forEach((i) => { s.instTried[i.id] = true; });
    s.ledger = [goodRow(0), goodRow(1), goodRow(2)];
    const r = judge(s);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
  });

  it("대장이 비면 no_ledger · 점수 하락", () => {
    const s = sampleState();
    s.ledger = [];
    const r = judge(s);
    expect(codes(r)).toContain("no_ledger");
    expect(r.score).toBeLessThan(61.9);
  });

  it("핵심 표기를 안 뒤지면 core_untried", () => {
    const s = emptyState("조선");
    s.variants[0].tried = true;   // Joseon (A)
    const r = judge(s);
    expect(codes(r)).toContain("core_untried");
    expect(r.findings.find((f) => f.code === "core_untried").data.list).toContain("Chosen");
  });

  it("표기 하나만 시도하면 thin_variants", () => {
    const s = emptyState("조선");
    s.variants[0].tried = true;
    expect(codes(judge(s))).toContain("thin_variants");
  });

  it("같은 기관·식별번호를 두 번 남기면 duplicate", () => {
    const s = sampleState();
    s.ledger.push({ ...goodRow(0), inst: s.ledger[0].inst, id: s.ledger[0].id });
    expect(codes(judge(s))).toContain("duplicate");
  });

  it("확인이 없으면 no_confirm", () => {
    const s = sampleState();
    s.ledger = [{ ...goodRow(0), verdict: "probable" }, { ...goodRow(1), verdict: "hold" }];
    expect(codes(judge(s))).toContain("no_confirm");
  });

  it("직접 더한 표기만 시도하면 custom_only", () => {
    const s = emptyState("함흥");
    s.variants[0].tried = true;
    s.ledger = [goodRow(0), goodRow(1), goodRow(2)];
    const r = judge(s);
    expect(codes(r)).toContain("custom_only");
  });

  it("사전 표기에 없는 표기를 더하면 커버리지가 나뉜다", () => {
    const s = emptyState("조선");
    s.variants.push({ form: "Tiosen", era: "20세기", basis: "지도", grade: "C", tried: false, custom: true });
    const r = judge(s);
    expect(r.stats.variants).toBe(8);
    expect(r.axes.variant).toBe(0);
  });
});

describe("검색 링크", () => {
  it("기관 7곳", () => {
    expect(INSTITUTIONS.length).toBe(7);
    expect(TYPES.length).toBe(4);
  });

  it("표기를 URL 인코딩한다", () => {
    const u = searchUrl("nara", "Government of Chosen");
    expect(u).toContain("catalog.archives.gov");
    expect(u).toContain("Government%20of%20Chosen");
  });

  it("한글 표기도 인코딩한다", () => {
    const u = searchUrl("hdb", "조선");
    expect(u).toContain("%EC%A1%B0%EC%84%A0");
  });

  it("없는 기관은 빈 문자열", () => {
    expect(searchUrl("nope", "Joseon")).toBe("");
  });

  it("기관마다 검색 주소가 다르다", () => {
    const urls = INSTITUTIONS.map((i) => i.url("Chosen"));
    expect(new Set(urls).size).toBe(7);
  });
});

describe("내보내기", () => {
  it("대장 CSV — 머리글과 행", () => {
    const csv = toCsv(sampleState());
    const lines = csv.trim().split("\n");
    expect(lines[0]).toContain("기관");
    expect(lines[0]).toContain("식별번호");
    expect(lines.length).toBe(4);
  });

  it("쉼표가 든 자료명을 따옴표로 감싼다", () => {
    const s = sampleState();
    s.ledger = [{ ...goodRow(0), title: "Report, 1923" }];
    expect(toCsv(s)).toContain('"Report, 1923"');
  });

  it("빈 대장도 머리글을 쓴다", () => {
    const s = sampleState();
    s.ledger = [];
    expect(toCsv(s).trim().split("\n").length).toBe(1);
  });
});

describe("상수", () => {
  it("버전과 등급 가중", () => {
    expect(VERSION).toBe("1.0.0");
    expect(GRADES.A).toBe(1);
    expect(GRADES.B).toBe(0.8);
    expect(GRADES.C).toBe(0.5);
  });
});
