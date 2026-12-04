# LAOYUTALKS 4.2 — Quality Excellence Programme

Branch `feature/quality-9`, cut from `main` at `431fb2c` (the PR #25 merge, 4 December 2026). Same static stack: plain HTML, CSS and JavaScript on GitHub Pages. No new libraries, no build step, no backend, no API keys.

The brief asked for every quality category to reach 9/10 **with evidence**. This release closes the gaps that could be closed safely in the code, measures the result, and says plainly where a category is still below 9 and what it needs.

## 1. Full audit of `main` (before 4.2)

### 1.1 Architecture

| Layer | What is there |
|---|---|
| Pages | 41 HTML files: 7 hubs (Home, AI Lab, Resources, Automation, Learn, Case Studies, Our Story/About), 25 tool pages, 5 AI tools, Contact, Privacy, Terms, 404, one redirect (`laoyutalks.html` → `about.html#watch`). |
| Shared shell | `src/stamp_layout.py` writes the same header menu, footer, skip link, canonical link and theme start-up into every page. `shell3.css` (tokens, header, footer) loads everywhere; `v3.css` + `v4.css` on the 7 hubs; older `styles.css` / `twin.css` / `hub.css` skin the tool pages. |
| Data | `resources-data.js` + `workflows-data.js` build 43 resources at run time (25 tools + 18 workflows). `src/catalog.json` → `sidebar.js` drives the search drawer. `cases-data.js`, `learn-data.js`. |
| Discovery | `resources-v2.js` (search, 5 filter groups, sort, featured, starting points, preview dialog, solution paths, empty state), `smart-finder.js` (keyword rules + pluggable adapter for a future AI server). |
| AI | `ai-lab.js`: four assistants, demo mode labelled on every answer, history, copy, export. `server/ai-lab-worker` ready for live AI (key would live only in the Worker). |
| Language | `i18n.js`: EN / 中文 / EN+中. |
| Sign-up | `gate.js` (optional, skippable), homepage community sign-up (`home3.js`) → public Apps Script endpoint. |

### 1.2 Feature inventory (all kept)

Home (hero, Quick OEE check, products, ASK LAOYU, popular tools, problems, Manufacturing × AI, cases, learning, story, community), Resources Hub (43 resources, finder, filters, preview, paths), AI Lab (4 assistants), Automation Lab (opportunity finder, library, workflow builder, ROI calculator, guides), Learn (17 videos, 8 guides), Case Studies (6 illustrative), About, 25 tools, 5 AI tools, Training Matrix, search drawer, theme switch, three language modes.

### 1.3 Technical risk register

| # | Risk / defect found | Severity | Status in 4.2 |
|---|---|---|---|
| R1 | Tab titles used four brand forms (`| LAOYU`, `| LAOYUTALKS`, `- LAOYUTALKS Content Brain`, none) | Medium | **Fixed** — one form, translated in 中文 |
| R2 | "Our Story" missing from the main menu although the brief keeps it as a main section | Medium | **Fixed** |
| R3 | Tool pages highlighted no menu item; no breadcrumbs anywhere | Medium | **Fixed** — section highlight on all 40 pages, breadcrumbs on 32 |
| R4 | No analytics and no consent layer: "Popular" can't be measured, conversion can't be measured | High (business) | **Built, off by default** — needs one owner setting (see §6) |
| R5 | No way to save a tool or get back to one (Save → Return step of the journey) | Medium | **Fixed** — Save + Recently opened |
| R6 | `/favicon.ico` 404 on every page load | Low | **Fixed** |
| R7 | Drawer hint said "25 free tools" while the site says 43 | Low | **Fixed** (hint no longer states a number) |
| R8 | `src/stamp_layout.py` left stray carriage returns on Windows checkouts (skip-link step) | Low | **Fixed**; second run changes 0 pages |
| R9 | No automated check of brand, menu, breadcrumbs, data integrity or finder rules | Medium | **Fixed** — `src/qa_check.py` (12 checks) |
| R10 | 25 tool pages still use 3.0 layouts under 4.0 colours | Medium (UX) | **Open** — see §7 |
| R11 | Case studies are illustrative composites, no measured results | Medium (credibility) | **Open** — needs real, approved cases |
| R12 | AI Lab and finder run on built-in rules until the Worker is deployed | Known, labelled | **Open** — needs owner's AI key in the Worker |

## 2. What 4.2 changes

| Area | Change |
|---|---|
| Brand | Every tab title is `Page | LAOYUTALKS` (中文: `页面 | 老鱼 LAOYUTALKS`), including titles set by Automation scripts. `og:title` follows. |
| Navigation | Seven menu items: Home · AI Lab · Resources · Automation · Learn · Case Studies · **Our Story**. The current section is highlighted on every page (tool pages → Resources, AI tools → AI Lab). Hamburger menu now starts below 1140 px so seven items never collide with Search. **Breadcrumbs** (Home › Resources › Tool, Home › AI Lab › AI Tools › Tool, Home › Contact …) on all 32 second-level pages, in EN, 中文 and EN+中. Footer: "About LAOYU" → "Our Story", new **Privacy choices** link. |
| Return visits | `me.js`: **Save** on every library card, featured card and tool page (in the breadcrumb bar); **Recently opened** (last 6 tool pages). A **Your tools** shelf appears on Home and Resources once something is saved or opened, with remove and clear. Stored only in the visitor's browser; read back defensively; announced to screen readers. |
| Analytics | `analytics.js`: consent banner (Allow / No thanks), **nothing counted before Allow**, no cookies, no names, emails, tool inputs or AI questions. Events: page view, returning visitor, library impressions, resource launches, library and drawer searches, **searches with no result**, finder use and finder misses, AI Lab questions (assistant + demo/live only), sign-ups (tool gate and community), save/unsave. Sends to GoatCounter (cookie-free) **only when the owner sets its code**; until then the banner never shows and nothing runs. Privacy policy section 10 explains it; status line shows the visitor's current choice. |
| SEO / tech | `favicon.ico` added. Stamper repeatable on Windows. |
| QA | `src/qa_check.py`: brand titles, SEO metadata, one menu + highlight, breadcrumbs, shell scripts, analytics safety, resource data integrity, finder rules, catalogue, sitemap, img alt / button type, honest AI labels. |

## 3. Modified files

- New: `analytics.js`, `me.js`, `favicon.ico`, `src/qa_check.py`, this file.
- Changed: `src/stamp_layout.py` (menu, sections, breadcrumbs, titles, scripts, CRLF fix), `shell3.css` (breadcrumbs, menu breakpoint, Your tools, toast, banner), `i18n.js` (title translation, new strings), `resources-v2.js` (Save buttons, finder events), `index.html` + `resources.html` (Your tools shelf), `privacy.html` (section 10), `ai-lab.js`, `gate.js`, `home3.js` (one tracking call each), `sidebar.js` (hint text), `automation.js`, `auto-cases.js` (title suffix).
- All other pages: re-stamped (menu, breadcrumb, title, footer link, two scripts, cache-busting `?v=`).

## 4. Preservation report

Nothing removed. All 41 pages, 43 resources, 17 videos, 8 guides, 6 case studies, every tool, calculator, filter, sort, preview, path, AI assistant, export, sign-up and language mode are unchanged in behaviour. All URLs and old anchors stay. `python .claude/tests/run_checks.py`: 9/9 pass before and after.

## 5. Test results

Local server, Chromium in the Claude app, 4 December 2026.

| Check | Result |
|---|---|
| `python .claude/tests/run_checks.py` (secrets, forbidden files, catalogue, sidebar sync, links, sitemap, syntax, cache-bust, i18n) | 9 / 9 pass |
| `python src/qa_check.py` (12 checks, see §2) | 12 pass, 0 fail, 1 warning (analytics off until the owner adds a code — intended) |
| `python src/stamp_layout.py` run twice | Second run changes 0 pages |
| Responsive + console sweep: all 40 pages at 375, 768 and 1280 px (120 loads) | 0 pages with sideways scroll, 0 JavaScript errors |
| Menu at 1024, 1100, 1140, 1280 px | Hamburger below 1140 px; seven items fit at 1140+; Resources highlighted on tool pages, AI Lab on AI tools |
| Breadcrumbs, EN / 中文 | `Home › AI Lab › AI Tools › Excel Formula Assistant` / `首页 › AI 实验室 › AI 工具 › Excel 公式助手` |
| Tab title, 中文 | `资源 | 老鱼 LAOYUTALKS`, `Excel 公式助手 | 老鱼 LAOYUTALKS` |
| Save on a tool page → Resources | Card shows ★ Saved (aria-pressed true), Your tools shelf lists it; Recently opened lists the pages visited, newest first |
| Remove / Clear my tools | Item removed, focus kept in the shelf; shelf hides when empty |
| Your tools, 中文, dark theme, 375 px | Translated, readable, fits |
| Smart Finder, brief's example "My production manpower utilization is below 90%." | Manpower Gap Calculator first, then Team Skills Matrix, Training Matrix, Supervisor Daily Planner, Daily manpower allocation workflow, Production KPI Dashboard; plus Management AI and a guide. All link to real pages |
| Analytics off (shipping state) | No banner, no requests to any counter |
| Analytics debug mode, before choosing | Banner shown; nothing logged |
| After Allow | Logged: page view, search "oee", search-fail "zzzqx", finder (6 results), finder-fail, launch oee-loss-calculator from resources, AI Lab question (assistant + demo only — question text never sent) |
| After No thanks | No page view, no AI Lab event |
| Keyboard, tool page | Tab order: Skip to content → logo → Search → language → theme → menu → breadcrumb → Save → tool form; skip link visible on focus |
| Network | Only local files; `favicon.ico` now 200 (was 404) |

Not tested: real phones, Safari, Firefox, screen readers, a live GoatCounter account, a real sign-up submission.

## 6. Owner actions (dependencies with safe fallbacks)

1. **Analytics** (to measure conversion and make "Popular" real): create a free site at goatcounter.com (choose a code, e.g. `laoyutalks`), put the code in `analytics.js` → `var GOATCOUNTER = "laoyutalks";`, bump its `?v=` (`Q9_V` in `src/stamp_layout.py`, then `python src/stamp_layout.py`). Until then: off, no banner, nothing collected.
2. **Live AI**: deploy `server/ai-lab-worker` with your key as a Worker secret, set `ENDPOINT` in `ai-lab.js`. Until then: labelled demo mode.
3. **Real case studies**: one or two anonymised projects with figures you're allowed to publish.

## 7. Scorecard

Scores are my assessment against the brief's dimensions, using the evidence above. "Before" is `main` after 4.1.

| Category | Before | After | Evidence | Why not higher / what it needs |
|---|---|---|---|---|
| 1. Brand positioning | 8.0 | **9.0** | One title form on 40 pages (checked), tagline in hero and footer, positioning line in footer, consistent menu and footer | Logo reads "LAOYU"; a "老鱼 LAOYUTALKS" lock-up would need a logo file from the owner |
| 2. Resource discovery | 8.5 | **9.0** | 43 resources, search by name and problem, 5 filter groups that combine, sort, featured, starting points, paths, empty state, finder with real links (75 rules checked), saved and recent tools | Finder is keyword-based; "Popular" is editorial until analytics is on |
| 3. Navigation & structure | 7.5 | **9.0** | Same 7-item menu on every page incl. Our Story, section highlight on all pages, breadcrumbs on 32, footer everywhere, 0 broken links, mobile menu | — |
| 4. User experience | 7.5 | **8.0** | 0 overflow / 0 errors at 3 widths, keyboard order, skip links, toasts and live messages, dark mode | **Below 9:** 25 tool pages still use the 3.0 layout (shared shell only). Rebuilding them on the 4.0 components is the main remaining job |
| 5. Resource presentation | 8.5 | **8.5** | Every card: title, problem, description, category, difficulty, time, Free label, sign-up label, Preview, Launch, Save; preview dialog | **Below 9:** 5 AI tools have no screenshot; older tool pages look different from the cards that open them (same cause as UX) |
| 6. Conversion strategy | 6.5 | **8.0** | Free tools open without sign-up (Skip), Save → Return now exists, sign-up in 2 places, analytics with consent built and tested | **Below 9:** nothing can be measured until the owner adds a GoatCounter code (§6); no Premium tier exists, so "Upgrade" has nothing to point to — not invented |
| 7. Technical completeness | 8.0 | **9.0** | 9 + 12 automated checks pass, repeatable stamper, no keys, no third-party scripts, consent-gated analytics, favicon fixed, defensive storage reads | Live AI waits for the Worker deployment (owner's key) |

**Result: 4 of 7 categories at 9.0; three are below 9 and are not claimed as met.** UX and presentation need the tool-page rebuild (feasible as the next release, code only). Conversion needs two owner decisions (analytics account, whether a paid tier exists).

## 8. Remaining limitations

- 25 tool pages keep their 3.0 layout (the menu, breadcrumb, footer and colours are shared). Rebuilding them on the 4.0 components is the main UX job left.
- Analytics is built but off until the owner adds a GoatCounter code; no conversion numbers exist yet and none are claimed.
- AI Lab / finder: built-in rules until the Worker is deployed.
- Saved tools live in one browser (no accounts).
- Not tested: real phones, Safari, Firefox, screen readers, a live GoatCounter account, a real sign-up submission.

## 9. Deployment

1. Review the pull request from `feature/quality-9` (only `main` deploys).
2. Merge; GitHub Pages publishes in a few minutes.
3. On the live site check: menu shows Our Story and highlights Resources on a tool page; breadcrumb on a tool page; Save a tool, then see it under Your tools on Home; 中文 tab title; Privacy page section 10.
4. Run `python src/qa_check.py` and `python .claude/tests/run_checks.py` after any later change.
5. Roll back by reverting the merge commit.
