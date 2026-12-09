/*!
 * app.js — Spellbook 화면. 판정은 spellbook.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import {
  judge, emptyState, sampleState, lookup, searchUrl, toCsv,
  INSTITUTIONS, TYPES, LEXICON, VERSION, RULE_DATE,
} from "./spellbook.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = sampleState();
let filter = "all";

const AXES = [
  { key: "variant", max: 35 },
  { key: "inst", max: 25 },
  { key: "find", max: 20 },
  { key: "quality", max: 20 },
];

const instName = (id) => {
  const i = INSTITUTIONS.find((x) => x.id === id);
  return i ? (EN ? i.en : i.ko) : id;
};
const gradeNote = (g) => (EN ? (g === "A" ? "Official" : g === "B" ? "Usage" : "Search only") : (g === "A" ? "공식" : g === "B" ? "관용" : "검색용"));

const T = {
  ko: {
    knownTerm: (t, n) => `사전에 있는 낱말 — ${t} · 표기 ${n}개`,
    unknownTerm: (t) => `사전에 없는 낱말 — ${t} : 직접 표기를 더하세요`,
    knownNote: (d) => d,
    unknownNote: (t) => `「${t}」은(는) 사전에 없습니다. 문헌에서 본 표기를 '표기 더하기'로 넣고, 첫 표기부터 하나씩 시도하세요.`,
    variantsNote: (n, a, b, c) => `표기 ${n}개 · A ${a} · B ${b} · C ${c}`,
    triedOn: "시도함",
    triedOff: "시도",
    triedAria: (f) => `${f} 시도 표시`,
    addOk: (f) => `${f} — 표기에 더했습니다.`,
    addNo: "표기를 입력하세요.",
    addDup: "이미 있는 표기입니다.",
    instNote: (f) => `지금 표기 — ${f}`,
    openSearch: "검색 열기",
    openAria: (inst, f) => `${inst}에서 ${f} 검색`,
    markOn: "뒤졌음",
    markOff: "안 뒤짐",
    markAria: (inst) => `${inst} 뒤진 곳으로 표시`,
    copiedLinks: "7곳 검색 링크를 복사했습니다.",
    copyFail: "복사하지 못했습니다.",
    ledgerNote: (n) => `대장 ${NF.format(n)}건`,
    ledgerEmpty: "아직 대장에 남긴 기록이 없습니다. 찾은 것을 한 줄씩 남기세요.",
    saveEntry: "대장에 더하기",
    entryNeed: "자료명을 입력하세요.",
    entryAdded: "대장에 더했습니다.",
    remove: "지우기",
    removeAria: (t) => `${t} 지우기`,
    removed: "대장에서 지웠습니다.",
    band: {
      ready: "보고에 쓸 수 있는 조사 — 남은 것은 사람이 확인할 몫",
      partial: "뒤진 곳이 넓어졌음 — 남은 핵심 표기부터",
      poor: "먼저 볼 자리 많음 — 핵심 표기와 기관부터",
    },
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 4 축`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "빈 곳을 찾지 못했습니다. 남은 것은 사람이 확인할 몫입니다.",
    axes: { variant: "표기 커버리지", inst: "기관 커버리지", find: "발견 기록", quality: "기록 품질" },
    code: {
      core_untried: {
        title: (d) => `핵심 표기를 아직 안 뒤짐 — ${d.n}개`,
        text: (d) => `${d.list} — 근거가 A인 표기입니다. 현행 표기만으로 찾은 결과는 같은 대상의 옛 기록을 놓칩니다.`,
      },
      thin_variants: {
        title: () => "표기를 하나만 시도함",
        text: (d) => `표기 ${d.total}개 가운데 ${d.n}개만 시도했습니다. 표기를 바꾸는 것이 이 도구의 전부입니다.`,
      },
      inst_untried: {
        title: (d) => `아직 안 뒤진 기관 — ${d.n}곳`,
        text: (d) => `${d.list}. 기관마다 소장 성격이 달라, 같은 표기로도 다른 기록이 나옵니다.`,
      },
      no_ledger: {
        title: () => "대장이 비어 있음",
        text: () => "찾은 것을 남기지 않으면 같은 자리를 다시 뒤집니다. 기관·표기·식별번호를 한 줄로 남기세요.",
      },
      verdict_missing: {
        title: (d) => `판정 없는 기록 — ${d.n}건`,
        text: (d) => `${d.rows ? d.rows.join(", ") : ""} 원문을 봤는지, 목록만 봤는지 적어야 다음 사람이 믿고 쓸 수 있습니다.`,
      },
      id_missing: {
        title: (d) => `식별번호 없는 기록 — ${d.n}건`,
        text: (d) => `${d.rows ? d.rows.join(", ") : ""} 식별번호가 없으면 다시 찾을 때 같은 자료인지 확인할 수 없습니다.`,
      },
      url_missing: {
        title: (d) => `링크 없는 기록 — ${d.n}건`,
        text: (d) => `${d.rows ? d.rows.join(", ") : ""} 검색 결과 주소를 붙여 두세요.`,
      },
      date_missing: {
        title: (d) => `연도 없는 기록 — ${d.n}건`,
        text: (d) => `${d.rows ? d.rows.join(", ") : ""} 자료의 연도를 적어 두세요.`,
      },
      duplicate: {
        title: (d) => `같은 기관·식별번호 — ${d.n}건`,
        text: (d) => `${d.rows ? d.rows.join(", ") : ""} 같은 자료를 두 번 남겼습니다.`,
      },
      no_confirm: {
        title: () => "확인한 기록이 없음",
        text: (d) => `대장 ${d.n}건이 모두 추정·보류입니다. 원문을 열어 확인한 기록을 하나는 남기세요.`,
      },
      custom_only: {
        title: () => "직접 더한 표기만 시도함",
        text: (d) => `직접 더한 ${d.n}개만 시도했습니다. 근거가 붙은 후보와 함께 대조하세요.`,
      },
    },
    fixLost: (v) => `−${v.toFixed(1)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 사람이 확인할 몫입니다.",
    fixNote: (n) => `확인 ${NF.format(n)}건`,
    next: {
      variant: "근거 A인 표기부터 검색해 보세요. 표기마다 결과가 얼마나 겹치는지 보면 어떤 철자로 기록이 만들어졌는지 드러납니다.",
      inst: "아직 뒤지지 않은 기관을 하나씩 열고, 뒤진 곳은 '뒤졌음'으로 표시하세요. 기관별 소장 성격이 다릅니다.",
      find: "찾은 것을 대장에 남기고 확인·추정·보류를 정하세요. 확인 3건이 발견 기록 만점입니다.",
      quality: "식별번호·링크·연도를 채우세요. 특히 식별번호가 없으면 다시 찾을 때 같은 자료인지 확인할 수 없습니다.",
    },
    report: (st) => {
      const r = judge(st);
      const L = [];
      const g = { A: 0, B: 0, C: 0 };
      st.variants.forEach((v) => { g[v.grade] = (g[v.grade] || 0) + 1; });
      L.push(`「${st.term}」의 표기 ${st.variants.length}개(근거 A ${g.A}·B ${g.B}·C ${g.C}) 가운데 ${r.stats.tried}개를 시도했습니다.`);
      L.push(`기관은 ${r.stats.instTotal}곳 가운데 ${r.stats.instTried}곳을 뒤졌고, 대장에 ${r.stats.ledger}건(확인 ${r.stats.confirm}·추정 ${r.stats.probable}·보류 ${r.stats.hold})을 남겼습니다.`);
      L.push(`판정은 ${r.score.toFixed(1)}점 ${r.grade} — 표기 ${r.axes.variant}/35 · 기관 ${r.axes.inst}/25 · 발견 ${r.axes.find}/20 · 품질 ${r.axes.quality}/20입니다.`);
      const missCore = st.variants.filter((v) => v.grade === "A" && !v.tried).map((v) => v.form);
      L.push(missCore.length ? `아직 시도하지 않은 핵심 표기는 ${missCore.join(", ")}입니다.` : "근거 A인 표기는 모두 시도했습니다.");
      const missInst = INSTITUTIONS.filter((i) => !st.instTried[i.id]).map((i) => (EN ? i.en : i.ko));
      L.push(missInst.length ? `아직 뒤지지 않은 기관은 ${missInst.join(", ")}입니다.` : "기관 7곳을 모두 뒤졌습니다.");
      L.push("이 판정은 검색을 얼마나 넓고 단단하게 했는지를 재는 것이며, 찾은 기록의 가치나 같은 대상인지 여부를 판정하지 않습니다. 동명이인·같은 이름의 다른 지명은 사람이 원문을 보고 가려야 합니다.");
      return L;
    },
    copied: "복사했습니다.",
    copiedLong: "보고 문장을 복사했습니다.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
  },
  en: {
    knownTerm: (t, n) => `In the lexicon — ${t} · ${n} spellings`,
    unknownTerm: (t) => `Not in the lexicon — ${t}: add spellings from the sources`,
    knownNote: (d) => d,
    unknownNote: (t) => `“${t}” is not in the lexicon. Add the spellings you met in the sources and try them one by one.`,
    variantsNote: (n, a, b, c) => `${n} spellings · A ${a} · B ${b} · C ${c}`,
    triedOn: "Tried",
    triedOff: "Try",
    triedAria: (f) => `Mark ${f} as tried`,
    addOk: (f) => `${f} — added to the spellings.`,
    addNo: "Enter a spelling.",
    addDup: "That spelling is already listed.",
    instNote: (f) => `Current spelling — ${f}`,
    openSearch: "Open search",
    openAria: (inst, f) => `Search ${inst} for ${f}`,
    markOn: "Searched",
    markOff: "Not yet",
    markAria: (inst) => `Mark ${inst} as searched`,
    copiedLinks: "Copied the seven search links.",
    copyFail: "Could not copy.",
    ledgerNote: (n) => `${NF.format(n)} records`,
    ledgerEmpty: "No record yet. Add what you find, one line at a time.",
    saveEntry: "Add to the ledger",
    entryNeed: "Enter a title.",
    entryAdded: "Added to the ledger.",
    remove: "Remove",
    removeAria: (t) => `Remove ${t}`,
    removed: "Removed from the ledger.",
    band: {
      ready: "A search you can report — what remains is for a person to check",
      partial: "Wider ground covered — start with the core spellings left",
      poor: "Many places to look first — core spellings and archives",
    },
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 4 axes`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No gap was found. What remains is for a person to check.",
    axes: { variant: "Spelling coverage", inst: "Archive coverage", find: "Findings", quality: "Record quality" },
    code: {
      core_untried: {
        title: (d) => `Core spellings not tried — ${d.n}`,
        text: (d) => `${d.list} — these carry evidence grade A. Searching only the current spelling loses the older records of the same subject.`,
      },
      thin_variants: {
        title: () => "Only one spelling tried",
        text: (d) => `${d.n} of ${d.total} spellings were tried. Changing the spelling is the whole point of this tool.`,
      },
      inst_untried: {
        title: (d) => `Archives not searched — ${d.n}`,
        text: (d) => `${d.list}. Each archive holds different material, so the same spelling returns different records.`,
      },
      no_ledger: {
        title: () => "The ledger is empty",
        text: () => "Without a record you will search the same place twice. Leave archive, spelling and identifier on one line.",
      },
      verdict_missing: {
        title: (d) => `Records without a verdict — ${d.n}`,
        text: (d) => `${d.rows ? d.rows.join(", ") : ""} Say whether you saw the original or only a catalogue entry.`,
      },
      id_missing: {
        title: (d) => `Records without an identifier — ${d.n}`,
        text: (d) => `${d.rows ? d.rows.join(", ") : ""} Without an identifier you cannot tell later whether it is the same item.`,
      },
      url_missing: {
        title: (d) => `Records without a link — ${d.n}`,
        text: (d) => `${d.rows ? d.rows.join(", ") : ""} Keep the result address with the record.`,
      },
      date_missing: {
        title: (d) => `Records without a year — ${d.n}`,
        text: (d) => `${d.rows ? d.rows.join(", ") : ""} Add the year of the item.`,
      },
      duplicate: {
        title: (d) => `Same archive and identifier — ${d.n}`,
        text: (d) => `${d.rows ? d.rows.join(", ") : ""} The same item was entered twice.`,
      },
      no_confirm: {
        title: () => "Nothing confirmed",
        text: (d) => `All ${d.n} records are estimated or held. Open one original and confirm it.`,
      },
      custom_only: {
        title: () => "Only your own spellings tried",
        text: (d) => `Only the ${d.n} spellings you added were tried. Compare them with the evidenced candidates.`,
      },
    },
    fixLost: (v) => `−${v.toFixed(1)} pts`,
    fixEmpty: "No points lost. What remains is for a person to check.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      variant: "Search the grade-A spellings first. Seeing how far the results overlap shows which spelling produced the records.",
      inst: "Open the archives you have not searched, one at a time, and mark each as searched. They hold different material.",
      find: "Put what you find in the ledger and give it a verdict. Three confirmed records fill the findings axis.",
      quality: "Fill identifier, link and year. Without an identifier you cannot tell later whether it is the same item.",
    },
    report: (st) => {
      const r = judge(st, "en");
      const L = [];
      const g = { A: 0, B: 0, C: 0 };
      st.variants.forEach((v) => { g[v.grade] = (g[v.grade] || 0) + 1; });
      L.push(`${r.stats.tried} of the ${st.variants.length} spellings for “${st.en || st.term}” were tried (evidence A ${g.A}, B ${g.B}, C ${g.C}).`);
      L.push(`${r.stats.instTried} of ${r.stats.instTotal} archives were searched, and the ledger holds ${r.stats.ledger} records (confirmed ${r.stats.confirm}, estimated ${r.stats.probable}, held ${r.stats.hold}).`);
      L.push(`The verdict is ${r.score.toFixed(1)} ${r.grade}: spellings ${r.axes.variant}/35, archives ${r.axes.inst}/25, findings ${r.axes.find}/20, quality ${r.axes.quality}/20.`);
      const missCore = st.variants.filter((v) => v.grade === "A" && !v.tried).map((v) => v.form);
      L.push(missCore.length ? `Core spellings not yet tried: ${missCore.join(", ")}.` : "Every grade-A spelling has been tried.");
      const missInst = INSTITUTIONS.filter((i) => !st.instTried[i.id]).map((i) => (EN ? i.en : i.ko));
      L.push(missInst.length ? `Archives not yet searched: ${missInst.join(", ")}.` : "All seven archives were searched.");
      L.push("This verdict measures how wide and how firm the search was. It does not judge the value of what was found, nor whether two records are the same subject; a person must check the original for namesakes and for places that share a name.");
      return L;
    },
    copied: "Copied.",
    copiedLong: "Copied the report sentences.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
  },
};

const t = T[EN ? "en" : "ko"];

const sevCount = (r, sev) => r.findings.filter((f) => f.severity === sev).length;

function renderTerm() {
  const known = state.known;
  const label = EN ? (state.en || state.term) : state.term;
  $("#term-status").textContent = known ? t.knownTerm(label, state.variants.length) : t.unknownTerm(state.term);
  $("#term-note").textContent = known ? t.knownNote(EN ? (state.noteEn || state.note) : state.note) : t.unknownNote(state.term);
  $("#term-input").value = state.asked || state.term;
}

function renderVariants() {
  const tb = $("#variant-body");
  tb.innerHTML = "";
  const g = { A: 0, B: 0, C: 0 };
  state.variants.forEach((v) => { g[v.grade] = (g[v.grade] || 0) + 1; });
  $("#add-note").textContent = t.variantsNote(state.variants.length, g.A, g.B, g.C);
  state.variants.forEach((v, i) => {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = v.form;
    tr.appendChild(th);
    for (const text of [EN ? (v.eraEn || v.era) : v.era, EN ? (v.basisEn || v.basis) : v.basis]) {
      const td = document.createElement("td");
      td.textContent = text;
      tr.appendChild(td);
    }
    const tdG = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "vc-chip";
    chip.dataset.k = v.grade === "A" ? "met" : v.grade === "B" ? "dead" : "noin";
    chip.textContent = `${v.grade} · ${gradeNote(v.grade)}`;
    tdG.appendChild(chip);
    tr.appendChild(tdG);
    const tdT = document.createElement("td");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "toggle";
    btn.dataset.on = v.tried ? "1" : "0";
    btn.setAttribute("aria-pressed", String(v.tried));
    btn.setAttribute("aria-label", t.triedAria(v.form));
    btn.textContent = v.tried ? t.triedOn : t.triedOff;
    btn.addEventListener("click", () => {
      state.variants[i].tried = !state.variants[i].tried;
      if (!state.variants[i].tried && state.selected === v.form) state.selected = state.variants.find((x) => x.tried)?.form || state.variants[0].form;
      render();
    });
    tdT.appendChild(btn);
    tr.appendChild(tdT);
    tb.appendChild(tr);
  });
}

function renderInstitutions() {
  const sel = $("#inst-select");
  const forms = state.variants.map((v) => v.form);
  if (!forms.includes(state.selected)) state.selected = forms[0] || "";
  sel.innerHTML = "";
  for (const f of forms) {
    const o = document.createElement("option");
    o.value = f;
    o.textContent = f;
    if (f === state.selected) o.selected = true;
    sel.appendChild(o);
  }
  $("#inst-note").textContent = t.instNote(state.selected);

  const grid = $("#inst-grid");
  grid.innerHTML = "";
  for (const inst of INSTITUTIONS) {
    const card = document.createElement("article");
    card.className = "inst-card";
    const head = document.createElement("div");
    head.className = "inst-card__head";
    const h = document.createElement("h3");
    h.textContent = EN ? inst.en : inst.ko;
    head.appendChild(h);
    const hold = document.createElement("p");
    hold.className = "inst-card__hold";
    hold.textContent = EN ? inst.holdEn : inst.holdKo;
    const row = document.createElement("div");
    row.className = "inst-card__row";
    const a = document.createElement("a");
    a.className = "btn small ghost";
    a.href = searchUrl(inst.id, state.selected);
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = t.openSearch;
    a.setAttribute("aria-label", t.openAria(EN ? inst.en : inst.ko, state.selected));
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "toggle";
    btn.dataset.on = state.instTried[inst.id] ? "1" : "0";
    btn.setAttribute("aria-pressed", String(state.instTried[inst.id]));
    btn.setAttribute("aria-label", t.markAria(EN ? inst.en : inst.ko));
    btn.textContent = state.instTried[inst.id] ? t.markOn : t.markOff;
    btn.addEventListener("click", () => {
      state.instTried[inst.id] = !state.instTried[inst.id];
      render();
    });
    row.append(a, btn);
    card.append(head, hold, row);
    grid.appendChild(card);
  }
}

function renderLedgerForm() {
  const instSel = $("#l-inst");
  if (!instSel.options.length) {
    for (const i of INSTITUTIONS) {
      const o = document.createElement("option");
      o.value = i.id;
      o.textContent = EN ? i.en : i.ko;
      instSel.appendChild(o);
    }
  }
  const formSel = $("#l-form");
  const keep = formSel.value;
  formSel.innerHTML = "";
  for (const v of state.variants) {
    const o = document.createElement("option");
    o.value = v.form;
    o.textContent = v.form;
    formSel.appendChild(o);
  }
  if (state.variants.some((v) => v.form === keep)) formSel.value = keep;
  else if (state.variants.some((v) => v.form === state.selected)) formSel.value = state.selected;
}

function renderLedger() {
  const tb = $("#ledger-body");
  tb.innerHTML = "";
  $("#ledger-note").textContent = t.ledgerNote(state.ledger.length);
  if (!state.ledger.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 7;
    td.textContent = t.ledgerEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  state.ledger.forEach((r, i) => {
    const tr = document.createElement("tr");
    const cells = [instName(r.inst), r.form, r.title, r.id, r.date];
    cells.forEach((c, k) => {
      const td = document.createElement(k === 0 ? "th" : "td");
      if (k === 0) td.scope = "row";
      td.textContent = c || "—";
      tr.appendChild(td);
    });
    const tdV = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "vc-chip";
    chip.dataset.k = r.verdict === "confirm" ? "met" : r.verdict === "probable" ? "dead" : "noin";
    chip.textContent = r.verdict === "confirm" ? (EN ? "Confirmed" : "확인") : r.verdict === "probable" ? (EN ? "Estimated" : "추정") : (EN ? "Held" : "보류");
    tdV.appendChild(chip);
    tr.appendChild(tdV);
    const tdR = document.createElement("td");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn small ghost";
    btn.textContent = t.remove;
    btn.setAttribute("aria-label", t.removeAria(r.title));
    btn.addEventListener("click", () => {
      state.ledger.splice(i, 1);
      $("#report-status").textContent = t.removed;
      render();
    });
    tdR.appendChild(btn);
    tr.appendChild(tdR);
    tb.appendChild(tr);
  });
}

function renderScore() {
  const r = judge(state, EN ? "en" : "ko");
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const passed = AXES.filter((a) => r.axes[a.key] >= a.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(passed);
  $("#c-high").textContent = String(sevCount(r, "high"));
  $("#c-med").textContent = String(sevCount(r, "med"));
  $("#c-low").textContent = String(sevCount(r, "low"));

  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const a of AXES) {
    const v = r.axes[a.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= a.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = t.axes[a.key];
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / a.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${a.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }

  const listBox = $("#findings");
  listBox.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    listBox.appendChild(li);
  }
  for (const f of list) {
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = c.title(f.data);
    head.appendChild(h);
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = c.text(f.data);
    body.append(head, p);
    li.append(badge, body);
    listBox.appendChild(li);
  }

  const fixBox = $("#fix-cards");
  fixBox.innerHTML = "";
  const ranked = AXES.map((a) => ({ a, lost: Math.round((a.max - r.axes[a.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    fixBox.appendChild(p);
  }
  top.forEach(({ a, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = t.axes[a.key];
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[a.key];
    card.append(num, h, lostEl, next);
    fixBox.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
    const li = document.createElement("li");
    li.textContent = `${c.title(f.data)} — ${c.text(f.data)}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport() {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(state)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function render() {
  renderTerm();
  renderVariants();
  renderInstitutions();
  renderLedgerForm();
  renderLedger();
  renderScore();
  renderReport();
}

function reportText() {
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl, okText) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = okText || t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function wire() {
  $("#look-btn").addEventListener("click", () => {
    const term = $("#term-input").value.trim();
    if (!term) return;
    state = emptyState(term);
    if (!state.known) state.type = $("#type-select").value;
    render();
    $("#variants").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#term-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); $("#look-btn").click(); }
  });
  $("#sample-load").addEventListener("click", () => {
    state = sampleState();
    $("#type-select").value = "country";
    render();
  });

  $("#add-variant").addEventListener("click", () => {
    const form = $("#add-form").value.trim();
    if (!form) { $("#add-note").textContent = t.addNo; return; }
    if (state.variants.some((v) => v.form.toLowerCase() === form.toLowerCase())) {
      $("#add-note").textContent = t.addDup;
      return;
    }
    state.variants.push({
      form,
      era: $("#add-era").value.trim() || "—",
      basis: $("#add-basis").value.trim() || (EN ? "Spelling met in a source" : "문헌에서 본 표기"),
      grade: $("#add-grade").value,
      tried: false,
      custom: true,
    });
    $("#add-form").value = "";
    $("#add-era").value = "";
    $("#add-basis").value = "";
    $("#add-note").textContent = t.addOk(form);
    render();
  });

  $("#inst-select").addEventListener("change", (e) => {
    state.selected = e.target.value;
    render();
  });
  $("#open-all").addEventListener("click", () => {
    const urls = INSTITUTIONS.map((i) => `${EN ? i.en : i.ko}: ${searchUrl(i.id, state.selected)}`).join("\n");
    copyText(urls, $("#report-status"), t.copiedLinks);
  });

  $("#add-entry").addEventListener("click", () => {
    const title = $("#l-title").value.trim();
    if (!title) { $("#ledger-note").textContent = t.entryNeed; return; }
    state.ledger.push({
      inst: $("#l-inst").value,
      form: $("#l-form").value,
      title,
      id: $("#l-id").value.trim(),
      date: $("#l-date").value.trim(),
      url: $("#l-url").value.trim(),
      verdict: $("#l-verdict").value,
    });
    $("#l-title").value = "";
    $("#l-id").value = "";
    $("#l-date").value = "";
    $("#l-url").value = "";
    $("#ledger-note").textContent = t.entryAdded;
    render();
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      render();
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status"), t.copiedLong));
  $("#export-md").addEventListener("click", () => {
    const md = `# ${EN ? "Search verdict" : "표기 조사 판정"} — ${state.term}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("spellbook-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    download("spellbook-ledger.csv", toCsv(state), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
render();
