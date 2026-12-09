/*!
 * spellbook.js — 표기 하나가 백 년의 기록을 가른다.
 * 낱말을 넣으면 시대·근거가 붙은 표기 후보와 기관별 검색 링크를 만들고,
 * 어디까지 뒤졌는지(표기 × 기관)와 무엇을 찾았는지를 대장으로 판정한다.
 *
 * 순수 함수만 둔다(브라우저·Node 모두 같은 결과).
 *
 * 축
 *   ① 표기 커버리지   근거가 붙은 표기 후보를 얼마나 시도했나(근거 등급으로 가중)
 *   ② 기관 커버리지   어느 기관까지 뒤졌나
 *   ③ 발견 기록       대장에 남긴 기록과 그 판정(확인·추정·보류)
 *   ④ 기록 품질       식별번호·링크·날짜가 붙었나
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const GRADES = { A: 1.0, B: 0.8, C: 0.5 };

export const INSTITUTIONS = [
  {
    id: "nara",
    ko: "미국 국립문서기록청(NARA)",
    en: "U.S. National Archives (NARA)",
    holdKo: "연방 문서·군 기록·사진",
    holdEn: "Federal records, military files, photographs",
    url: (q) => `https://catalog.archives.gov/search?q=${encodeURIComponent(q)}`,
  },
  {
    id: "loc",
    ko: "미국 의회도서관(LoC)",
    en: "Library of Congress",
    holdKo: "지도·신문·사진·필사본",
    holdEn: "Maps, newspapers, photographs, manuscripts",
    url: (q) => `https://www.loc.gov/search/?q=${encodeURIComponent(q)}`,
  },
  {
    id: "tna",
    ko: "영국 국립문서보관소(TNA)",
    en: "The National Archives (UK)",
    holdKo: "외교·식민지·선교 문서",
    holdEn: "Foreign, colonial and missionary papers",
    url: (q) => `https://discovery.nationalarchives.gov.uk/results/r?_q=${encodeURIComponent(q)}`,
  },
  {
    id: "europeana",
    ko: "유럽문화유산(Europeana)",
    en: "Europeana",
    holdKo: "유럽 각국 박물관·도서관 통합 검색",
    holdEn: "Aggregated museums and libraries across Europe",
    url: (q) => `https://www.europeana.eu/en/search?query=${encodeURIComponent(q)}`,
  },
  {
    id: "ia",
    ko: "인터넷 아카이브",
    en: "Internet Archive",
    holdKo: "디지털화된 책·정기간행물·지도",
    holdEn: "Digitised books, periodicals and maps",
    url: (q) => `https://archive.org/search?query=${encodeURIComponent(q)}`,
  },
  {
    id: "hdb",
    ko: "한국사데이터베이스(국사편찬위원회)",
    en: "Korean History Database (NIKH)",
    holdKo: "국내 사료·번역·해외 소장 자료 목록",
    holdEn: "Korean sources, translations and overseas holdings",
    url: (q) => `https://db.history.go.kr/search/searchResult.do?searchWord=${encodeURIComponent(q)}`,
  },
  {
    id: "nAK",
    ko: "국가기록원",
    en: "National Archives of Korea",
    holdKo: "정부 기록물·해외 소장 한국 관련 기록",
    holdEn: "Government records and overseas Korean holdings",
    url: (q) => `https://www.archives.go.kr/next/search/listSubjectDescription.do?searchKeyword=${encodeURIComponent(q)}`,
  },
];

export const TYPES = [
  { id: "country", ko: "나라", en: "Country" },
  { id: "place", ko: "지명", en: "Place" },
  { id: "person", ko: "인물", en: "Person" },
  { id: "org", ko: "기관", en: "Organisation" },
];

/* 표기 사전 — 근거가 확인되는 것만 담는다. 등급 A는 표기법·법령·공식 문서,
   B는 그 시대의 관용, C는 파생·일본어 로마자처럼 검색에만 쓰는 표기. */
export const LEXICON = {
  조선: {
    en: "Joseon",
    type: "country",
    note: "국명. 1910~1945년에는 영문 문서에 Chosen이 쓰였고, 2000년 로마자 표기법 이후 Joseon이 현행입니다.",
    noteEn: "The name of the country. English documents of 1910–1945 used Chosen; since the 2000 romanisation rules, Joseon is current.",
    variants: [
      { form: "Joseon", era: "2000~현행", eraEn: "2000–present", basis: "문화관광부 고시 제2000-8호 「국어의 로마자 표기법」", basisEn: "Ministry of Culture notice 2000-8, Revised Romanization", grade: "A" },
      { form: "Chosen", era: "1910~1945", eraEn: "1910–1945", basis: "식민지기 영문 문서·여권·우표의 표기", basisEn: "Spelling of colonial-era English documents, passports and stamps", grade: "A" },
      { form: "Korea", era: "현행", eraEn: "Current", basis: "현행 영문 국명", basisEn: "Current English name of the country", grade: "A" },
      { form: "Chosun", era: "관용", eraEn: "Conventional", basis: "호텔·기업명에 남은 관용 표기", basisEn: "Conventional spelling kept in hotel and company names", grade: "B" },
      { form: "Corea", era: "19세기", eraEn: "19th century", basis: "19세기 서양 지도·서적의 표기", basisEn: "Spelling on 19th-century Western maps and books", grade: "B" },
      { form: "Tyosen", era: "1910~1945", eraEn: "1910–1945", basis: "일본어 로마자 표기의 옛 전사", basisEn: "Older transcription of the Japanese romanisation", grade: "C" },
      { form: "Chōsen", era: "1910~1945", eraEn: "1910–1945", basis: "일본어 '조선'의 로마자", basisEn: "Romanisation of the Japanese name for Joseon", grade: "C" },
    ],
  },
  한국: {
    en: "Korea",
    type: "country",
    note: "현행 국명. 문헌에는 나라 이름과 사람 이름(Korean)이 함께 걸립니다.",
    noteEn: "The current name of the country. In catalogues it also catches the adjective Korean.",
    variants: [
      { form: "Korea", era: "현행", eraEn: "Current", basis: "현행 영문 국명", basisEn: "Current English name of the country", grade: "A" },
      { form: "Korean", era: "현행", eraEn: "Current", basis: "사람·언어를 가리키는 형용사형", basisEn: "Adjective for people and language", grade: "B" },
      { form: "Corea", era: "19세기", eraEn: "19th century", basis: "19세기 서양 지도·서적의 표기", basisEn: "Spelling on 19th-century Western maps and books", grade: "B" },
      { form: "Chosen", era: "1910~1945", eraEn: "1910–1945", basis: "식민지기 영문 문서의 표기", basisEn: "Spelling of colonial-era English documents", grade: "A" },
      { form: "Hanguk", era: "현행", eraEn: "Current", basis: "국명의 로마자 표기(문헌에는 드묾)", basisEn: "Romanised Korean name, rare in Western sources", grade: "C" },
    ],
  },
  서울: {
    en: "Seoul",
    type: "place",
    note: "수도. 일제강점기 문서에는 Keijo·Gyeongseong이 섞여 쓰였습니다.",
    noteEn: "The capital. Documents of the colonial period mix Keijo and Gyeongseong.",
    variants: [
      { form: "Seoul", era: "현행", eraEn: "Current", basis: "현행 로마자 표기", basisEn: "Current romanisation", grade: "A" },
      { form: "Hanseong", era: "1394~1910", eraEn: "1394–1910", basis: "조선시대 한성부의 표기", basisEn: "Spelling of Hanseong-bu in the Joseon period", grade: "B" },
      { form: "Gyeongseong", era: "1910~1945", eraEn: "1910–1945", basis: "경성의 로마자 표기", basisEn: "Romanisation of Gyeongseong", grade: "A" },
      { form: "Keijo", era: "1910~1945", eraEn: "1910–1945", basis: "일본식 지명 표기(경성)", basisEn: "Japanese form of the city name", grade: "A" },
      { form: "Kyongsong", era: "1910~1945", eraEn: "1910–1945", basis: "McCune-Reischauer식 표기", basisEn: "McCune-Reischauer form", grade: "C" },
      { form: "Söul", era: "20세기", eraEn: "20th century", basis: "분음부호를 쓰던 옛 표기", basisEn: "Older spelling with a diacritic", grade: "C" },
    ],
  },
  부산: {
    en: "Busan",
    type: "place",
    note: "항구도시. 영문 문서에는 Pusan과 Fusan이 함께 나옵니다.",
    noteEn: "A port city. English documents use both Pusan and Fusan.",
    variants: [
      { form: "Busan", era: "현행", eraEn: "Current", basis: "현행 로마자 표기", basisEn: "Current romanisation", grade: "A" },
      { form: "Pusan", era: "20세기", eraEn: "20th century", basis: "McCune-Reischauer식 표기", basisEn: "McCune-Reischauer form", grade: "A" },
      { form: "Fusan", era: "1910~1945", eraEn: "1910–1945", basis: "일본식 지명 표기", basisEn: "Japanese form of the city name", grade: "B" },
      { form: "Pusan-jin", era: "1900년대", eraEn: "1900s", basis: "개항장 표기(부산진)", basisEn: "Treaty-port spelling of Busanjin", grade: "C" },
    ],
  },
  인천: {
    en: "Incheon",
    type: "place",
    note: "개항장. 제물포라는 옛 이름으로도 검색해야 합니다.",
    noteEn: "A treaty port. Search the old name Jemulpo as well.",
    variants: [
      { form: "Incheon", era: "현행", eraEn: "Current", basis: "현행 로마자 표기", basisEn: "Current romanisation", grade: "A" },
      { form: "Inchon", era: "20세기", eraEn: "20th century", basis: "McCune-Reischauer식 표기", basisEn: "McCune-Reischauer form", grade: "A" },
      { form: "Chemulpo", era: "1883~1910", eraEn: "1883–1910", basis: "제물포의 서양식 표기", basisEn: "Western name of Jemulpo", grade: "B" },
      { form: "Jinsen", era: "1910~1945", eraEn: "1910–1945", basis: "일본식 지명 표기(인천)", basisEn: "Japanese form of the city name", grade: "B" },
    ],
  },
  평양: {
    en: "Pyongyang",
    type: "place",
    note: "평양은 영문 문서에서 Pyongyang과 Heijo로 갈립니다.",
    noteEn: "English documents split between Pyongyang and Heijo.",
    variants: [
      { form: "Pyongyang", era: "현행", eraEn: "Current", basis: "현행 표기", basisEn: "Current spelling", grade: "A" },
      { form: "Pyeongyang", era: "2000~", eraEn: "2000–", basis: "국어의 로마자 표기법에 따른 표기", basisEn: "Spelling under the Revised Romanization", grade: "B" },
      { form: "Heijo", era: "1910~1945", eraEn: "1910–1945", basis: "일본식 지명 표기(평양)", basisEn: "Japanese form of the city name", grade: "B" },
    ],
  },
  제주: {
    en: "Jeju",
    type: "place",
    note: "섬. 서양 지도에는 Quelpart가 먼저 나옵니다.",
    noteEn: "An island. Western maps print Quelpart first.",
    variants: [
      { form: "Jeju", era: "현행", eraEn: "Current", basis: "현행 로마자 표기", basisEn: "Current romanisation", grade: "A" },
      { form: "Cheju", era: "20세기", eraEn: "20th century", basis: "McCune-Reischauer식 표기", basisEn: "McCune-Reischauer form", grade: "A" },
      { form: "Quelpart", era: "17~19세기", eraEn: "17th–19th century", basis: "서양 지도에 실린 섬 이름", basisEn: "Island name printed on Western maps", grade: "B" },
    ],
  },
  독도: {
    en: "Dokdo",
    type: "place",
    note: "표기마다 주장이 다릅니다. 검색 결과를 인용할 때는 어느 쪽 표기로 찾았는지 함께 적어야 합니다.",
    noteEn: "Each spelling carries a claim. When citing a result, record which spelling found it.",
    variants: [
      { form: "Dokdo", era: "현행", eraEn: "Current", basis: "현행 로마자 표기", basisEn: "Current romanisation", grade: "A" },
      { form: "Tokto", era: "20세기", eraEn: "20th century", basis: "McCune-Reischauer식 표기", basisEn: "McCune-Reischauer form", grade: "B" },
      { form: "Liancourt Rocks", era: "1849~", eraEn: "1849–", basis: "프랑스 포경선이 붙인 서양 이름", basisEn: "Western name given by a French whaling ship", grade: "A" },
      { form: "Takeshima", era: "1905~", eraEn: "1905–", basis: "일본 측 표기", basisEn: "Japanese name for the islets", grade: "B" },
    ],
  },
  한강: {
    en: "Hangang",
    type: "place",
    note: "강 이름은 영문 문서에서 Han River로 번역되기도 합니다.",
    noteEn: "The river is also translated as Han River in English documents.",
    variants: [
      { form: "Hangang", era: "현행", eraEn: "Current", basis: "현행 로마자 표기", basisEn: "Current romanisation", grade: "A" },
      { form: "Han River", era: "현행", eraEn: "Current", basis: "번역 표기", basisEn: "Translated name", grade: "A" },
      { form: "Han-gang", era: "20세기", eraEn: "20th century", basis: "옛 로마자 표기", basisEn: "Older romanisation", grade: "B" },
    ],
  },
  고종: {
    en: "Gojong",
    type: "person",
    note: "인물 이름은 Gojong·Kojong이 섞입니다. 영문 문서에는 'Emperor of Korea'로만 적히기도 합니다.",
    noteEn: "Gojong and Kojong are mixed. English documents sometimes give only 'Emperor of Korea'.",
    variants: [
      { form: "Gojong", era: "현행", eraEn: "Current", basis: "현행 로마자 표기", basisEn: "Current romanisation", grade: "A" },
      { form: "Kojong", era: "20세기", eraEn: "20th century", basis: "McCune-Reischauer식 표기", basisEn: "McCune-Reischauer form", grade: "A" },
      { form: "Emperor of Korea", era: "1897~1910", eraEn: "1897–1910", basis: "당시 영문 문서의 호칭", basisEn: "Title used in English documents of the time", grade: "B" },
      { form: "Go-jong", era: "관용", eraEn: "Conventional", basis: "음절을 나눈 관용 표기", basisEn: "Conventional hyphenated spelling", grade: "C" },
    ],
  },
  대한제국: {
    en: "Korean Empire",
    type: "country",
    note: "1897~1910년의 국호. 영문 문서에는 Korean Empire로 적혔습니다.",
    noteEn: "The name of the state from 1897 to 1910. English documents write Korean Empire.",
    variants: [
      { form: "Korean Empire", era: "1897~1910", eraEn: "1897–1910", basis: "당시 공식 영문 국호", basisEn: "Official English name at the time", grade: "A" },
      { form: "Daehan Jeguk", era: "1897~1910", eraEn: "1897–1910", basis: "국호의 로마자 표기", basisEn: "Romanised Korean name", grade: "B" },
      { form: "Taehan Cheguk", era: "1897~1910", eraEn: "1897–1910", basis: "McCune-Reischauer식 표기", basisEn: "McCune-Reischauer form", grade: "C" },
    ],
  },
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();

export function lookup(term) {
  const key = norm(term);
  if (!key) return null;
  if (LEXICON[key]) return { term: key, ...LEXICON[key], known: true };
  const en = Object.keys(LEXICON).find((k) => LEXICON[k].variants.some((v) => v.form.toLowerCase() === key.toLowerCase()));
  if (en) return { term: en, ...LEXICON[en], known: true, asked: key };
  return null;
}

export function emptyState(term) {
  const entry = lookup(term);
  return {
    term: entry ? entry.term : norm(term),
    asked: entry && entry.asked ? entry.asked : norm(term),
    type: entry ? entry.type : "place",
    known: Boolean(entry),
    en: entry ? entry.en : "",
    note: entry ? entry.note : "",
    noteEn: entry ? entry.noteEn : "",
    variants: entry
      ? entry.variants.map((v) => ({ ...v, tried: false, custom: false }))
      : [{ form: norm(term), era: "현행", basis: "입력한 낱말 그대로", grade: "C", tried: false, custom: true }],
    instTried: Object.fromEntries(INSTITUTIONS.map((i) => [i.id, false])),
    ledger: [],
    selected: entry ? entry.variants[0].form : norm(term),
  };
}

export function sampleState() {
  const s = emptyState("조선");
  for (const v of s.variants) if (["Joseon", "Chosen", "Korea"].includes(v.form)) v.tried = true;
  s.instTried.nara = true;
  s.instTried.loc = true;
  s.instTried.ia = true;
  s.instTried.tna = true;
  s.selected = "Chosen";
  s.ledger = [
    {
      inst: "nara",
      form: "Chosen",
      title: "Government-General of Chosen — annual report",
      id: "RG 84 / entry 215",
      date: "1923",
      url: "https://catalog.archives.gov/id/000000000",
      verdict: "confirm",
    },
    {
      inst: "ia",
      form: "Joseon",
      title: "The passing of Korea (scan)",
      id: "passing-of-korea",
      date: "1906",
      url: "https://archive.org/details/passingofkorea00homer",
      verdict: "probable",
    },
    {
      inst: "tna",
      form: "Chosen",
      title: "Colonial Office correspondence — Korea",
      id: "",
      date: "1905",
      url: "",
      verdict: "hold",
    },
  ];
  return s;
}

export function searchUrl(instId, form) {
  const inst = INSTITUTIONS.find((i) => i.id === instId);
  if (!inst) return "";
  return inst.url(norm(form));
}

const round1 = (v) => Math.round(v * 10) / 10;

function gradeOf(score) {
  if (score >= 95) return { grade: "A+", band: "ready" };
  if (score >= 90) return { grade: "A", band: "ready" };
  if (score >= 85) return { grade: "B+", band: "partial" };
  if (score >= 80) return { grade: "B", band: "partial" };
  if (score >= 70) return { grade: "C", band: "poor" };
  if (score >= 60) return { grade: "D", band: "poor" };
  return { grade: "F", band: "poor" };
}

const VERDICT_POINTS = { confirm: 1, probable: 0.7, hold: 0.3 };

export function judge(state, lang = "ko") {
  const variants = state.variants || [];
  const tried = variants.filter((v) => v.tried);
  const totalW = variants.reduce((s, v) => s + (GRADES[v.grade] || 0.5), 0) || 1;
  const triedW = tried.reduce((s, v) => s + (GRADES[v.grade] || 0.5), 0);
  const core = variants.filter((v) => v.grade === "A");
  const coreTried = core.filter((v) => v.tried);
  const instTried = INSTITUTIONS.filter((i) => state.instTried[i.id]);
  const ledger = state.ledger || [];
  const withVerdict = ledger.filter((r) => r.verdict);
  const pts = withVerdict.reduce((s, r) => s + (VERDICT_POINTS[r.verdict] || 0), 0);

  const variantScore = 35 * Math.min(1, triedW / totalW);
  const instScore = 25 * (instTried.length / INSTITUTIONS.length);
  const findScore = 20 * Math.min(1, pts / 3);
  const qualityRows = ledger.length
    ? ledger.reduce((s, r) => s + ((r.id ? 0.34 : 0) + (r.url ? 0.33 : 0) + (r.date ? 0.33 : 0)), 0) / ledger.length
    : 0;
  const qualityScore = 20 * qualityRows;
  const score = round1(Math.max(0, Math.min(100, variantScore + instScore + findScore + qualityScore)));
  const g = gradeOf(score);

  const rowsWith = (fn) => ledger.filter(fn);
  const missingId = rowsWith((r) => !r.id);
  const missingUrl = rowsWith((r) => !r.url);
  const missingDate = rowsWith((r) => !r.date);
  const missingVerdict = rowsWith((r) => !r.verdict);
  const seen = new Map();
  const dups = [];
  for (const r of ledger) {
    if (!r.id) continue;
    const key = `${r.inst}|${norm(r.id).toLowerCase()}`;
    if (seen.has(key)) dups.push(r);
    else seen.set(key, r);
  }

  const findings = [];
  const push = (code, severity, data, rows = []) => findings.push({ code, severity, data, rows });

  if (core.length && coreTried.length < core.length) {
    push("core_untried", "high", { list: core.filter((v) => !v.tried).map((v) => v.form).join(", "), n: core.length - coreTried.length }, []);
  }
  if (tried.length <= 1 && variants.length > 1) {
    push("thin_variants", "high", { n: tried.length, total: variants.length }, []);
  }
  const instLeft = INSTITUTIONS.filter((i) => !state.instTried[i.id]);
  if (instLeft.length) push("inst_untried", instLeft.length > 3 ? "med" : "low", { n: instLeft.length, total: INSTITUTIONS.length, list: instLeft.map((i) => (lang === "en" ? i.en : i.ko)).join(", ") }, []);
  if (!ledger.length) {
    push("no_ledger", "high", {}, []);
  } else {
    if (missingVerdict.length) push("verdict_missing", "med", { n: missingVerdict.length }, missingVerdict.map((r) => r.title));
    if (missingId.length) push("id_missing", "med", { n: missingId.length }, missingId.map((r) => r.title));
    if (missingUrl.length) push("url_missing", "low", { n: missingUrl.length }, missingUrl.map((r) => r.title));
    if (missingDate.length) push("date_missing", "low", { n: missingDate.length }, missingDate.map((r) => r.title));
    if (dups.length) push("duplicate", "med", { n: dups.length }, dups.map((r) => r.title));
    if (!withVerdict.some((r) => r.verdict === "confirm")) push("no_confirm", "med", { n: ledger.length }, []);
  }
  const customTried = tried.filter((v) => v.custom);
  if (customTried.length && customTried.length === tried.length) push("custom_only", "med", { n: customTried.length }, []);

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true,
    version: VERSION,
    ruleDate: RULE_DATE,
    score,
    grade: g.grade,
    band: g.band,
    axes: {
      variant: round1(variantScore),
      inst: round1(instScore),
      find: round1(findScore),
      quality: round1(qualityScore),
    },
    stats: {
      variants: variants.length,
      tried: tried.length,
      core: core.length,
      coreTried: coreTried.length,
      instTried: instTried.length,
      instTotal: INSTITUTIONS.length,
      ledger: ledger.length,
      confirm: withVerdict.filter((r) => r.verdict === "confirm").length,
      probable: withVerdict.filter((r) => r.verdict === "probable").length,
      hold: withVerdict.filter((r) => r.verdict === "hold").length,
      quality: round1(qualityRows * 100) / 100,
    },
    findings,
  };
}

export function toCsv(state) {
  const rows = state.ledger || [];
  const head = ["기관", "표기", "자료명", "식별번호", "연도", "링크", "판정"];
  const q = (v) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const inst = (id) => (INSTITUTIONS.find((i) => i.id === id) || {}).ko || id;
  return "\ufeff" + [head.map(q).join(","), ...rows.map((r) => [inst(r.inst), r.form, r.title, r.id, r.date, r.url, r.verdict].map(q).join(","))].join("\n") + "\n";
}

export function sampleOf(s) {
  return s;
}
