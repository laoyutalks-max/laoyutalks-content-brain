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

## Phase 4 — Automation Workflow Library
Proposed until the spec arrives: a filterable library (platform, problem, level, time) over the existing 22 workflows, each with steps, the code already in `workflows-data.js`, and links to related tools.

## Phase 5 — Manufacturing Solutions Hub
Proposed until the spec arrives: turn `solutions.html` into a hub where each of the 7 areas runs problem → approach → tools → workflows → case study, all linked from data rather than written twice.

## Rules kept
No page, URL or tool removed; EN/中 strings in `i18n.js`; light and dark; `?v=` bumps; `sitemap.xml` updated for any new page; `run_checks.py` and a browser pass at 1440, 768 and 375 px in EN, 中 and both themes. No push or PR without the owner's "approve".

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

### Not done
Phases 4 and 5 (spec not received). Real-device and screen-reader passes. No push or PR yet.
