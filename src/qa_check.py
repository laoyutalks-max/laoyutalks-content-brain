"""LAOYUTALKS 4.2 / 5.0 quality checks (standard library only).

    python src/qa_check.py          # from the repo root

Complements .claude/tests/run_checks.py (secrets, links, syntax, i18n, cache-busting).
This script checks the "Quality 9" acceptance points that can be verified without a browser:
brand titles, SEO metadata, one shared menu with a highlighted section, breadcrumbs,
analytics/consent and "Your tools" on every page, resource data integrity (every advertised
resource and recommendation points at a real page), finder rules and the sitemap.
Exit code 1 if any FAIL. WARN lines are advisory.
"""
import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "src"))
import stamp_layout as SL  # noqa: E402  (menu, sections and breadcrumb parents live there)

fails, warns, passes = [], [], []


def check(name, problems, warn=False):
    (warns if warn and problems else fails if problems else passes).append((name, problems))


def read(p):
    return open(os.path.join(ROOT, p), encoding="utf-8").read()


pages = sorted(os.path.basename(p) for p in glob.glob(os.path.join(ROOT, "*.html")))
html = {p: read(p) for p in pages}
redirect = {p for p, s in html.items() if 'http-equiv="refresh"' in s}
real = [p for p in pages if p not in redirect]
indexable = [p for p in real if "noindex" not in html[p]]
exists = set(pages)

# 1. brand: tab titles
bad = []
for p in real:
    m = re.search(r"<title>([^<]*)</title>", html[p])
    t = m.group(1) if m else ""
    if p == "index.html":
        if not t.startswith("LAOYUTALKS"): bad.append("%s: %r" % (p, t))
    elif not t.endswith(" | LAOYUTALKS"): bad.append("%s: %r" % (p, t))
check("Brand: every tab title ends in ' | LAOYUTALKS'", bad)

# 2. SEO metadata on indexable pages
bad = []
for p in indexable:
    s = html[p]
    tag = re.search(r'<meta\s[^>]*name="description"[^>]*>', s)
    d = re.search(r'content="([^"]*)"', tag.group(0)) if tag else None
    if not d or not (50 <= len(d.group(1)) <= 320): bad.append(p + ": description missing or not 50-320 chars")
    if 'rel="canonical"' not in s: bad.append(p + ": no canonical")
    if 'property="og:image"' not in s: bad.append(p + ": no og:image")
    if len(re.findall(r"<h1[\s>]", s)) != 1: bad.append(p + ": %d <h1>" % len(re.findall(r"<h1[\s>]", s)))
for p in real:
    if 'name="viewport"' not in html[p]: bad.append(p + ": no viewport")
    if not re.search(r'<html lang="en"', html[p]): bad.append(p + ": no lang")
check("SEO: description, canonical, og:image, one h1, viewport, lang", bad)

# 3. one menu everywhere, current section highlighted
want = [h for h, _ in SL.NAV]
bad = []
for p in real:
    m = re.search(r'<nav class="links"[^>]*>(.*?)</nav>', html[p], re.S)
    if not m: bad.append(p + ": no menu"); continue
    hrefs = re.findall(r'href="([^"]+)"', m.group(1))
    if hrefs != want: bad.append(p + ": menu differs")
    cur = re.findall(r'<a href="([^"]+)" aria-current="page"', m.group(1))
    sect = SL.SECTION.get(p, p)
    if sect in want and cur != [sect]: bad.append("%s: highlighted %s, expected %s" % (p, cur, sect))
    if sect not in want and cur: bad.append("%s: highlights %s but belongs to no section" % (p, cur))
check("Navigation: same %d-item menu on every page, current section highlighted" % len(want), bad)

# 4. breadcrumbs on second-level pages; every crumb link resolves
bad = []
for p in real:
    has = '<nav class="crumbs"' in html[p]
    if p in SL.PARENTS and not has: bad.append(p + ": no breadcrumb")
    if has:
        crumbs = re.search(r'<nav class="crumbs".*?</nav>', html[p], re.S).group(0)
        for h in re.findall(r'href="([^"#?]+)', crumbs):
            if h not in exists: bad.append("%s: breadcrumb link %s missing" % (p, h))
check("Navigation: breadcrumbs on all %d second-level pages" % len(SL.PARENTS), bad)

# 5. footer, skip link, privacy choices, analytics + my tools scripts
bad = []
for p in real:
    s = html[p]
    if '<footer class="footer' not in s: bad.append(p + ": no footer")
    if "<main" in s and 'class="skipLink"' not in s: bad.append(p + ": no skip link")
    if "data-consent-open" not in s: bad.append(p + ": no Privacy choices link")
    if 'src="analytics.js' not in s or 'src="me.js' not in s: bad.append(p + ": analytics.js / me.js not loaded")
check("Shell: footer, skip link, Privacy choices, analytics.js + me.js on every page", bad)

# 6. analytics safety: off by default and nothing third-party
a = read("analytics.js")
m = re.search(r'var GOATCOUNTER = "([^"]*)"', a)
bad = []
if not m: bad.append("GOATCOUNTER setting not found")
elif m.group(1) and not re.fullmatch(r"[a-z0-9-]{2,50}", m.group(1)): bad.append("GOATCOUNTER code looks invalid")
if 'consent() === "yes"' not in a: bad.append("events are not gated on consent")
for p in real:
    for src in re.findall(r'<script[^>]+src="(https?://[^"]+)"', html[p]):
        bad.append("%s loads third-party script %s" % (p, src))
check("Privacy: analytics consent-gated, no third-party scripts", bad)
if m and not m.group(1):
    warns.append(("Analytics is OFF (GOATCOUNTER empty) - owner action needed to collect data", []))

# 7. resource data: every advertised page exists, every cross-reference resolves
# Resources come from three places: objects with id + url, tool("tool-x", ...) helpers (page = id + .html)
# and workflows-data.js (shown inside automation.html#wf-...). The browser run in docs/LAOYUTALKS-4.2.md
# re-checks the assembled list at run time.
data = read("resources-data.js") + read("workflows-data.js")
ids = re.findall(r'\bid: "([a-z0-9-]+)", url: "([^"]+)"', data) + [(i, i + ".html") for i in re.findall(r'\btool\("([a-z0-9-]+)"', data)]
wf = re.findall(r'\bid: "(wf-[a-z0-9-]+)"', data)
id_set = {i for i, _ in ids} | set(wf)
bad = ["%s -> %s missing" % (i, u) for i, u in ids if u.split("#")[0].split("?")[0] not in exists]
for key in ("related", "featured", "starters", "demo"):
    for block in re.findall(key + r':\s*(\[[^\]]*\]|"[a-z0-9-]+")', data):
        for ref in re.findall(r'"([a-z0-9-]+)"', block):
            if ref not in id_set: bad.append("%s refers to unknown id %s" % (key, ref))
check("Resources: %d tools + %d workflows, all pages exist, related/featured ids resolve" % (len(ids), len(wf)), bad)

# 8. smart finder: every recommendation is a real resource
f = read("smart-finder.js")
recs = [r for block in re.findall(r"rec:\s*\[([^\]]*)\]", f) for r in re.findall(r'"([a-z0-9-]+)"', block)]
bad = sorted({r for r in recs if r not in id_set})
check("Finder: %d rule recommendations all point at real resources" % len(recs), ["unknown id " + r for r in bad])

# 9. sidebar catalogue: every ready item has a page
cat = read("src/catalog.json")
import json  # noqa: E402
items = json.loads(cat)["items"]
bad = ["%s: %s missing" % (i["id"], i["url"]) for i in items if i.get("status") == "ready" and i.get("url") not in exists]
check("Catalogue: every 'ready' drawer item has a page", bad)

# 10. sitemap lists every indexable page and nothing else
sm = read("sitemap.xml")
listed = set(re.findall(r"/([a-z0-9-]+\.html)</loc>", sm))
if re.search(r"<loc>[^<]*/</loc>", sm): listed.add("index.html")
miss = sorted(set(indexable) - listed - {"404.html"})
extra = sorted(listed - set(indexable))
check("Sitemap: all indexable pages listed, no noindex pages", ["missing " + p for p in miss] + ["noindex/absent but listed " + p for p in extra])

# 11. images have alt text; buttons have a type
bad = []
for p in real:
    for tag in re.findall(r"<img\b[^>]*>", html[p]):
        if " alt=" not in tag: bad.append(p + ": img without alt")
    for tag in re.findall(r"<button\b[^>]*>", html[p]):
        if "type=" not in tag: bad.append(p + ": <button> without type")
check("Accessibility: img alt, button type", bad, warn=True)

# 12. honest labelling: AI pages say demo / not live
bad = []
for p in ["ai-lab.html", "demo-daily-report.html", "demo-root-cause.html", "demo-shift-handover.html"]:
    s = html[p] + (read(p.replace(".html", ".js")) if os.path.exists(os.path.join(ROOT, p.replace(".html", ".js"))) else "")
    if not re.search(r"(?i)demo|simulat|not (a )?live", s): bad.append(p + ": no demo / simulated label found")
check("Honesty: AI demos labelled as demo / simulated", bad)

# 13. 5.0 tool first: the sign-up never hides a tool, and no visible text says tools are locked
import facts as FX  # noqa: E402
bad = []
g = read("gate.js")
if "openTool();" not in g or "placeAfterTool(gate);" not in g: bad.append("gate.js: tool is not opened on page load")
if re.search(r"data-skip|SIGN UP AND OPEN", g): bad.append("gate.js: still offers 'skip' / 'sign up and open'")
for f in ["chatbot.js", "finder.js", "resources-v2.js"] + [x for x in real]:
    txt = read(f) if f.endswith(".js") else html[f]
    for m in re.finditer(r"(?i)unlock (?:them|a free|all|with)|one sign-up unlocks|pass is active", txt):
        bad.append("%s: '%s'" % (f, m.group(0)))
check("Tool first: tools open without sign-up; sign-up is an optional card after the tool", bad)

# 14. 5.0 fact strip: every tool page with a resource hero shows the same facts as its Resources card
bad = []
F = FX.load_facts()
for p in real:
    if 'class="hero resHero"' not in html[p] or p not in F: continue
    m = re.search(r'<ul class="v5Facts".*?</ul>', html[p], flags=re.S)
    if not m: bad.append(p + ": no fact strip (run python src/stamp_layout.py)"); continue
    if m.group(0) != FX.facts_html(p): bad.append(p + ": fact strip out of date (run python src/stamp_layout.py)")
    if F[p]["ai"] and "Simulated AI" not in m.group(0): bad.append(p + ": AI tool without 'Simulated AI' label")
check("Tool pages: fact strip (free, category, level, time, needs, AI label) matches resources-data.js", bad)

# 15. 5.0 performance hygiene: older pages load no unused 3.0 web fonts
bad = [p for p in real if "Space+Grotesk" in html[p] or "JetBrains+Mono" in html[p]]
check("Performance: no unused 3.0 web fonts (Space Grotesk, JetBrains Mono)", bad)

# 16. 5.0 layout stability: numbers that scripts fill in already show the right value in the HTML,
#     and web fonts never swap in after first paint
bad = []
n_res = len(ids) + len(wf)
for p in real:
    for k, v in re.findall(r"data-n-(tools|all|open)>(\d+)<", html[p]):
        if int(v) != n_res: bad.append("%s: data-n-%s shows %s, data has %d" % (p, k, v, n_res))
    if "display=swap" in html[p]: bad.append(p + ": web font uses display=swap (layout shift)")
check("Layout stability: static counts match the data (%d); fonts use display=optional" % n_res, bad)

for name, probs in passes: print("PASS  " + name)
for name, probs in warns:
    print("WARN  " + name)
    for x in probs[:15]: print("        - " + x)
for name, probs in fails:
    print("FAIL  " + name)
    for x in probs[:25]: print("        - " + x)
print("\n%d pass, %d warn, %d fail  (%d pages, %d indexable)" % (len(passes), len(warns), len(fails), len(real), len(indexable)))
sys.exit(1 if fails else 0)
