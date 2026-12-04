# LAOYUTALKS 4.1 — audit and gap-closing release

Branch `feature/laoyutalks-v4.1`, cut from `main` at `a05e1bb` (the PR #24 merge, 4 December 2026). Same static stack: plain HTML, CSS and JavaScript on GitHub Pages. No new libraries, no build step, no backend.

## 1. Repository audit (what was already there)

The "LAOYUTALKS V4" brief was checked against `main`. Most of it was delivered by 4.0 (PR #24, see `LAOYUTALKS-4.0.md`).

| Area | State on `main` before 4.1 |
|---|---|
| Stack | 41 static pages, shared header/footer stamped by `src/stamp_layout.py`, styles layered `styles.css` → `v3.css` → `v4.css`, `shell3.css` for the header and footer on every page. |
| Design | 4.0 palette in place (navy `#142B3D`, blue `#2563EB`, teal `#14B8A6`, background `#F5F7FA`), Inter, light and dark themes, EN / 中文 / EN+中. |
| Navigation | Six items (Home, AI Lab, Resources, Automation, Learn, Case Studies) plus a drawer of tools. Mobile menu works. |
| Resources Hub | 43 resources, eight categories, search, filters, sort, featured and popular rows, empty state, Smart Resource Finder (local keyword matching, pluggable adapter for a future server). The brief's example "I want to improve manpower utilization" returns the Manpower Gap Calculator first. |
| AI Lab | Four assistants (Manufacturing, Quality, Management, Data), suggested questions, copy, export .md, history in this browser. Built-in guidance only, labelled on every answer. `server/ai-lab-worker` is ready for live AI; the API key would live only in the Worker. No key in front-end code. |
| Automation Lab | Opportunity finder, library, workflow builder with diagram and Decision step, ROI calculator, implementation guides. |
| Learn, Case Studies, About | Learning centre with seven categories and 17 videos; six illustrative case studies in Problem → Existing process → Solution → Implementation → Results (what to measure, no invented figures) → Lessons format; About LAOYU. |
| Checks | `python .claude/tests/run_checks.py`: 9 of 9 pass. No broken local links in any page. |

### Gaps found against this brief

1. **Homepage sections removed by 4.0** that the brief says to keep: *Problems we solve*, *Our story* and *Join the community*. ASK LAOYU was only one card, not a section.
2. **Skip link** on only 3 of 41 pages, and hidden even when focused (class `sr`), so sighted keyboard users never saw it.
3. **No canonical URL** on 33 indexable pages.
4. AI Lab said **"Prototype"**; the brief asks for a clearly labelled **demo mode**.
5. `src/stamp_layout.py` was **not repeatable**: every run added a blank line to each older page (10 had piled up per page).

## 2. What 4.1 changes

| Area | Change |
|---|---|
| Homepage | New **ASK LAOYU** section after the three products: pick an assistant, type a question, open it in the AI Lab; four example questions (one per assistant) that open with the question filled in. Labelled demo mode. **Problems we solve** restored: six problems under the 3.0 headings (Manufacturing & Production, Quality & Problem Solving, Management & Leadership, Workplace Productivity, Data & Reporting, AI & Automation); each opens the Smart Resource Finder already run on that problem. **Our story** and **Join the community** restored side by side (quote, motto, Read our story, TikTok, email sign-up). The sign-up moved from the closing band into Join the community, so it appears once. |
| Privacy | A question typed on the homepage travels to the AI Lab in `sessionStorage`, not in the address, so it never reaches a server log; the AI Lab deletes it once read. Only fixed example questions use `?q=`. |
| AI Lab | "Prototype" relabelled **Demo mode** on the notice, every answer, the no-match message and the export file. New `?q=` fills the question box (the visitor still presses Send). |
| Resources | New `?find=` runs the Smart Resource Finder on arrival and scrolls to it. |
| Accessibility | Every page gets a skip link as the first focusable element, visible on focus, above the sticky header and the drawer, aimed at `<main id="main">`. |
| SEO | Canonical link on every indexable page (from `og:url`, else the page's own address). `noindex` pages are left alone. |
| Tooling | `src/stamp_layout.py` now adds the skip link, `id="main"` and canonical links, and is repeatable (second run changes 0 pages). The stray blank lines are gone. |

## 3. Modified files

- `index.html`: ASK LAOYU, Problems we solve, Our story and community sections; sign-up moved.
- `home3.js`: renders problems and example questions; quick-ask form with validation.
- `v4.css`: styles for the new homepage blocks.
- `ai-lab.js`: demo-mode wording, `?q=` and homepage hand-over.
- `resources-v2.js`: `?find=`.
- `shell3.css`: skip-link style.
- `src/stamp_layout.py`: skip link, main id, canonical, repeatable runs.
- All other pages: re-stamped (skip link, `id="main"`, canonical where missing, `shell3.css?v=20261204v6`).
- New: this file.

## 4. Preservation report

Nothing was deleted. All 41 pages, 43 resources, 17 videos, 8 guides, 6 case studies, every tool and calculator, and all URLs stay as they were. Old anchors still work (`index.html#ask`, `#community`, `#story`, `#problems` exist again). Sign-up gate, chat widget, theme and language switches untouched.

## 5. Tests (local server, Chromium in the Claude app)

| Check | Result |
|---|---|
| `python .claude/tests/run_checks.py` | 9 of 9 pass |
| Local link scan, all 41 pages | 0 missing files |
| Homepage section order | Hero, Built for, Products, ASK LAOYU, Popular tools, Problems we solve, Manufacturing × AI, Case studies, Latest learning, Our story & community, closing CTA |
| ASK LAOYU, empty question | Error shown, focus back in the box |
| ASK LAOYU, typed question | AI Lab opens on the chosen assistant with the question filled in; address shows only `?a=`; draft removed from storage |
| Example questions, all four assistants, EN and 中文 | Each gets a matched built-in answer |
| Answer labelling | "Demo mode · built-in guidance, not live AI"; Copy and Export available |
| Problems we solve, six problems × EN and 中文 | Finder returns 4–6 tools each with the right tool first (e.g. downtime → Downtime Troubleshooter, repeat defect → 8D Report) |
| `resources.html?find=…` | Finder filled, run and scrolled into view |
| 中文 mode, new sections | No English left (brand terms excepted); problem links switch to Chinese queries |
| 375 px | No sideways scroll on the homepage |
| Sign-up, invalid address | Error shown (not submitted with a real address, to keep test data out of the sheet) |
| Skip link, older tool page | First Tab stop, visible above the header |
| ROI: 6 tasks × 20 min daily, 50 %, 20/h | 480 h now, 240 h saved, 4,800 saved: matches hand calculation. Out-of-range inputs rejected |
| Network | Only `/favicon.ico` 404s (browser default request; every page declares its own icon) |

Not tested: real phones, Safari, Firefox, screen readers, a real sign-up submission.

## 6. Known limitations (unchanged from 4.0 unless noted)

- AI Lab and finder use built-in rules until the Worker is deployed.
- "Popular" lists are editorial; there is no analytics.
- Case studies are illustrative composites.
- 25 older tool pages keep their 3.0 layouts under the 4.0 colours.
- The tools drawer says "25 free tools" (tool pages in `src/catalog.json`) while the hero counts 43 (tools plus workflows in `resources-data.js`). Both are true but read inconsistently; merging the two data files would fix it.

## 7. Deployment

1. Open a pull request from `feature/laoyutalks-v4.1` to `main` (only `main` deploys).
2. Review the preview, then merge; GitHub Pages publishes in a few minutes.
3. On the live site check: homepage ASK LAOYU (type a question, open an example), one Problems tile, Our story and community, AI Lab demo label, Tab on any page shows the skip link, 中文 mode.
4. To roll back, revert the merge commit.
