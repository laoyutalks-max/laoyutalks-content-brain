# Homepage 5.1: cinematic Manufacturing × AI homepage

Branch `feature/home-10`, cut from `main` at `55bbe73` (PR #30 merge, 5 December 2026). Not pushed or merged. Same static stack: no new libraries, images or third-party requests.

## 1. Current architecture (audit)

- **Page:** `index.html` (the hub shell is stamped by `src/stamp_layout.py`) with `shell3.css`, `v3.css` and `v4.css`.
- **Homepage blocks** rendered by `home3.js` into fixed containers: `#hPopular`, `#hProblems`, `#hAreas`, `#hCases`, `#hLearn`, `#hAskEx`, `#hSubscribe`. `tryit.js` builds the Quick OEE check in `#hOee`. `me.js` fills the "Your tools" shelf (`#mine`).
- **Data:** `resources-data.js` / `workflows-data.js` (43 resources), `cases-data.js` (6 illustrative cases), `learn-data.js`.
- **Other features:** EN / 中文 / bilingual mode (`i18n.js` and `.en`/`.zh` spans), theme switch, search drawer (`sidebar.js`), chatbot, consent-gated analytics.

## 2. Problems found

| # | Problem | Impact |
|---|---|---|
| H1 | Hero is a light text block plus a calculator panel. There is no industrial visual and little brand presence. | Brand, first impression |
| H2 | Hero supporting text did not match the brief, and the second CTA went to the AI Lab, not ASK LAOYU. | Messaging |
| H3 | Popular tools were two sections below the fold. The hero had only two links. | Tool access |
| H4 | The three platform cards didn't say when to use each one. | Discovery |
| H5 | The homepage showed only 3 of 6 case studies. The "illustrative" status was only a small chip. | Credibility, honesty |
| H6 | "Latest learning" didn't read as a learning centre. | Content discovery |
| H7 | The personal story and the newsletter shared one card, so neither had weight. | Brand, conversion |
| H8 | The audience strip didn't name managers, operations teams or SME owners. | Positioning |
| H9 | The brand philosophy appeared only as a single line of text. | Brand |
| — | `about.html` title fails the QA "ends in \| LAOYUTALKS" check. It came from PR #30 and was left unchanged. | Pre-existing |

## 3. Design changes

1. **Cinematic hero:** a full-bleed navy hero with an animated isometric smart-factory scene (inline SVG, 9.5 KB, from `src/gen_home_scene.py`). It shows two production lines with moving products, machines with screens, a robot arm, a dashboard tower and an AI network layer. It uses the about page's visual language. Motion is subtle and switched off for reduced motion. The headline and copy follow the brief. CTAs: Explore Free Tools and Ask LAOYU (#ask). A "Popular now" row gives one-click access to four tools. The motto band reads Think First. Improve Always. Build with AI.
2. **Three core platforms:** numbered 01–03 cards, each with a "Best when…" line.
3. **Popular free tools:** the Quick OEE check (moved from the hero, unchanged) sits next to the six popular tools.
4. **Manufacturing problems we solve:** unchanged. ASK LAOYU follows it for problems not on the list.
5. **Case studies:** all six shown, in the brief's areas (training, manpower, dashboards, 6S, automation, process/data). A visible note says they are illustrative composites, not client results. No figures were added.
6. **Manufacturing × AI:** a three-step method strip (Think first → Improve the process → Build with AI) above the six areas.
7. **Learning centre:** renamed, with clearer link text.
8. **LAOYU personal story:** its own section with the founder quote and three philosophy pillars. No unverified credentials ("20 years" is not repeated here).
9. **Community and newsletter:** separate newsletter card ("what you get") and TikTok card.
10. **Final CTA:** branded navy band with Explore Free Tools, Ask LAOYU and Automation Lab.

All existing element IDs, scripts, anchors (`#products`, `#popular`, `#problems`, `#ask`, `#cases`, `#areas`, `#learn`, `#story`, `#community`, `#start`, `#mine`) and URLs are kept.

## 4. Files

- `index.html`: new `<main>`; share description matches the new supporting message.
- `v4.css`: new "Homepage 5.1" block (scoped `h5*` classes). `?v=` bumped on the 8 pages that load it.
- `home3.js`: homepage shows 6 cases instead of 3. `?v=` bumped.
- `src/gen_home_scene.py`: new scene generator (`python src/gen_home_scene.py`, idempotent).

## 5. Verification (local server, Chromium in the Claude app, 5 December 2026)

| Check | Result |
|---|---|
| `python .claude/tests/run_checks.py` | 9 / 9 pass |
| `python src/qa_check.py` | 15 pass, 1 warn (analytics off, intended), 1 fail (about.html title, pre-existing on `main`) |
| Blocks rendered at 375 / 768 / 1024 / 1440 px | 6 popular, 6 problems, 4 ask examples, 6 cases, 6 areas, 3 learning, OEE panel, subscribe form: all present at every width |
| Sideways scroll | none at any width |
| Internal links and anchors on the page | 56 links, 13 pages, 0 broken, 0 missing anchors |
| 中文 mode | 0 English spans visible, 112 Chinese; title switches |
| Dark theme | hero, platforms, community checked |
| Ask form | empty → "Type your question first." with focus kept; valid → AI Lab with chosen assistant and question carried over |
| Console errors | none |
| Contrast (new text) | 7.6:1 to 9.8:1 |
| Layout shift (CLS) | 0.000 at 1280 and 375 px |
| Page weight | +9.5 KB scene, +~14 KB CSS, no images, no new requests |

Not measured reliably: LCP. Paint timings in the app's browser pane were noisy (an unchanged page read 1.4 s). The hero text and scene animate movement only (no fade from transparent), so neither delays the first paint. Not done: Lighthouse, real devices, Safari/Firefox, a screen-reader pass.

## 6. Scorecard (self-assessment)

| Category | Score | What stops a 10 |
|---|---|---|
| Brand positioning | 9.5 | Needs an owner logo lock-up for 老鱼 LAOYUTALKS |
| Visual design | 9.5 | The scene is illustration, not a rendered 3D film; a real founder photo would add warmth |
| Navigation | 9.5 | No independent usability test |
| User experience | 9.5 | Not tested on real phones, Safari or Firefox |
| Content hierarchy | 10 | — |
| Mobile responsiveness | 9.5 | Emulated widths only |
| Accessibility | 9.5 | No NVDA/VoiceOver or axe run |
| Performance | 9 | No Lighthouse or field data |
| Conversion strategy | 9 | Analytics off (owner), so conversion can't be measured |
| Technical reliability | 9.5 | One pre-existing QA failure on about.html |

Owner actions that would close the gaps: approve one or two real, permission-cleared results for a "verified" case label; add an authorised founder photo; set the GoatCounter code; run PageSpeed Insights on the deployed page.
