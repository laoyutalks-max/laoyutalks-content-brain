# LAOYUTALKS 12.0 — Implementation plan

Branch `feature/laoyutalks-12-upgrade`, cut from `main` at `d4eb3b2` (PR #38). Plan approved by the owner on 12 Dec 2026 for Phases 1 and 3; Phases 4 and 5 wait for their spec.
Scope: Phases 1, 3, 4, 5 only. No live AI (owner decision, 11 Dec), no Phase 2, 6 or 7.

## Audit summary: what already exists

| Brief asks for | Already on `main` | Gap |
|---|---|---|
| Cinematic hero, six pillars, problem entry, resources, case studies, CTAs | Homepage has 15 sections, 3D hero, live problem finder, problem tiles, tool tabs, case studies (PR #31, #33, #34) | Brand statement and the Discover → Identify → Find → Apply → Improve journey are not stated; no automation or manufacturing-solutions showcase on the homepage; 15 sections is long |
| Natural-language finder | `smart-finder.js`: 20 intents, EN/中, spelling fixes, ranked results with matched words | No category chips for the brief's 8 problems; no inventory intent; "why" shows matched words, not a reason; no time estimate |
| Difficulty and time | Every resource has `level` and a `setup` time | Correction: the first audit said these were missing; they were not. They were just not shown in finder results |
| Automation library | `automation.html`: 22 workflows (Excel, Sheets, AppSheet, Make, Power Automate), builder, advisor, ROI, cases | Depends on the Phase 4 spec (not received) |
| Manufacturing solutions | `solutions.html`: 7 areas (production, workforce, quality, training, 6S, dashboards, SME); `cases-data.js`: 6 cases | Depends on the Phase 5 spec (not received) |

Reusable: `tokens.css` / `ui.css` (design tokens), `i18n.js`, `resources-data.js`, `workflows-data.js`, `cases-data.js`, `smart-finder.js`, `home-v1.js` finder UI.

## Phase 1 — Homepage
- Hero: brand statement "Practical Intelligence for Manufacturing Professionals." and "Manufacturing × AI × Workplace Productivity"; keep the existing 3D scene (lighter on phones, still for reduced motion).
- A five-step journey strip (Discover → Identify Problem → Find Solution → Apply → Improve) whose steps link to the sections below.
- Order: hero → six pillars (interactive, one section instead of the current two) → problem finder + problem tiles → featured resources → **new** automation showcase (from `workflows-data.js`) → **new** manufacturing solutions showcase (from the solutions data) → case studies → CTA. ASK LAOYU, learning, story and community stay, lower on the page. No section's content is deleted.
- No numbers that are not real; the 3D read-outs keep "Illustration · sample data".

## Phase 3 — Smart Resource Finder 2.0 (extends `smart-finder.js`, no new engine)
- Eight problem chips: production efficiency, manpower planning, OEE and downtime, quality and root cause, training and competency, 6S and audit, inventory and material, reporting and productivity. Each maps to existing intents; add an inventory intent.
- Each result gets a one-line reason per intent ("Shows which loss costs the most output"), difficulty, and an estimated time labelled "about N min (estimate)".
- Related resources under each result. "Popular" will be called "Starter picks" (curated): the site has no usage data that would support "popular".
- Still local keyword matching, labelled as such. Nothing typed is sent anywhere.

## Phase 4 — Automation Workflow Library (plan written by Claude; the owner's spec never arrived; approved 12 Dec 2026)
Audit: `automation.html` already has a library of 22 workflows, with search, category chips and filters for difficulty, build type, area and tool. Each workflow has a detail view (diagram, problem, steps, example, facts, benefits, related, prev/next). Template code exists for 8 of the 22. Also on the page: builder, advisor, ROI calculator, cases and guides. Missing: a way to start from a problem, a time filter, comparing workflows, saving one, and a clear "where do I go next" after a workflow.
1. **Start from a problem.** Add the same 8 problem areas as the Smart Finder above the library. A tile filters the list to that area's workflows, ordered like the finder (from `LAOYU_FINDER.byProblem`, keeping `wf-*` ids). `automation.html?problem=<id>#library` opens an area directly. The homepage and Resources finder link there when the user picks an automation.
2. **Time and "has code" filters.** Add two filters: setup time (under 1 hour, a half day, longer), read from each workflow's existing `time` text, and "Template code included" (the 8 with code). Both stay in the active-filter chips and reset like the others.
3. **Compare up to 3.** A "Compare" toggle on each card. A side-by-side table shows tools, difficulty, setup time, build type, code included and the problem it solves. It is built only from existing data and works on a phone (one column per workflow, swipe).
4. **Save.** Add a "Save" button on the card and in the detail view, using the existing `me.js` shelf (browser storage only, nothing sent). Saved workflows then show up in "My tools" on the homepage.
5. **What next, in the detail view.** A short Apply → Improve strip: "Estimate the time saved" (opens the ROI calculator), "Plan it in the builder", and "See it in a solution area" (links to the matching `solutions.html` area). No new claims and no numbers.

## Phase 5 — Manufacturing Solutions Hub (plan written by Claude; the owner's spec never arrived; approved 12 Dec 2026)
Audit: `solutions.html` has 7 static area cards, each with a summary, a "Sounds familiar?" problem, 3–4 starter tools and a case link. Missing: automations for each area, a path through the work, what to measure, and a link to the finder's problem areas. The cards are static HTML, which is good for SEO, so they stay. JS adds to them.
1. **Area roadmap.** Each area gets the same 3 steps: **Start**, the 1–2 existing tools to use first; **Automate**, 1–2 workflows from the library; **Improve**, what to measure (names of metrics only, e.g. downtime minutes by cause, with no targets or results).
2. **Automations per area.** Matching workflows appear as small cards (tool chips, difficulty, setup time) linking to `automation.html#wf-…`. They come from one mapping in a new `solutions-data.js`, so the text isn't written twice.
3. **Problem-area link.** Each area links to `resources.html?problem=<id>#finder` and `automation.html?problem=<id>#library` ("All tools for this problem" / "All automations"). The area nav at the top gets scroll-spy like the homepage journey strip.
4. **"Which area am I in?" picker.** A 3–4 question local chooser (what hurts most, team size, current tools) that points to one area. It uses rules only, is labelled as such, and sends nothing.
5. **Honesty.** Keep the composite-case note. The KPI lists say "what to measure", never "what you'll get".

## Rules kept
No page, URL or tool removed. EN/中 strings in `i18n.js`. Light and dark themes. `?v=` bumps. `sitemap.xml` updated for any new page (none planned). `run_checks.py` plus a browser pass at 1440, 768 and 375 px in EN, 中, EN+中 and both themes. Tests cover the unhappy paths: no match, empty compare, a cleared shelf, an unknown `?problem=` value. Branch: `feature/laoyutalks-12-phase-4-5`, cut from #39's branch so the shared finder code is there. No push or PR without the owner's "approve".

## Built (12 Dec 2026): Phases 1 and 3

### Phase 3 — Finder 2.0 (`smart-finder.js`, `resources-v3.js`, `resources3.css`, `resources.html`)
- Eight problem areas (`LAOYU_FINDER.problems`, `byProblem(id)`), shown as buttons in the Resources finder and as the homepage problem tiles. `resources.html?problem=<id>` opens an area directly.
- New intent: inventory and stock (closest existing tools; there is no dedicated inventory tool).
- Each result says why it was picked ("Picked for downtime and breakdowns, to help you…"), written as the goal of the need so it holds for every tool in the set, plus the words you typed that matched.
- Each result shows difficulty and the time estimate, and up to three related resources (the resource's own `related` list first, then tools picked for the same needs).
- Still rule-based and labelled so; nothing typed is sent.

### Phase 1 — Homepage (`index.html`, `home-12.js`, `home-12.css`, `home3.js`, `home-v1.js`, `eco.js`)
- H1 is the brand statement; "Manufacturing × AI × Workplace Productivity" stays above it. Title and social titles updated (`i18n.js` entry for the title).
- Journey strip under the hero: Discover → Identify the problem → Find a solution → Apply → Improve, each linking to its section and highlighting as you scroll.
- Order: hero → journey → who it is for → six pillars → problem areas → featured resources → automation showcase → manufacturing solutions → case studies → nudge → ASK LAOYU → Manufacturing × AI → learning → story → community → final CTA.
- Six pillars: one interactive explorer (tabs with arrow keys) replaces the separate "Three ways" and pillar-grid sections; their text moved into the explorer. `#products` is kept as an anchor.
- Automation showcase: six workflows from `workflows-data.js` with platforms, flow, level and time. Manufacturing solutions: the seven areas of `solutions.html` with two starting tools each.
- "Popular" is now "Starter picks" / "Featured": the site has no usage data.
- Reveal on scroll only below the fold and never with reduced motion. Phone: pillars, journey, automation and solutions become swipe rows.

### Tested
Local server, Chromium: 1440 px and 375 px; EN, 中文, EN+中; light and dark. Pillar tabs (click, arrow keys), problem tiles (inline panel, all eight), hero finder (match, inventory query, no match), Resources finder (`?problem=`, area buttons, toggle off, empty submit, typed query, language switch). No console errors, no sideways scroll at 375 px. `run_checks.py`: 9 of 9 pass.

Second pass (happy and unhappy paths):
- **Happy paths:** pillar tabs (click, arrows, Home/End, wrap-around); all 8 area buttons (results, related links, toggle off); typed queries in EN, 中文 and mixed; every linked page and anchor opens (28 resource pages, all homepage links).
- **Unhappy paths:** empty input, spaces only, punctuation only, gibberish, 4,500-character input, HTML/script in the input and in `?find=` / `?problem=` (shown as text, never run), unknown, empty and capitalised `?problem=` values, `?problem=` together with `?find=` (the area wins); the page with `smart-finder.js`, `eco.js`, `resources-data.js` or `home-12.js` removed (no errors, fallback links still there); printing.
- **Fixed in this pass:**
  - Filler words such as "keep" no longer count in the plain text match ("we keep running out of stock" now puts the Material Loss Calculator first).
  - `?problem=` ignores case.
  - If the finder script fails to load, the Resources page keeps working and a search says so instead of failing silently.
  - Sections not yet revealed by scrolling now print.

### Not done
Real-device and screen-reader passes. PR #39 is open; only the owner merges.

## Built (12 Dec 2026): Phases 4 and 5 (branch `feature/laoyutalks-12-phase-4-5`, on top of #39)

### Phase 4 — Automation Library (`automation.js`, `automation.html`, `workflows-data.js`, `smart-finder.js`, `me.js`, `hub-12.css`)
- **Start from a problem:** the 8 Smart Finder areas above the library. One hand-picked list per area (`AREA_WF` in `smart-finder.js`, exposed as `LAOYU_FINDER.workflows(id)`) feeds the library, the Resources finder link and the solutions page. `?problem=<id>` and `#problem-<id>` open an area; case is ignored.
- **Filters:** set-up time (up to about an hour / a few hours to half a day / a day or more, read from each workflow's own time text as `w.tb`) and "Template code: Included". Both are cleared by "Clear all filters".
- **Compare:** up to 3 workflows, a 4th is refused with a message, and choices survive filtering. The table uses only existing data (problem, tools, difficulty, time, build type, code, number of steps), opens in a dialog, closes with Escape, and returns focus to Compare.
- **Save:** on each card and in the detail view, through the existing "Your tools" shelf. `me.js` now also accepts `automation.html#wf-…`; malformed stored entries are still dropped. With `me.js` missing, no Save button is shown.
- **What next** in the detail view: ROI calculator, Workflow Builder, and the matching solutions area.
- **Resources finder:** area results link to "All N automations for this area".

### Phase 5 — Solutions Hub (`solutions-hub.js`, `solutions.html`, `hub-12.css`)
- **Static cards stay as written.** JS adds a path under each one: Start (first tool plus one action), Automate (2 workflow cards with tools, difficulty and time, plus "All N automations"), and Improve (what to measure; metric names only, no targets or results). It also adds links to the area in the Resources finder and in the Automation Library.
- **"Which area am I in?":** 3 questions (what hurts; tools used, optional; time available, optional). Fixed rules pick an area, a first tool and the best-fitting workflow. When nothing fits, the result says so: no workflow uses only your tools, or none fits your time (then the quickest is shown). Nothing is sent.
- **Area bar:** shows the area in view (`aria-current`).
- **File name:** the data lives in `solutions-hub.js` with the code rather than in a separate `solutions-data.js`; it's one small file.

### Tested (12 Dec 2026)
Local server, Chromium, 1440 and 375 px, light and dark, EN, 中文 and EN+中.
- **Happy paths:** all 8 areas (right workflows, in order), the time and code filters, compare 2–3 and open the table, save and see it on the homepage shelf, detail "What next" links, `?problem=` and `#problem-` links, all 7 solution paths (every link opens), and the picker across all 140 answer combinations (each gives a workflow).
- **Unhappy paths:**
  - **Filters:** a filter mix with no results (empty state and Clear all); a 4th compare; Compare with only 1 selected (disabled).
  - **Bad links:** unknown, empty and HTML `?problem=` values; an unknown `#wf-` id.
  - **Picker:** no answer, or tools without a pain point.
  - **Saved data:** malformed entries are dropped.
  - **Missing scripts:** `smart-finder.js`, `me.js`, `workflows-data.js`, `resources-data.js` or `solutions-hub.js` removed. No errors, and the static content stays.
  - **Language switch:** the picker answer is kept and focus stays where it was.
- `run_checks.py`: 9 of 9 pass.
