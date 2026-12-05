# LAOYUTALKS 5.0 — Product Excellence Programme

Branch `feature/laoyutalks-v5`, cut from `main` at `66d3344` (PR #27 merge, 4 December 2026). The original is preserved: `main` is untouched and the local tag `pre-v5-baseline` marks it. Same static stack: plain HTML, CSS and JavaScript on GitHub Pages. No new libraries, no build step, no backend, no keys.

The V5 brief asks for 10/10 in seven categories, with evidence. This release fixes what could be fixed in code and measured, and says plainly where a category is below 10 and why. The live scorecard is the **Quality Dashboard**: `quality.html` (not indexed, not in the menu).

## 1. Repository audit (Stage 1)

### 1.1 Architecture

| Layer | What is there |
|---|---|
| Pages | 41 HTML files: 7 hubs (Home, AI Lab, Resources, Automation, Learn, Case Studies, Our Story), 25 tool pages (incl. Training Matrix), 5 AI tools, 3 owner dashboards (noindex), Contact, Privacy, Terms, 404, a redirect (`laoyutalks.html`), and now `quality.html`. |
| Shared shell | `src/stamp_layout.py` writes the menu, footer, breadcrumbs, skip link, canonical link, titles, theme start-up and (5.0) the tool fact strip, static privacy note, font settings into every page. `shell3.css` loads everywhere; `v3.css` + `v4.css` on the hubs; `styles.css`, `twin.css`, `hub.css`, `tools2.css`, `resources2.css` on older tool pages, re-skinned by `shell3.css`. |
| Data | `resources-data.js` + `workflows-data.js` (43 resources), `src/catalog.json` → `sidebar.js` (search drawer), `cases-data.js`, `learn-data.js`. |
| Discovery | `resources-v2.js` (search, 6 filter groups, sort, preview, paths), `smart-finder.js` (keyword rules, adapter ready for a live AI server). |
| AI | `ai-lab.js` (4 assistants, demo mode labelled), `server/ai-lab-worker` (key would live only in the Worker). |
| Sign-up | `gate.js` → public Apps Script endpoint; `home3.js` community sign-up; `training-matrix.js` Excel request. |
| Language | `i18n.js`: EN / 中文 / EN+中. |
| Checks | `.claude/tests/run_checks.py` (9), `src/qa_check.py` (now 16). |

### 1.2 Feature inventory (all kept)

Home (hero, Quick OEE check, products, ASK LAOYU, tools, problems, cases, learning, story, community), Resources Hub (43 resources, finder, filters, preview, 4 solution paths, Your tools), AI Lab (4 assistants, copy, export, history), Automation Lab (opportunity finder, library, workflow builder, ROI calculator, guides), Learn (videos, guides), Case Studies (6, illustrative), Our Story, 25 tools, 5 AI tools, Training Matrix, search drawer, theme switch, three language modes, consent-gated analytics (off).

### 1.3 Risk register

| # | Risk / defect found | Severity | 5.0 status |
|---|---|---|---|
| V1 | 17 tool pages hid the tool behind a sign-up form (Skip needed) | High (UX, conversion) | **Fixed**: tool first, optional card after it |
| V2 | A returning subscriber sent a lead to the Google Sheet on every tool page visit ("Auto-unlock"), without notice | High (privacy) | **Fixed**: nothing is sent unless Subscribe is pressed |
| V3 | Layout shift after first paint: tool pages up to CLS 0.86 (phone), homepage 0.27–0.75 | High (Core Web Vitals) | **Fixed** at the source (see §8) |
| V4 | 25 tool pages still looked like 3.0 (HUD corners, capitals, square inputs) | Medium | **Fixed** in the shared skin |
| V5 | Tool pages didn't show the facts their Resources card shows | Medium | **Fixed**: fact strip on 24 pages |
| V6 | Chatbot said "16 resources … unlock"; Resources "Access" filter described sign-up | Medium | **Fixed** |
| V7 | 2 unused web fonts on 31 pages (Space Grotesk, JetBrains Mono) | Low (performance) | **Fixed** |
| V8 | "Your data stays secure" note overstated the guarantee | Low | **Fixed**: precise wording |
| V9 | `404.html` loads files from `/laoyutalks-content-brain/` | None live | By design (fails only on localhost) |
| R10 | Analytics off until the owner adds a GoatCounter code | Business | Open (owner) |
| R11 | Live AI waits for the Worker and key | Known, labelled | Open (owner) |
| R12 | Case studies are illustrative composites | Credibility | Open (owner material) |

### 1.4 Baseline scorecard (4.2, from `docs/LAOYUTALKS-4.2.md`, re-checked)

Brand 9.0 · Discovery 9.0 · Navigation 9.0 · UX 8.0 · Presentation 8.5 · Conversion 8.0 · Technical 9.0. Baseline checks: 9/9 site checks, 12/12 QA checks pass.

### 1.5 Prioritised backlog (as planned)

1. Remove the sign-up wall (V1, V2). 2. Re-skin tool pages and add the fact strip (V4, V5). 3. Make wording honest (V6, V8). 4. Measure performance; fix what the measurements show (V3, V7). 5. Automated checks for all of it. 6. Quality Dashboard. 7. Owner-dependent items listed, not faked.

## 2. Website architecture (unchanged URLs)

```
Home ─┬─ AI Lab ── AI Tools ── 5 AI tools
      ├─ Resources ── 25 tools (incl. Training Matrix), 18 workflows (→ Automation anchors)
      ├─ Automation (opportunity finder, library, builder, ROI, guides)
      ├─ Learn
      ├─ Case Studies
      ├─ Our Story
      └─ Footer: Contact, Privacy (+ Privacy choices), Terms, AI Tools
Not linked from the menu: quality.html (noindex), dash-*.html (owner, noindex)
```

## 3. Before-and-after scorecard

| Category | 4.2 | 5.0 | Why not 10 |
|---|---|---|---|
| 1. Brand positioning | 9.0 | **9.0** | Logo lock-up 老鱼 LAOYUTALKS needs an owner file |
| 2. Resource discovery | 9.0 | **9.0** | Keyword finder; "Popular" editorial until analytics runs |
| 3. Navigation & structure | 9.0 | **9.0** | No independent usability test |
| 4. User experience | 8.0 | **9.0** | No real-device, Safari, Firefox or screen-reader test; some capital labels left |
| 5. Resource presentation | 8.5 | **9.0** | 5 AI tools without screenshots; Training Matrix without fact strip |
| 6. Conversion strategy | 8.0 | **8.5** | Analytics off (owner); no premium tier exists |
| 7. Technical completeness | 9.0 | **9.0** | No Lighthouse run (Node not installed); live AI not deployed |

No category is claimed at 10. Evidence per category: `quality.html`.

## 4. Modified files

- New: `quality.html`, `src/facts.py`, `src/gen_quality.py`, `src/quality_main.html`, this file.
- Behaviour: `gate.js` (tool first), `training-matrix.js` (Excel note points to the form), `ux.js` (adopts stamped privacy note; precise wording), `resources-data.js` / `workflows-data.js` (access = what you need), `resources-v2.js`, `finder.js`, `chatbot.js`, `i18n.js` (wording), `privacy.html` (section 9).
- Styles: `shell3.css` (5.0 tool skin, fact strip, sign-up card, layout-stability rules, Inter fallback faces), `v4.css` (homepage panel size, dashboard styles).
- Build/QA: `src/stamp_layout.py` (fact strip, unhide tool markup, static privacy note, fonts), `src/qa_check.py` (4 new checks).
- Content: `ai-lab.html` (demo line in HTML), `index.html` / `resources.html` (correct counts, Resources banner text).
- All other pages: re-stamped (fact strip, fonts, cache-busting `?v=`).

## 5. New features

- **Tool first**: every tool is usable on load; "Get new free tools by email" card after the tool (EN/中文, validation, typo hint, returning-subscriber view, "use a different email").
- **Fact strip** on 24 tool pages: Free · No sign-up, category, level, time, what you need, Simulated AI label — generated from the same data as the cards and checked by QA.
- **Honest Access filter**: "Browser only" (23) vs "Uses your own software" (20).
- **Quality Dashboard** (`quality.html`).
- **Layout stability**: reserved space and static markup for everything scripts used to inject above the fold; weight-matched Inter fallback; `display=optional` fonts.

## 6. Preservation report

Nothing removed. All 41 pages, 43 resources, every tool, calculator, filter, preview, path, AI assistant, export, Save / Recently opened, language mode and theme work as before; all URLs and anchors unchanged. The sign-up still records to the same sheet with the same fields when a visitor subscribes. **Changed on purpose**: (a) the tool is no longer hidden before sign-up; (b) no automatic lead is sent for returning subscribers; (c) the Access filter values are now "Browser only" / "Uses your own software" (`#access-open` links still work; `#access-signup` no longer matches anything).

## 7. Test results (desktop and mobile)

Local server, Chromium in the Claude app, 4–5 December 2026.

| Test | Result |
|---|---|
| `python .claude/tests/run_checks.py` | 9 / 9 pass |
| `python src/qa_check.py` | 16 pass, 0 fail, 1 warning (analytics off — intended) |
| `python src/stamp_layout.py` twice | second run changes 0 pages |
| Internal link and asset crawl, all pages | 1,376 links, 0 broken |
| 39 pages × 375 / 768 / 1280 px (117 loads) | 0 sideways scroll, 0 script errors |
| Sign-up card: empty name, bad email, typo, valid, returning, EN + 中文 | pass (network intercepted, nothing sent to the real sheet) |
| Page load with a stored subscriber | 0 requests to the sign-up endpoint |
| Training Matrix: all sections visible; Excel note links to the form and closes the dialog | pass |
| Resources: `#access-own` → 20 results; banner and counts | pass |
| AI Lab: question → demo-labelled answer, copy, related tools; empty question ignored | pass |
| Automation ROI: example 480 h → 288 h saved; weekly + MYR 25/h → 58 h, MYR 1,440; invalid → message | pass |
| Smart Finder: "My production output is below target." | OEE Loss Calculator, KPI Dashboard, AI Daily Report, Downtime Analysis, Supervisor Planner, production-report workflow + assistant + guide |

## 8. Performance report (lab)

Chromium in the Claude desktop app, local `python -m http.server`, no CPU/network throttling, 5 December 2026. 4.2 (main at the time) and 5.0 served from one origin; layout-shift and largest-contentful-paint observers (buffered) inside a visible iframe. Worst run shown: 4.2 = 3 runs, 5.0 = 4 runs. Good: CLS ≤ 0.1, LCP ≤ 2.5 s.

| Page | Width | CLS 4.2 | CLS 5.0 | LCP 5.0 |
|---|---|---|---|---|
| Home | 1280 | 0.267 | 0.000 | 184 ms |
| Resources | 1280 | 0.008 | 0.000 | 176 ms |
| OEE Loss Calculator | 1280 | **0.420** | 0.002 | 128 ms |
| Shift Handover | 1280 | **0.420** | 0.009 | 144 ms |
| Email Writer | 1280 | 0.068 | 0.008 | 80 ms |
| Training Matrix | 1280 | 0.071 | 0.000 | 112 ms |
| AI Lab | 1280 | **0.121** | 0.050 | 80 ms |
| Automation | 1280 | 0.000 | 0.000 | 108 ms |
| Home | 375 | 0.000 | 0.000 | 92 ms |
| Resources | 375 | 0.039 | 0.024 | 160 ms |
| OEE Loss Calculator | 375 | **0.860** | 0.081 (b) | 96 ms |
| Shift Handover | 375 | 0.043 | 0.001 | 96 ms |
| Email Writer | 375 | **0.199** | 0.115 → 0.000 (a) | 76 ms |
| Training Matrix | 375 | 0.000 | 0.023 | 96 ms |
| AI Lab | 375 | **0.196** | 0.056 | 80 ms |
| Automation | 375 | 0.000 | 0.000 | 96 ms |

(a) Re-measured after the weight-matched Arial fallback: 0.000 in 5 of 5 runs. (b) Same cause, same fix, not re-measured: the final confirmation run could not be taken because the app window was off screen (an off-screen page does not paint). Bold = above the 0.1 "good" limit in 4.2.

Causes fixed: tools hidden and revealed after first paint; Save button growing the breadcrumb bar; hero classes added by script; homepage OEE panel built after paint; static counts (24/8/40) replaced by 43; privacy note injected above the tool; AI Lab mode line filled by script; web-font swap re-wrapping text. Also removed 2 unused font families from 31 pages.

Not measured: INP, field data, Lighthouse score, throttled mobile network. Localhost LCP is far below what a real phone on 4G will see.

## 9. Accessibility report

- Skip link, landmarks, one h1, breadcrumbs with `aria-current`, labelled inputs (sign-up card uses `<label for>`), errors in a `role="alert"` region, focus moves to the confirmation heading after subscribing.
- Fact strip has an accessible name; Save stays a real button with `aria-pressed`.
- Tables on `quality.html` are in focusable, labelled scroll regions; `<th scope>` used.
- Colour: fact strip and badges use the existing tokens (teal-ink on teal-soft, amber on amber-soft) chosen for ≥ 4.5:1 in 4.0.
- Not done: screen-reader run (NVDA/VoiceOver), automated axe/Lighthouse audit.

## 10. Security findings

- No keys, tokens or owner keys in code (`run_checks` secrets check passes). The only external endpoint is the public Apps Script recorder already allowed by `CLAUDE.md`.
- Spreadsheet-formula injection guard on sign-up fields kept (`cell()` in `gate.js`).
- Privacy improvement: no lead is sent without an explicit Subscribe.
- No new third-party scripts; analytics stays consent-gated and off.

## 11. Broken link report

1,376 internal links and asset references checked on all pages: 0 broken. One expected exception: `404.html` uses absolute `/laoyutalks-content-brain/` paths, which work on GitHub Pages only.

## 12. Known limitations

- Lab measurements only (local server, no throttling); no Lighthouse or field data.
- Not tested on real phones, Safari, Firefox or with a screen reader.
- Analytics off until the owner adds a GoatCounter code; no conversion numbers exist and none are claimed.
- AI Lab and finder use built-in rules until the Worker is deployed.
- Some older tool pages still have all-capital button labels in their markup.

## 13. Preview instructions

```
cd site-v5
python -m http.server 8770 --bind 127.0.0.1
```
Open http://127.0.0.1:8770/oee-loss-calculator.html (tool first + fact strip + sign-up card at the end), http://127.0.0.1:8770/resources.html#access-own, http://127.0.0.1:8770/quality.html.

Deployment (only after the owner's "approve"): open a pull request from `feature/laoyutalks-v5` to `main`; the owner merges; GitHub Pages publishes. Roll back by reverting the merge commit.

## 14. Recommended future improvements

1. Owner: GoatCounter code (5 minutes) → real "Popular", search-failure and conversion numbers.
2. Owner: deploy the AI Worker → live answers in AI Lab and the finder.
3. Owner: logo lock-up and 1–2 approved real case studies.
4. Developer: screenshots for the 5 AI tools; fact strip for Training Matrix; rewrite capital labels.
5. Run Lighthouse / PageSpeed Insights on the deployed preview and a screen-reader pass.
