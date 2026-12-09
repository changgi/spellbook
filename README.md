# Spellbook — 표기 하나가 백 년의 기록을 가른다

찾으려는 낱말을 넣으면 그 이름이 문서에 적혔던 **표기 후보**(시대·근거·등급), **기관별 검색 링크**,
찾은 기록을 남기는 **대장**을 만들고, 어디까지 뒤졌는지 100점으로 판정하는 정적 페이지입니다.
서버가 없고, 입력은 어디로도 전송되지 않습니다.

- 라이브: <https://changgi.github.io/spellbook/> (영문 `?lang=en`)
- 원본 자산: Claude 백업 세션 `c70ed4d2`(2026-08-14) 「해외 소장 한국 기록 발굴 강연 기획」 —
  `Chosen`·`Joseon`·`Corea` 표기가 검색 결과를 어떻게 가르는지 다룬 강연 자료와 대조 검색 기록
- 판정 규칙 버전: 2026-12-09

## 왜 표기인가

같은 땅, 같은 사람도 문서에 적힌 철자가 다릅니다. `Joseon`으로만 찾으면 1910~1945년 영문 문서의
`Chosen`이 통째로 빠지고, `Seoul`로만 찾으면 `Keijo`·`Gyeongseong`이 사라집니다.
이 도구는 **표기를 바꿔 가며 같은 자리를 여러 번 뒤지고, 그 이력을 남기는 일**을 돕습니다.

## 판정

| 축 | 만점 | 세는 것 |
| --- | --- | --- |
| 표기 커버리지 | 35 | 근거가 붙은 표기 후보를 얼마나 시도했나(등급 A 1.0 · B 0.8 · C 0.5로 가중) |
| 기관 커버리지 | 25 | 7개 기관 가운데 몇 곳을 뒤졌나 |
| 발견 기록 | 20 | 대장의 판정 — 확인 1 · 추정 0.7 · 보류 0.3, 만점 기준 확인 3건 |
| 기록 품질 | 20 | 대장 행의 식별번호·링크·연도가 붙었나 |

등급: A+ ≥95 · A ≥90 · B+ ≥85 · B ≥80 · C ≥70 · D ≥60 · F <60.

## 표기 등급

- **A · 공식** — 표기법·법령·공식 문서 (예: 2000년 문화관광부 고시 제2000-8호 「국어의 로마자 표기법」의 `Joseon`)
- **B · 관용** — 그 시대의 관용 (예: 19세기 서양 지도·서적의 `Corea`, 호텔·기업명에 남은 `Chosun`)
- **C · 검색용** — 파생·일본어 로마자 등 검색에만 쓰는 표기 (예: `Tyosen`, `Chōsen`, `Kyongsong`)

사전은 11개 낱말(조선·한국·서울·부산·인천·평양·제주·독도·한강·고종·대한제국)을 담고 있으며,
문헌에서 본 표기는 화면에서 직접 더할 수 있습니다. **확인하지 않은 표기를 지어내지 않습니다.**

## 기관 7곳

| 기관 | 소장 성격 | 검색 |
| --- | --- | --- |
| 미국 국립문서기록청(NARA) | 연방 문서·군 기록·사진 | `catalog.archives.gov/search?q=` |
| 미국 의회도서관(LoC) | 지도·신문·사진·필사본 | `loc.gov/search/?q=` |
| 영국 국립문서보관소(TNA) | 외교·식민지·선교 문서 | `discovery.nationalarchives.gov.uk/results/r?_q=` |
| 유럽문화유산(Europeana) | 유럽 각국 박물관·도서관 통합 | `europeana.eu/en/search?query=` |
| 인터넷 아카이브 | 디지털화된 책·정기간행물·지도 | `archive.org/search?query=` |
| 한국사데이터베이스(국사편찬위원회) | 국내 사료·번역·해외 소장 목록 | `db.history.go.kr/search/searchResult.do?searchWord=` |
| 국가기록원 | 정부 기록물·해외 소장 한국 관련 기록 | `archives.go.kr/next/search/listSubjectDescription.do?searchKeyword=` |

> LoC·Europeana·Gallica 같은 기관은 자동 요청을 403으로 막는 경우가 있습니다. 링크는 브라우저에서
> 정상으로 열리며, 열리지 않으면 주소를 그대로 주소창에 붙여 넣으세요. 이 도구는 기관 검색 결과를
> 읽지 않고, 링크만 만듭니다.

## 표본

`표본으로 보기` — 조선, 표기 7개 가운데 3개 시도, 기관 4/7, 대장 3건(확인 1·추정 1·보류 1).
**61.9 D** · 발견 3건(식별번호 없는 기록·링크 없는 기록·남은 기관). 모두 가상의 조사 기록입니다.

## 검증

```bash
npm test                                          # vitest 30
python3 scripts/e2e_check.py --shots snapshots    # Playwright 실조작 37
python3 scripts/live_check.py                     # 라이브 실조작
bash scripts/audit_local.sh 8193 reports/d17      # design-17 (17선)
python3 /workspace/ui-craft-harness/tests/verify_ui_craft.py --url URL --strict --gate
python3 harness/check.py --with-e2e --with-audit  # H1~H7
```

## 이 도구가 보지 못하는 것

- 검색 결과의 **내용**. 동명이인·같은 이름의 다른 지명은 사람이 원문을 보고 가려야 합니다.
- 기관 목록에 없는 소장처(대학 도서관·선교회 문서고·개인 소장).
- 표기 사전에 없는 낱말의 자동 로마자 변환 — 직접 더해야 합니다.
- 검색 결과의 건수·품질. 점수는 **조사의 넓이와 단단함**을 재는 것이지 기록의 가치를 재지 않습니다.

## 파일

```
index.html               화면 (KO, ?lang=en 영문)
assets/spellbook.js      표기 사전·판정 엔진 (순수 함수)
assets/app.js            입력·그리기·내보내기
assets/app.css           화면 스타일
data/i18n-ko-en.json     영문 사전 (키 = 화면의 한국어, 표기 사전의 영문 필드 포함)
i18n.js                  사전에서 생성한 KO/EN 전환 (외부 요청 0)
scripts/                 아이콘·E2E·라이브·감사 보조
tests/spellbook.test.js  단위 테스트
harness/check.py         출시 전 점검 H1~H7
```

## 라이선스

MIT © 2026 송창기. 표기 사전은 공개된 표기법·문헌 관용을 정리한 것이며, 각 기관의 검색 결과와
해석은 사용자가 확인해야 합니다.
