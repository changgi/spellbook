/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 찾을 것": "01 — Subject",
"02 — 표기": "02 — Spellings",
"03 — 기관": "03 — Archives",
"04 — 판정": "04 — Verdict",
"05 — 대장": "05 — Ledger",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"1건": "1",
"3건": "3",
"3곳": "3",
"A · 공식": "A · official",
"B · 관용": "B · usage",
"C · 검색용": "C · search only",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"Joseon·Chosen·Corea — 같은 땅을 부르던 이름이 다르면 검색은 다른 결과를 냅니다. 낱말을 넣으면 시대와 근거가 붙은 표기 후보, 기관별 검색 링크, 찾은 기록을 남길 대장을 만들고 어디까지 뒤졌는지 판정합니다. 입력은 저장되지도 전송되지도 않습니다.": "Joseon, Chosen, Corea — when the names for the same ground differ, search returns different records. Type a name and Spellbook builds spelling candidates with their era and evidence, search links for each archive, and a ledger for what you find — then judges how far the search went. Nothing you type is stored or sent.",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"Spellbook 홈": "Spellbook home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"같은 나라, 다른 이름": "One country, many names",
"같은 표기라도 다른 대상을 가리킬 수 있습니다(동명이인·다른 나라의 같은 지명). 이 도구는 검색 결과의 내용을 보지 않으므로, 대장의 판정은 사람이 원문을 보고 정해야 합니다. 기관 목록은 널리 쓰이는 7곳이며, 소장처가 더 있으면 표기 링크를 직접 만들어 쓰세요.": "The same spelling can point to a different subject — a namesake, or a place of the same name in another country. This tool does not read the search results, so a person must set each verdict after seeing the original. The archive list covers seven widely used institutions; for others, build the search link yourself.",
"검색에 쓸 표기": "Spelling for the links",
"규칙": "Rules",
"근거": "Evidence",
"근거 등급 A는 표기법·법령·공식 문서, B는 그 시대의 관용, C는 일본어 로마자처럼 검색에만 쓰는 표기입니다. 시도한 표기는 판정에 들어갑니다.": "Evidence grade A is a romanisation rule, law or official document; B is the usage of the period; C is a form used only for searching, such as a Japanese romanisation. Spellings marked as tried count in the verdict.",
"기관": "Organisation",
"기관 커버리지": "Archive coverage",
"기관·표기·식별번호·연도·링크·판정을 한 줄로 남깁니다. 확인은 원문을 봤을 때, 추정은 목록·요약만 봤을 때, 보류는 관련은 있으나 대상이 같은지 모를 때 씁니다.": "One line holds archive, spelling, identifier, year, link and verdict. Confirmed means you saw the original; estimated means you saw only a catalogue entry or summary; held means it is related but you cannot tell whether it is the same subject.",
"기록 품질": "Record quality",
"나라": "Country",
"나라·지명·인물을 넣으면 그 이름이 문서에 적혔던 표기를 시대와 근거와 함께 꺼냅니다. 사전에 없는 낱말은 그대로 한 표기로 시작하니, 문헌에서 본 표기를 직접 더하세요.": "Enter a country, a place or a person and Spellbook brings out the spellings that name carried in documents, with their era and evidence. A term outside the lexicon starts as a single spelling; add what you met in the sources yourself.",
"남은 기관": "Archives left",
"낮음": "Low",
"낱말": "Term",
"낱말 사전": "lexicon terms",
"낱말과 대장은 브라우저 안에서만 다루고, 저장하거나 전송하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상의 조사 기록입니다.": "Terms and ledger entries live in the browser only; nothing is stored or sent. The report and CSV are made only when the user saves them. Every sample is an invented search.",
"낱말의 표기 후보와 기관별 검색 링크를 만들고, 찾은 기록을 대장으로 남겨 해외 소장 한국 기록 조사의 빈 곳을 가리는 정적 페이지입니다. 입력을 저장하거나 어디로 보내지 않습니다.": "A static page that builds spelling candidates and archive search links, keeps the records you find in a ledger, and shows where an overseas-Korean-records search is still empty. It neither stores nor sends your input.",
"내 낱말 넣기": "Use my own term",
"네 축": "Four axes",
"높음": "High",
"다음에 할 일": "What to do next",
"대장": "Ledger",
"대장에 더하기": "Add to the ledger",
"더하기": "Add",
"뒤진 자리와 찾은 것": "The ground covered and what was found",
"등급": "Grade",
"링크": "Link",
"만든 사람": "Made by",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(표기 수·기관 수·대장 건수·판정 규칙)을 함께 적습니다. 이 보고서는 기록의 가치를 판정하지 않고, 뒤진 자리와 남은 자리만 남깁니다.": "Every sentence carries the conditions that produced the number — spellings, archives, ledger entries and the rule version. This report does not judge the value of the records; it leaves the places searched and the places left.",
"문헌에서 본 표기 더하기": "Add a spelling met in a source",
"바닥글 링크": "Footer links",
"발견 기록": "Findings",
"발견한 것": "What was found",
"버전": "Version",
"보고서": "Report",
"보류 — 같은 대상인지 모르겠다": "Held — unsure it is the same subject",
"보통": "Medium",
"사용 안내": "User guide",
"사전에 있는 낱말은 근거가 붙은 표기를, 없는 낱말은 입력한 그대로를 첫 후보로 시작합니다.": "A term in the lexicon brings evidenced spellings; a term outside it starts with exactly what you typed as the first candidate.",
"사전의 표기는 표기법·법령·공식 문서(A), 그 시대의 관용(B), 검색에만 쓰는 파생 표기(C)로 나눕니다. 근거가 약한 표기는 적게 세고, 확인하지 않은 표기를 지어내지 않습니다.": "Each spelling is graded A (a romanisation rule, law or official document), B (the usage of its period) or C (a derived form used only for searching). Weaker evidence counts for less, and no spelling is invented without a source.",
"숫자에 조건을 붙여": "Put the conditions next to the numbers",
"시대": "Era",
"시도": "Tried",
"시도한 표기": "Spellings tried",
"식별번호": "Identifier",
"식별번호와 링크가 있으면 나중에 다시 찾을 수 있습니다. 비워 두어도 대장에는 남고, 기록 품질에서만 감점됩니다.": "An identifier and a link let you find it again. Leaving them empty still keeps the record; only record quality loses points.",
"심각도 필터": "Filter by severity",
"어디까지 뒤졌고, 어디가 비었나": "How far the search went, and where it is empty",
"어디부터 뒤질까": "Where to search first",
"연도": "Year",
"이 도구는 브라우저에서 표기와 대장을 다룹니다. JavaScript를 켜 주세요.": "This tool works on spellings and the ledger in your browser. Please turn on JavaScript.",
"이 이름은 어떤 철자로 적혔나": "How was this name written",
"이 표기로 7개 링크 복사": "Copy the seven links",
"인물": "Person",
"인쇄 · PDF": "Print · PDF",
"일부 기관은 자동 요청을 막습니다. 링크가 열리지 않으면 브라우저 주소창에 그대로 붙여 넣으세요.": "Some archives block automated requests. If a link does not open, paste it into the browser address bar as it is.",
"입력은 남지 않는다": "Nothing you type stays",
"자료명": "Title",
"전송": "sent",
"전체": "All",
"점 만점": "out of 100",
"점수는 네 축의 합입니다. 점수와 별도로, 이 도구로는 판정할 수 없는 것(동명이인, 같은 이름의 다른 대상, 기관 목록에 없는 소장처)을 늘 함께 적습니다.": "The score is the sum of four axes. Apart from the score, the page always says what this tool cannot judge — namesakes, a different subject under the same name, and holdings outside the listed archives.",
"종류": "Type",
"주요 섹션": "Main sections",
"지금 보는 표기": "Current spelling",
"지명": "Place",
"지우기": "Remove",
"찾으려는 낱말 하나": "One term to look for",
"찾은 것은 조건과 함께 남긴다": "Keep what you find, with its conditions",
"찾을 것": "Subject",
"찾을 낱말": "Term to look for",
"찾을 낱말로 바로 가기": "Skip to the subject",
"추정 — 목록만 봤다": "Estimated — I saw only a catalogue entry",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 점수": "Verdict score",
"표기": "Spelling",
"표기 7 · 기관 7": "7 spellings · 7 archives",
"표기 커버리지": "Spelling coverage",
"표기 커버리지 35 · 기관 커버리지 25 · 발견 기록 20 · 기록 품질 20입니다. 확인 1점, 추정 0.7점, 보류 0.3점으로 세고, 만점 기준은 확인 3건입니다. 점수는 조사가 얼마나 넓고 단단한지를 재는 것이지 기록의 가치를 재는 것이 아닙니다.": "Spelling coverage 35, archive coverage 25, findings 20 and record quality 20. A confirmed record counts 1, an estimate 0.7 and a held record 0.3; three confirmed records fill the axis. The score measures how wide and firm the search was, not the value of the records.",
"표기 후보 보기": "Show spelling candidates",
"표기는 근거와 함께": "Spellings come with evidence",
"표기로 찾는 해외 기록": "Finding overseas records by spelling",
"표기를 고르면 그 표기로 각 기관의 검색을 엽니다. 링크는 새 탭에서 열리고, 뒤진 기관은 직접 표시하세요. 기관마다 소장 성격이 달라 같은 표기로도 결과가 다릅니다.": "Pick a spelling and each archive's search opens with it. Links open in a new tab; mark the archives you have searched yourself. Each archive holds different material, so the same spelling returns different records.",
"표기를 바꿔 다시 찾는다": "change the spelling, search again",
"표본 · 조선 (Chosen 조사)": "Sample · Joseon (a Chosen search)",
"표본 조사 판정 요약": "Sample search verdict summary",
"표본으로 보기": "See the sample",
"핵심 표기 3/3 · 기관 4/7": "core spellings 3/3 · archives 4/7",
"확인": "Confirmed",
"확인 — 원문을 봤다": "Confirmed — I saw the original"
};
  var RULES = [];
  var TITLE_EN = "Spellbook — One spelling changes a century of records";
  var META_EN = {"og:locale": "en_US", "og:title": "One spelling changes a century of records", "og:description": "Joseon, Chosen, Corea — the same place under different spellings returns different records. Spellbook builds evidenced spelling candidates, archive search links and a finder's ledger, then says how wide the search really was.", "twitter:title": "Spellbook — One spelling changes a century of records", "twitter:description": "Spelling candidates, archive links and a finder's ledger on one screen. In the browser only.", "description": "Type a name and Spellbook builds spelling candidates with their era and evidence, search links for seven archives, and a ledger of what you find — then judges how wide and firm the search was. Nothing leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
