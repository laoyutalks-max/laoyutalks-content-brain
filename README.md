# LAOYU TALKS website

Public website for LAOYU TALKS (老鱼说) — practical AI for manufacturing leaders.
Live: https://laoyutalks-max.github.io/laoyutalks-content-brain/

- Static HTML/CSS/JS on GitHub Pages; English + Chinese (`i18n.js`).
- Sidebar is generated: edit `src/catalog.json`, then run `python3 src/gen_sidebar.py`.
- Header menu and footer are shared: edit `NAV` / `FOOTER` in `src/stamp_layout.py`, then run `python src/stamp_layout.py` (also after any page generator in `src/`).
- Styles: `shell3.css` (tokens, header, footer, skin for older pages) loads on every page; `v3.css` holds the new-style page components.
- After editing a CSS/JS file, bump its `?v=` value in the HTML pages so browsers load the new copy.
- `sitemap.xml` lists public pages; owner-only pages use `noindex` and are left out.
- Never commit keys, owner keys or real company data.

- Full 3.0 notes (architecture, common tasks, deployment, known limits): `docs/LAOYUTALKS-3.0.md`.
- 4.0 notes (new design system, AI Lab, finder, case studies, learning centre, deployment, tests): `docs/LAOYUTALKS-4.0.md`.
- 4.1 notes (audit against the V4 brief, restored homepage sections, ASK LAOYU, skip links, canonical URLs): `docs/LAOYUTALKS-4.1.md`.
- 4.2 notes (Quality 9: audit, risk register, scorecard, Our Story in the menu, breadcrumbs, Save / Recently opened, consent-gated analytics, `src/qa_check.py`): `docs/LAOYUTALKS-4.2.md`.
- 5.0 notes (V5 brief: tools open without sign-up, fact strip on tool pages, layout-shift fixes, Quality Dashboard `quality.html`, 14 deliverables): `docs/LAOYUTALKS-5.0.md`.
- Checks: `python .claude/tests/run_checks.py` and `python src/qa_check.py`.
- `v4.css` holds the 4.0 components and loads after `v3.css` (and on Resources).
