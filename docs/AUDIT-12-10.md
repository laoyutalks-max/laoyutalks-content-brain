# LAOYUTALKS 12/10 — Platform audit (9 Dec 2026, updated 11 Dec)

Scope: production site (laoyutalks-content-brain `main` 40525b0) and the former 3D review repo, now combined into this repository.
Method: static scan of all 45 HTML pages, `run_checks.py`, and a live sweep of all 39 sitemap pages on production at 390 px width (HTTP status, script errors, sideways scroll, H1 count), plus hands-on tests of the homepage finder and ASK LAOYU.

Note: the 12/10 brief was already partly delivered in production PR #33 (six-pillar ecosystem: Explore, Solutions, Community, Prompt Generator) and PR #34 (Homepage V1). This audit is the baseline for what is left.

## 0. Built since the audit (11 Dec, this branch)

- `tokens.css` + `ui.css`: one source for colours, spacing and shared components, on all 44 full pages. Seven unused files removed.
- Phone fixes: menu button, homepage case-study row, ASK LAOYU prompt form.
- Automation Lab: four workflows (Power Query, Office Scripts, VBA, Power Automate) and two guides. Not run in Microsoft 365.
- Ten Excel templates (five tools, EN and 中), built by `src/gen_templates.py`.
- ASK LAOYU: "Save as report". It stays in demo mode.
- **Live AI is out of scope** (owner decision, 11 Dec). The live AI items in sections 2, 4 and 5 below are not planned; the server code in `server/ai-lab-worker` is unchanged and not deployed.

Corrections to the audit below: the homepage and ASK LAOYU did scroll sideways slightly on phones; some tools already exported CSV; the brand accent is blue and teal, and light is the default theme.

Known issue: `src/stamp_layout.py` still holds the old menu. Do not run it until it is updated; it would undo the six-pillar menu.

## 1. Health summary

| Area | Result |
|---|---|
| Internal links | 0 broken across 45 pages |
| Sitemap | 39 URLs, all return 200 on production |
| Script errors | none on any of the 39 pages |
| Mobile (390 px) | homepage and ASK LAOYU scroll sideways slightly (fixed, see section 0); menu button sits 4 px past the right edge at 375 px (seen on `ai-lab.html`) |
| SEO basics | every public page has a title, description, one H1 and `lang`; 6 pages correctly `noindex` (404, 3 dashboards, quality, redirect) |
| Images | 0 `<img>` without `alt` |
| Repo checks | 8 of 9 pass; `links` fails only on the review repo's `/3D/` base (known) |
| Secrets | no keys in front-end code; only the approved Apps Script endpoint |

## 2. Feature inventory

Legend: **W** working · **P** partially working · **B** broken · **M** missing · **S** requires backend/server

### Pillar 01 — ASK LAOYU
| Feature | Status | Notes |
|---|---|---|
| Four assistants (Manufacturing, Quality, Management, Data), demo answers | W | Tested: OEE question returns structured steps, checks, cautions, related tools. Clearly labelled "Demo mode". |
| Chat history | W | localStorage only, labelled. |
| Prompt Generator (10 tasks, EN/中, sensitive-data warning) | W | Shipped in #33. |
| Live AI | S | Cloudflare Worker written (`server/ai-lab-worker`), not deployed; `ENDPOINT` empty in `ai-lab.js`. |
| Report generation, tool recommendations | P | Recommendations work from built-in guidance; free-form reports need live AI. |
| Chinese support | W | Full EN/中/bilingual switching. |

### Pillar 02 — Resources Hub
| Feature | Status | Notes |
|---|---|---|
| Search, filters, categories, 43 resources, 5 solution paths | W | Homepage finder hands off via `?find=` and works. |
| Calculators (OEE loss, manpower gap), builders (8D, fishbone/5-Why, CAPA, escalation), templates | W | All load without errors. |
| AI prompts (prompt pack, generator) | W | |
| Downloadable files | P | Excel files: Production KPI dashboard only. Some tools also export CSV; the rest copy or print. |
| Related recommendations | W | "Keep going" strip + related tools. |

### Pillar 03 — Automation Lab
| Feature | Status | Notes |
|---|---|---|
| Advisor, workflow builder, ROI calculator, case studies | W | |
| AppSheet, Google Sheets, Apps Script, Make | W | Covered in advisor, builder and cases. |
| Excel automation (Power Query, Office Scripts, VBA) | M | Not covered anywhere. |
| Power Automate | P | Mentioned in the advisor only. |
| AI integrations | P | Described; no working live example until the Worker is deployed. |

### Other pillars and pages
| Feature | Status | Notes |
|---|---|---|
| Learn centre, case studies, solutions, explore, community, about | W | |
| Dashboards (production, downtime, manpower), quality, training matrix, skills matrix | W | Demo data, localStorage. |
| Newsletter / sign-up, chatbot | S | Posts to the live Apps Script; not tested end-to-end (would create real records). |
| Accounts, saved progress across devices, forum | M / S | Need a server and a privacy decision. |
| Podcast | M | Marked "Coming soon". |
| Search (header) | W | |
| Theme (dark/light), language switch | W | |

## 3. Design system findings

- 20 stylesheets, about 430 KB of CSS, built up over versions v3 → v5 → 12/10. Shared pages load 4–6 of them (`shell3`, `sidebar`, `hub`, `styles`, `twin`, `resources2`).
- 66 distinct CSS custom properties, defined in several files: there is no single token file.
- Unreferenced files (safe to delete after a check): `cine.css`, `laoyu-31.css`, `laoyu-home-31.css`, `story.css`, `cine.js`, `factory3d.js`, `home.js`.
- Brand rules to keep: logo, navy with blue and teal accents, light default, EN/中 separation.

## 4. Security and privacy

- ASK LAOYU Worker: key held as a Cloudflare secret, origin allow-list, input length limits, per-instance rate limit, structured errors. Gaps before going live:
  - The origin check stops other websites, not scripts (Origin can be faked outside a browser). Needs a Cloudflare rate-limiting rule and an Anthropic spend limit; consider Cloudflare Turnstile.
  - Default model is `claude-opus-5-5` with `max_tokens` 16000: the highest-priced of the three current tiers considered. `claude-haiku-5-5` or `claude-sonnet-5-5` would cut cost per question sharply. This is a cost/quality decision for the owner.
- Analytics are consent-gated; privacy and terms pages exist.

## 5. What is left of the brief (proposed phases)

1. **Design tokens + CSS consolidation**: one `tokens.css`, shared components (nav, buttons, cards, sections, modal, search, filters, CTA, footer), remove the 7 unused files, fix the 375 px menu button. No visual change intended beyond consistency.
2. **Automation Lab: Excel track**: Power Query, Office Scripts and VBA recipes alongside the AppSheet/Sheets/Make ones; Power Automate as a full entry.
3. **Resources: real downloads**: turn the most-used templates (shift handover, daily planner, action tracker, skills matrix, 8D) into .xlsx/.docx files, EN and 中.
4. **ASK LAOYU live**: owner picks model and monthly budget → deploy Worker → Cloudflare rate rule → switch `ENDPOINT` → keep demo mode as fallback.
5. **Server features** (accounts, saved progress, forum, podcast): separate architecture proposal first.
