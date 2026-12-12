# Home trim (feature/home-trim): test record

Tested 2026-12-12 on a local copy (`python -m http.server 8613`) in the desktop app's browser, at desktop width and 375px mobile, in EN, 中文 and bilingual modes. Network sends were stubbed or blocked during the form tests, so nothing reached the sign-up sheet.

## Happy paths: all pass
| Area | Check | Result |
|---|---|---|
| Page | All sections fill in (8 problem tiles, 6 tools, OEE, 6 workflows, 4 ASK examples, newsletter) | Pass |
| Page | 0 broken internal links, 0 dead in-page anchors, 0 console errors | Pass |
| Page | Site checks (`run_checks.py`): 9 of 9 | Pass |
| Finder | Typing "downtime", "the same defect…", "short of operators", "停机太多" shows 4 relevant matches | Pass |
| Finder | Try chip fills the box and shows matches; Escape clears | Pass |
| Finder | All result links return 200 | Pass |
| Finder hand-off | `resources.html?find=…` and `?problem=downtime` land on the results (118px below the top, clear of the sticky bars) | Pass (was: landed on the finder heading) |
| Problem tiles | Each of the 8 opens a panel with 5 tools; clicking again closes it | Pass |
| OEE | 480/30/60/400/390 → 81.2%, with the A/P/Q split and the biggest loss | Pass |
| ASK LAOYU | A question opens ASK LAOYU with that question filled in; the 4 example links carry assistant and question | Pass |
| Newsletter | Server OK → "You're on the list" (stubbed; the test flag was removed afterwards) | Pass |
| Navigation | The section menu lists the 6 remaining sections, scrolls to them and highlights the active one; "Describe my problem" focuses the finder | Pass |
| Theme | Dark/light toggle switches and its label updates | Pass |
| Language | 中文: 7/7 headings in Chinese, no English visible. Bilingual: 7/7 show both | Pass |
| Mobile | No sideways scroll at 375px; height 15,484 → 10,104px | Pass |

## Unhappy paths: all handled
| Area | Input | Result |
|---|---|---|
| Finder | Empty submit | Blocked; Try chips shown |
| Finder | Spaces only | Tray stays closed |
| Finder | Nonsense ("qwzx plmk") | "No direct match yet…" plus chips and an ASK link |
| Finder | `<img src=x onerror=…>` | Shown as text; no element injected, no script run |
| Finder hand-off | `?find=` empty, `?problem=bogus` | Normal page, no scroll, no error |
| Finder hand-off | `?find=zzqxvw` | "No close match yet", scrolled into view |
| OEE | Empty / zero scheduled time | "–" for every value |
| OEE | Downtime longer than scheduled time | "Downtime can't be longer than the scheduled time." |
| OEE | Good pieces more than total | "Good pieces can't be more than total pieces." |
| OEE | Negative downtime | "Enter the downtime in minutes (0 if none)." |
| OEE | Output above the ideal rate | Capped at 100%, with "Check the ideal rate." |
| ASK LAOYU | Empty / spaces only | Blocked: "Type your question first." |
| Newsletter | Empty, no @ | "Please enter a valid email address." |
| Newsletter | `name@gmial.com` | "Did you mean name@gmail.com?…" |
| Newsletter | `example.com`, HTML in the address | "Please use a work or personal email that can receive mail." |
| Newsletter | Network or Apps Script failure / server error | "We couldn't confirm your sign-up…"; button disabled while sending, focus returns to the field |

## Not changed by this branch (same on main)
- Without JavaScript, the finder still works (a plain GET to resources.html). The problem tiles, featured tools, OEE check, ASK examples and newsletter areas stay empty apart from their "see all" links.
- The email check looks up the domain's mail server through dns.google (the domain only, never the full address).
- Pages open in light theme unless dark was chosen before, although CLAUDE.md says dark is the default.
