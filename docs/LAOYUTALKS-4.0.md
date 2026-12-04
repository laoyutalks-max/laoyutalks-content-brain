# LAOYUTALKS 4.0 — project notes

Branch `feature/laoyutalks-v4`, December 2026. Builds on 3.0 (see `LAOYUTALKS-3.0.md`); same static stack: plain HTML, CSS and JavaScript on GitHub Pages, no build step, no framework, no new libraries, no backend.

Positioning: **Manufacturing × AI × Workplace Productivity** — "Think First. Improve Always. Build with AI." The journey every section supports: Discover → Learn → Try → Apply → Automate → Improve.

## 1. What changed

| Area | Change |
|---|---|
| Design system | New palette in `shell3.css`: deep navy `#142B3D` (header, footer, bands), professional blue `#2563EB` (actions, links), teal `#14B8A6` (accents, icons only — not body text on white), light grey `#F5F7FA` background. Inter for headings and body, 12 px card radius, soft shadows, subtle hover lift (off with reduced motion). The token is still called `--green` so the older stylesheets keep working; it is blue now. Dark theme kept on the toggle. |
| Navigation | Six items on every page: Home · AI Lab · Resources · Automation · Learn · Case Studies. About LAOYU, Contact, Privacy, Terms, TikTok and email moved to a three-column footer. Edit in `src/stamp_layout.py`, then `python src/stamp_layout.py`. |
| Homepage | Rebuilt as a product page: hero with the brief's headline and CTAs plus the working Quick OEE check, "Built for" strip, three flagship products (ASK LAOYU, Resources Hub, Automation Lab), six popular tools, Manufacturing × AI (six areas, each linked to an assistant and a tool category), three case studies, latest learning, final CTA with the e-mail sign-up. The 3D hero (three.js, GSAP, Lenis, ~600 KB of script) is no longer loaded; `cine.js` / `cine.css` stay in the repo, unused. |
| AI Lab | Four assistants: Manufacturing AI, Quality AI, Management AI, **Data AI** (new). 13 new topics in the built-in guidance (production planning, yield, quality documentation, training matrix, utilisation, management reports, five data topics). **Chat history** saved in this browser (12 chats per assistant, reopen, delete, delete all), **New chat**, **Export .md**, per-answer Copy. Prompt checker moved here from the homepage. Storage is read back defensively. |
| Resources Hub | The brief's eight categories (Manufacturing, Quality, Productivity, Management, Data Analytics, AI Prompts, Excel & Google Sheets, Digital Transformation). **Smart Resource Finder** (`smart-finder.js`): plain-language need → ranked tools, workflows, an assistant and a guide. Sort (Recommended, Newest, Quickest, Easiest, A–Z). Featured and "Popular starting points" rows (editorial picks — the site has no usage analytics, and says so). Every card shows FREE, category, difficulty, time and Preview / Launch. |
| Sign-up | The tool sign-up gate is now **optional**: "Skip and open the tool" opens it at once and records nothing (remembered for the browser tab). Leads are still collected from people who choose to sign up. |
| Automation Lab | Two Make.com workflows (out-of-limit alerts; AI triage of maintenance requests). Workflow Builder has a **Decision** step; diagram is Trigger → Input → Process → Decision → Automation → Output. ROI calculator uses the brief's inputs: number of tasks, minutes per task, frequency, labour cost, savings %. New **Implementation guides** (Sheets, Apps Script, AppSheet, Make.com, AI automation, safe roll-out). |
| Learn | Learning centre with the brief's seven categories, difficulty and format filters. 8 new written guides open on the page (`learn.html#guide-<id>`); the 17 videos are kept and re-filed. Data in `learn-data.js`. Old `#topic-…` links still work. |
| Case Studies | New page `case-studies.html`: six cases (Daily Production Dashboard, Resource Management Dashboard, Digital 6S Audit System, Modular Training Transformation, Production Data Analytics, Manufacturing Process Automation), each in eight sections. Labelled illustrative; the impact section lists **what to measure**, never invented figures. Data in `cases-data.js`. |
| About | Renamed "About LAOYU", new positioning line and six highlights (manufacturing experience … workplace productivity). All existing text kept. |
| SEO | New titles, descriptions and Open Graph tags on the new and changed pages, `case-studies.html` in `sitemap.xml` and in the site search drawer. |

## 2. Files

New: `v4.css`, `case-studies.html`, `cases.js`, `cases-data.js`, `learn-data.js`, `smart-finder.js`, this file.
Changed (main): `index.html`, `home3.js`, `ai-lab.html`, `ai-lab.js`, `resources.html`, `resources-v2.js`, `resources-data.js`, `workflows-data.js`, `automation.html`, `auto-builder.js`, `auto-roi.js`, `auto-advisor.js`, `learn.html`, `learn.js`, `about.html`, `gate.js`, `resource-kit.js`, `tryit.js`, `shell3.css`, `v3.css`, `i18n.js`, `sidebar.js`, `sitemap.xml`, `src/stamp_layout.py`, `server/ai-lab-worker/src/index.js`.
Every other page: shared header and footer re-stamped, `?v=` values bumped.

## 3. Live AI (not switched on)

Nothing in this release calls an AI model. The AI Lab and the finder say so on screen.

- **AI Lab**: deploy `server/ai-lab-worker` (see its README; the Worker now also has a `data` assistant prompt), then set `ENDPOINT` in `ai-lab.js`. The API key lives only in the Worker as a secret.
- **Smart Resource Finder**: call `LAOYU_FINDER.setAdapter(fn)` with a function that returns `{ items: [{ id, why }] , assistant, guide }` from a server. Unknown ids are dropped; if the adapter fails or takes longer than 8 s, the local result is shown.

## 4. Deployment

1. Review the pull request from `feature/laoyutalks-v4`.
2. Open PR #23 (`fix/home-speed`) edits the 3D hero in `index.html` / `cine.js`. 4.0 replaces that hero, so merging 4.0 makes #23 unnecessary; close it, or merge it first and take 4.0's `index.html` when resolving the conflict.
3. Merge into `main`; GitHub Pages publishes in a few minutes.
4. On the live site check: home, AI Lab (ask, history, export), Resources finder, one tool page (Skip and open), Case Studies, Learn guide link, EN / 中文 / EN+中, and the 404 page.
5. To roll back, revert the merge commit.

## 5. Tests run (local server, Chromium in the Claude app)

| Check | Result |
|---|---|
| `python .claude/tests/run_checks.py` | 9 of 9 pass |
| Console errors: home, AI Lab, Resources, Automation, Learn, Case Studies, About, Contact, AI Tools, 8D, Training Matrix, OEE, daily-report demo | None |
| No sideways scroll at 375 px: home, AI Lab, Resources, Automation, Learn, Case Studies, About | Pass |
| 中文 mode, untranslated English scan on the same pages | Pass (only product names and stored user input) |
| EN+中 at 1280 px, dark theme at 375 px | Header fits; readable |
| AI Lab: answer, history after reload, reopen, new chat, corrupted storage (dropped, HTML escaped) | Pass |
| Finder: example query, empty query error, no-match message | Pass |
| Resources: empty search, Clear filters, each sort, old `#c-ci` link | Pass |
| ROI: 6 tasks × 20 min daily = 480 h, weekly = 96 h; out-of-range input error | Pass |
| Builder: example fills Decision; stage order | Pass |
| Gate: Skip opens the tool, nothing stored or sent | Pass |

Not tested: real phones, Safari and Firefox, the live 404 page, file downloads (Export .md, .gs, .csv) in a real download folder, the AI Worker, and a real submission to the Google Sheet.

## 6. Known limitations

- The AI Lab and the finder run on built-in rules until the Worker is deployed.
- "Popular" lists are editorial; the site has no analytics to rank by real usage.
- No Premium tier exists; every resource is labelled Free.
- Case studies are illustrative composites; replace with real, approved cases when available.
- Older tool pages keep their 3.0 layouts with the new colours.
- Guides and the 13 new AI Lab topics are LAOYU-voice drafts; review the wording, especially the Chinese.
- Chat history and the builder draft live in one browser only.

## 7. Recommended next steps

1. Deploy and test the AI Worker; switch on live answers in the AI Lab, then connect the finder adapter.
2. Add privacy-friendly analytics (page views only) so "Popular" can be real.
3. Replace illustrative cases with one or two real, anonymised projects with approved figures.
4. Rebuild the most-used tool pages (OEE, 8D, shift handover) on the 4.0 design.
5. Merge `src/catalog.json` and `resources-data.js` into one source.
