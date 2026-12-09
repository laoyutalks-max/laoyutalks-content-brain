# Homepage improvement V1

Branch `feature/laoyutalks-homepage-v1`, cut from `main` at `ee9a9b4` (9 December 2026). The same change was reviewed first on the review site (`laoyutalks-max/3D`, PR #3, live at https://laoyutalks-max.github.io/3D/).

## 1. Scope
Homepage only. No other page, data file or shared stylesheet changes.

## 2. Homepage changes
New files, loaded by `index.html` only: `home-v1.css`, `home-v1.js`. `smart-finder.js` (existing) is now also loaded on the homepage.

| Area | Change |
|---|---|
| Section order | Hero → pillars → popular tools → problems → ASK LAOYU → case studies → Manufacturing × AI → ecosystem → learning centre → about → community → final CTA |
| Hero | Problem finder under the CTAs: live matches as you type (top 4 tools, matched words, "see all", "ask the assistant"). Works without JavaScript (opens `resources.html?find=…`). Pointer depth on the 3D scene and three floating glass read-outs, labelled "Illustration · sample data" |
| Navigation | "On this page" rail with scroll spy on screens ≥ 1280 px; appears after the hero, hides at the final CTA |
| Problems | A tile opens an inline panel with the 3 best tools and the right assistant instead of leaving the page (Ctrl/⌘-click still opens the finder) |
| Popular tools | Category tabs (Popular, Manufacturing, Quality, Management, Productivity, Automation), arrow-key navigation, "see all" card to finish odd rows |
| ASK LAOYU | Dark console band; related free tools appear while you type; two-column layout restored (a v3 `.wrap` flex rule had stacked it) |
| CTA | Mid-page "Not sure which tool fits?" band that jumps back to the finder |
| Rhythm | Two dark bands (ASK, Manufacturing × AI) between light sections, larger headings, one card radius/hover system |
| Mobile | Problems in two columns; case studies, Manufacturing × AI and learning cards become swipe rows; tap targets ≥ 40 px; page about 2,000 px shorter (18,200 → 16,200 px at 375 px wide) |
| Honesty | Finder and ASK keep saying it is keyword matching / built-in guidance, not live AI. Nothing typed is sent anywhere |

## 3. Tested
Chromium at 1440 × 900 and 375 × 812; EN, 中文 and EN+中; light and dark theme. Finder: match, no match, empty submit, Escape, arrow keys, hand-off to AI Lab. Problems open/close/Escape. Tabs click and arrow keys. Newsletter invalid email (no real sign-up was sent). 33 homepage links and all in-page anchors resolve. No console errors. `run_checks.py`: see the PR for the production run.

## 4. Not done / open
- Real-device testing (iOS Safari, Android Chrome) and a screen-reader pass.
- `cine.css`, `cine.js`, `laoyu-31.css`, `laoyu-home-31.css` are not loaded by any page; they can be removed later.
