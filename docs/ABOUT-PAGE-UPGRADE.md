# About page excellence upgrade (Our Story)

Branch: `feature/about-excellence` (cut from `main` at f77bfdb). Not pushed, not merged.

## Modified files
| File | Change |
|---|---|
| `about.html` | Re-ordered to the 10-section architecture; new hero copy and three CTAs; philosophy centerpiece; "From Manufacturing Experience to Digital Innovation" section; founder profile + restructured message; community block; three-pathway final CTA; Twitter/OG alt meta; JSON-LD `AboutPage`. |
| `about.css` (new) | Page-only styles, all scoped to `.storyPage` / `ab*` classes. Uses the existing shell3 tokens (navy #142B3D, blue #2563EB, teal #14B8A6), light and dark. |
| `about.js` (new) | Subtle reveal on scroll. Off for reduced motion, without IntersectionObserver, and content is fully visible without JS. |

No shared CSS/JS, sitemap, sidebar or i18n file changed.

## What was preserved
All existing copy is still on the page: hero headline, "Why LAOYUTALKS exists", vision, mission, five values, five steps, four content series, the four TikTok videos, the full personal message (verbatim, split into shorter paragraphs), the six "What LAOYU brings" items (now the founder's areas of practice), the prompt-pack and TikTok buttons, nav, footer and all links. Every English line has its Chinese pair.

Replaced: the old hero lede (superseded by the brief's supporting message).

## Honesty and verification notes (owner action needed)
- **"20 years of experience in manufacturing"** is carried over unchanged from the live page. Please confirm it.
- **"Workforce development"** is a new area of practice, added because the brief asked for it. It is not a credential. Please confirm or remove it.
- **No founder photo** is in the repo, so the profile shows the LAOYU logo. No portrait was generated. To add an authorised photo, swap the logo in `.abPortrait` for an `img class="photo"` (the HTML comment there explains how).
- **Manufacturing examples** reuse the six existing `cases-data.js` cases word for word. They are labelled *Illustrative* (anonymised composites). "Outcome" is shown as **Outcome to measure**, not as invented results.
- No qualifications, employers, achievements or metrics were added.

## Functional testing report
| Check | Result |
|---|---|
| Site checks (`run_checks.py`): secrets, links, sitemap, syntax, cache-bust, i18n… | All PASS |
| Internal links on the page (43 unique, fetched) | All 200 |
| Hash anchors (`#main`, `#founder`) | Present |
| Case deep links (`case-studies.html#<id>`) | Open the matching case (6S tested) |
| CTA buttons: Resources / ASK LAOYU (ai-lab) / Automation Lab | Working pages |
| Images | All 4 load |
| Console errors | None |
| Mobile 375 px | No horizontal overflow; CTAs full width; one column |
| Touch targets | No link or button in `main` under 24 px high |
| EN / 中文 switch | 中文: 0 English spans visible, 218 Chinese; title switches |
| Dark theme | Philosophy, founder and final CTA checked |
| Reduced motion / no JS | Reveal disabled; content visible |
| Headings | One h1; sections labelled |
| SEO | Title, description, canonical, robots, OG + Twitter tags, JSON-LD |
| Performance | +~10 KB CSS, +<1 KB JS, no new images or third-party requests |

Not covered: real-device testing, Lighthouse score (Node is not installed), and the external TikTok links (not fetched).

## Screenshots
In `.agent-work/about-shots/` (git-ignored): `before-desktop.png`, `before-mobile.png` (live site), `after-desktop.png`, `after-mobile.png` (this branch).

## Brand storytelling assessment
- **Why it exists:** the sequence now runs promise (hero), then belief (philosophy), then problem (why), then direction (vision), then proof (six worked examples), then person (founder), then method (five steps), then community, then action.
- **Why trust it:** the proof sits before the founder. Each example shows the problem, approach, solution, tools and what to measure, so visitors judge the method, not claims. Labelling the examples as illustrative builds trust; it doesn't weaken it.
- **How it helps:** three clear paths (Resources, ASK LAOYU, Automation Lab) at the top and the bottom, plus links from the steps and the cases.
- **Authentic voice:** the founder letter is unchanged in substance. Its key line is a pull quote and the personal mission is called out; there's no corporate biography.
- **Biggest remaining gap:** a real founder photo and one or two owner-verified, permission-cleared results would do more for credibility than any further design work.

## Quality scorecard (self-assessment)
| Dimension | Score | Note |
|---|---|---|
| Brand philosophy prominence | 10 | Now its own centerpiece section |
| Hero clarity and CTAs | 10 | Brief's message, three paths |
| Page architecture | 10 | Follows the brief's 10-step order |
| Founder story readability | 9 | Short paragraphs, quote, mission |
| Founder credibility | 7 | Capped until a photo and verified facts are added |
| Experience and proof | 8 | Illustrative, not measured results, by design |
| Visual design | 9 | Uses the house tokens, light and dark |
| Conversion | 9 | Three pathways twice, plus prompt pack |
| Bilingual | 9 | Full pairs; Chinese copy for new lines should get an owner read |
| Accessibility | 9 | Landmarks, labels, targets, reduced motion |
| SEO | 9 | Metadata and JSON-LD complete |
| Performance | 10 | Minimal added weight |

The two items below 9 can only reach 10 with owner input: an authorised photo and verified achievements.
