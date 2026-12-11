"""LAOYUTALKS 3.0 - stamp the shared header, footer and shell stylesheet into every page.

One place to change the site menu or footer: edit NAV / FOOTER below, then run
    python src/stamp_layout.py
from the repo root. Safe to run again (it replaces what it stamped before).
Run it after any page generator in src/ too, because those still write the old header.

Pages that load v3.css are new-style pages (class "v3"); all others also get the
class "legacy", which switches on the legacy skin in shell3.css.
"""
import glob, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facts import facts_html   # 5.0 tool fact strip

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHELL_V = "20261205v5g"     # bump when shell3.css changes
SIDEBAR_V = "20261204q9"   # bump when sidebar.js changes
SITE = "https://laoyutalks-max.github.io/laoyutalks-content-brain/"  # GitHub Pages address, for canonical links

# Menu items (LAOYUTALKS 4.0): six sections. About, Contact and social links live in the footer.
NAV = [("index.html", "Home"), ("ai-lab.html", "AI Lab"), ("resources.html", "Resources"),
       ("automation.html", "Automation"), ("learn.html", "Learn"), ("case-studies.html", "Case Studies"),
       ("about.html", "Our Story")]

# 4.2: which menu section each page belongs to (menu highlight) and its breadcrumb parent.
# Pages not listed are top-level (no breadcrumb). Parent = (href, English, 中文).
P_RES = ("resources.html", "Resources", "资源")
P_AIT = ("ai-tools.html", "AI Tools", "AI 工具")
P_LAB = ("ai-lab.html", "AI Lab", "AI 实验室")
SECTION = {"ai-tools.html": "ai-lab.html", "contact.html": None, "privacy.html": None, "terms.html": None}
PARENTS = {"ai-tools.html": [P_LAB], "contact.html": [], "privacy.html": [], "terms.html": []}
for _p in ["8d-report", "ai-prompt-pack", "checklist-quiet-quitting", "dash-downtime", "dash-manpower", "dash-production",
           "decision-matrix", "demo-daily-report", "demo-root-cause", "demo-shift-handover", "difficult-conversation",
           "downtime-troubleshooter", "escalation-report", "fishbone-5why", "manpower-gap-calculator", "material-loss-calculator", "oee-loss-calculator", "report-audit",
           "production-kpi-dashboard", "repeated-mistake-worksheet", "shift-handover", "skills-matrix",
           "supervisor-daily-planner", "training-matrix", "weekly-action-tracker"]:
    SECTION[_p + ".html"] = "resources.html"; PARENTS[_p + ".html"] = [P_RES]
for _p in ["tool-capa-planner", "tool-downtime-analysis", "tool-email-writer", "tool-excel-formula", "tool-meeting-minutes"]:
    SECTION[_p + ".html"] = "ai-lab.html"; PARENTS[_p + ".html"] = [P_LAB, P_AIT]
BRAND = " | LAOYUTALKS"
Q9_V = "20261204a"         # bump when analytics.js or me.js changes

# 5.0: static copy of the note ux.js shows beside interactive tools (English; ux.js sets the language)
TRUST = ('<p class="trustNote" data-static><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">'
         '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" '
         'd="M12 3l7 3v5c0 4.6-2.9 8.3-7 10-4.1-1.7-7-5.4-7-10V6l7-3zM9 12l2 2 4-4"/></svg>'
         '<span>Runs in your browser. What you enter in this tool is not sent anywhere.</span></p>')


def zh_titles():
    """English page name -> Chinese, from the "Name | LAOYU": "名称 | LAOYU 老鱼" entries in i18n.js."""
    src = open(os.path.join(ROOT, "i18n.js"), encoding="utf-8").read()
    out = {}
    for en, zh in re.findall(r'"([^"\n]+?) \| LAOYU(?:TALKS)?":\s*"([^"\n]+?)"', src):
        out[en] = re.sub(r" \| (?:LAOYU 老鱼|LAOYU|LAOYUTALKS|老鱼 LAOYUTALKS)$", "", zh)
    return out


ZH = None


def crumbs_html(page, title_en):
    global ZH
    if ZH is None: ZH = zh_titles()
    def pair(en, zh): return '<span class="en">%s</span><span class="zh">%s</span>' % (en, zh)
    items = ['<li><a href="index.html">%s</a></li>' % pair("Home", "首页")]
    for href, en, zh in PARENTS[page]:
        items.append('<li><a href="%s">%s</a></li>' % (href, pair(en, zh)))
    items.append('<li aria-current="page">%s</li>' % pair(title_en, ZH.get(title_en, title_en)))
    return '<nav class="crumbs" aria-label="Breadcrumb" data-i18n-block><ol class="wrap">' + "".join(items) + "</ol></nav>"

THEME = ('<script>try{if(localStorage.getItem("laoyuTheme")!=="dark")document.documentElement.setAttribute("data-theme","light")}'
         'catch(e){document.documentElement.setAttribute("data-theme","light")}</script>')

FOOTER = """<footer class="footer on-navy">
  <div class="wrap foot">
    <div>
      <img class="lgD" src="assets/laoyu-logo-dark-mode.svg" alt="LAOYU" width="140" height="34">
      <p>Think First. Improve Always. Build with AI.</p>
      <p class="footPos">Practical AI × Manufacturing × Workplace Productivity</p>
    </div>
    <div>
      <h4>PLATFORM</h4>
      <a href="ai-lab.html">AI Lab</a>
      <a href="resources.html">Resources</a>
      <a href="automation.html">Automation</a>
      <a href="learn.html">Learn</a>
      <a href="case-studies.html">Case Studies</a>
      <a href="ai-tools.html">AI Tools</a>
    </div>
    <div>
      <h4>COMPANY</h4>
      <a href="about.html">Our Story</a>
      <a href="contact.html">Contact</a>
      <a href="privacy.html">Privacy</a>
      <a href="terms.html">Terms</a>
      <a href="privacy.html#analytics" data-consent-open>Privacy choices</a>
    </div>
    <div>
      <h4>CONNECT</h4>
      <a href="https://www.tiktok.com/@laoyu.talks" target="_blank" rel="noopener noreferrer">TikTok @laoyu.talks</a>
      <a href="mailto:laoyutalks@gmail.com">laoyutalks@gmail.com</a>
      <a href="contact.html">Contact form</a>
    </div>
  </div>
  <div class="wrap copy">
    <span>© <span data-year></span> LAOYU. All rights reserved.</span>
    <span>Built with ♥ by LAOYU</span>
  </div>
</footer>"""


def nav_html(page):
    out = []
    here = SECTION.get(page, page)
    for href, label in NAV:
        # on the homepage, section links stay on the page
        if page == "index.html" and href.startswith("index.html#"):
            href = href[len("index.html"):]
        cur = ' aria-current="page"' if href == here else ""
        out.append('<a href="%s"%s>%s</a>' % (href, cur, label))
    return '<nav class="links" aria-label="Main">' + "".join(out) + "</nav>"


def stamp(path):
    page = os.path.basename(path)
    src = open(path, encoding="utf-8", newline="").read()
    s = src
    notes = []
    new_style = "v3.css" in s

    # <html> class
    s, n = re.subn(r"<html lang=\"en\"(?: class=\"[^\"]*\")?>", '<html lang="en" class="%s">' % ("v3" if new_style else "v3 legacy"), s, count=1)
    if not n: notes.append("no <html lang> tag")

    # theme start-up script: light unless the visitor chose dark
    s, n = re.subn(r"<script>try\{if\(localStorage\.getItem\(\"laoyuTheme\"\).*?</script>", lambda m: THEME, s, count=1, flags=re.S)
    if not n: notes.append("no theme script")

    # shell stylesheet: before v3.css on new pages, otherwise last in <head>
    old_link = r"<link rel=\"stylesheet\" href=\"shell3\.css\?v=[^\"]*\">"
    link = '<link rel="stylesheet" href="shell3.css?v=%s">' % SHELL_V
    if new_style:
        s = re.sub(old_link, "", s)
        s = re.sub(r"(<link rel=\"stylesheet\" href=\"v3\.css)", lambda m: link + m.group(1), s, count=1)
    else:
        # the link sits on its own line: remove its line breaks too, or every run adds a blank line
        s = re.sub(r"\n*" + old_link + r"\n*", "\n", s)
        s = s.replace(THEME, link + "\n" + THEME, 1)
    if "shell3.css" not in s: notes.append("shell3.css not linked")

    # header
    s, n = re.subn(r"<header class=\"nav[^\"]*\">", '<header class="nav on-navy">', s, count=1)
    if not n: notes.append("no header")
    s, n = re.subn(r"<nav class=\"links\"[^>]*>.*?</nav>", lambda m: nav_html(page), s, count=1, flags=re.S)
    if not n: notes.append("no nav")

    # footer
    s, n = re.subn(r"<footer class=\"footer[^\"]*\">.*?</footer>", lambda m: FOOTER, s, count=1, flags=re.S)
    if not n: notes.append("no footer")

    # 4.1 accessibility: one visible-on-focus skip link per page, first thing in <body>, aimed at <main id="main">
    nl = "\r\n" if "\r\n" in s else "\n"   # Windows checkouts use CRLF; keep line endings consistent
    s = re.sub(r"\r?\n?<a class=\"(?:sr|skipLink)\" href=\"#main\">Skip to content</a>", "", s)
    if "<main" in s:
        s = re.sub(r"<main(?![^>]*\bid=)([^>]*)>", r'<main id="main"\1>', s, count=1)
        s, n = re.subn(r"(<body[^>]*>)", lambda m: m.group(1) + nl + '<a class="skipLink" href="#main">Skip to content</a>', s, count=1)
        if not n: notes.append("no <body> for skip link")

    # 4.1 SEO: canonical URL (og:url, else the page's own address) on indexable pages that have none
    if 'rel="canonical"' not in s and "noindex" not in s and "</title>" in s:
        m = re.search(r'<meta property="og:url" content="([^"]+)">', s)
        url = m.group(1) if m else SITE + page
        s = s.replace("</title>", '</title><link rel="canonical" href="%s">' % url, 1)

    # 4.2 brand: every tab title ends in " | LAOYUTALKS"
    def fix_title(m):
        t = m.group(2)
        t = re.sub(r"\s*(?:\||-)\s*LAOYU(?:TALKS)?(?: Content Brain)?\s*$", "", t)
        if t.startswith("LAOYUTALKS"): return m.group(0)   # homepage keeps "LAOYUTALKS | ..."
        return m.group(1) + t + BRAND + m.group(3)
    s = re.sub(r"(<title>)([^<]*)(</title>)", fix_title, s, count=1)
    s = re.sub(r'(<meta property="og:title" content=")([^"]*)(">)', fix_title, s, count=1)

    # 4.2 navigation: breadcrumb under the header on second-level pages
    nl = "\r\n" if "\r\n" in s else "\n"
    s = re.sub(r'\r?\n<nav class="crumbs"[^>]*>.*?</nav>', "", s, flags=re.S)
    if page in PARENTS and "<main" in s and "noindex, follow" not in s:
        t = re.search(r"<title>([^<]*)</title>", s).group(1)
        name = t[:-len(BRAND)] if t.endswith(BRAND) else t
        s = re.sub(r"(<main[^>]*>)", lambda m: m.group(1) + nl + crumbs_html(page, name), s, count=1)

    # 4.2: consent-gated analytics + "Your tools" (saved / recent) on every page, loaded last
    s = re.sub(r'<script src="(?:analytics|me)\.js\?v=[^"]*" defer></script>', "", s)
    if "</body>" in s and "http-equiv=\"refresh\"" not in s:
        s = s.replace("</body>", '<script src="analytics.js?v=%s" defer></script><script src="me.js?v=%s" defer></script></body>' % (Q9_V, Q9_V), 1)

    # 5.0: fact strip under the hero title of every tool page (replaced on each run)
    s = re.sub(r'<ul class="v5Facts".*?</ul>', "", s, flags=re.S)
    fh = facts_html(page)
    if fh and 'class="hero resHero"' in s:
        hero = re.search(r'<section class="hero resHero">.*?</section>', s, flags=re.S)
        if hero and '<ul class="resMeta">' in hero.group(0):   # after the description, before the audience line
            s, n = re.subn(r'(<section class="hero resHero">.*?)(<ul class="resMeta">)', lambda m: m.group(1) + fh + m.group(2), s, count=1, flags=re.S)
        else:   # after the description paragraph(s) that follow the title
            s, n = re.subn(r'(<section class="hero resHero">.*?</h1>\s*(?:<p[^>]*>.*?</p>\s*)*)', lambda m: m.group(1) + fh, s, count=1, flags=re.S)
        if not n: notes.append("no hero title for facts")

    # 5.0 tool first: tool markup is visible from the first paint (no "hidden" that a script removes later,
    # which moved the whole page and the footer: CLS up to 0.88)
    s = re.sub(r'(<(?:div|section)\b[^>]*\bclass="[^"]*\bgated\b[^"]*"[^>]*?)\s+hidden(?=[\s>])', r"\1", s)

    # 5.0 layout stability: the "runs in your browser" note is in the HTML from the start
    # (ux.js adopts it instead of inserting one after the first paint, which shifted the tool down)
    s = re.sub(r'<p class="trustNote" data-static>.*?</p>', "", s, flags=re.S)
    def has_fields(at): return re.search(r"<(?:input|textarea|select)\b", s[at:s.find("</main>", at)]) is not None
    m = re.search(r'<div class="gated">(\s*<div class="resTools">.*?</div>)?', s, flags=re.S)
    if m and has_fields(m.start()):
        s = s[:m.end()] + TRUST + s[m.end():]
    s = re.sub(r'(<div class="toolWrap")', lambda mm: TRUST + mm.group(1), s) if 'class="toolWrap"' in s and has_fields(s.find('class="toolWrap"')) else s

    # 5.0 layout stability: web fonts never swap in after the first paint (no layout shift); the
    # "Inter Fallback" face in shell3.css keeps first-visit text close to Inter's size
    s = s.replace("&display=swap", "&display=optional")

    # 5.0: older pages only need Inter + Noto Sans SC (shell3.css sets every font token to Inter)
    s = s.replace("family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;600;700&", "family=Inter:wght@400;500;600;700&")

    # cache-bust the drawer script
    s = re.sub(r"sidebar\.js\?v=[0-9a-z]+", "sidebar.js?v=" + SIDEBAR_V, s)

    if s != src:
        open(path, "w", encoding="utf-8", newline="").write(s)
    return s != src, notes


def main():
    changed = 0
    for path in sorted(glob.glob(os.path.join(ROOT, "*.html"))):
        did, notes = stamp(path)
        changed += did
        if notes:
            print("%-34s %s" % (os.path.basename(path), "; ".join(notes)))
    print("stamped %d page(s)" % changed)


if __name__ == "__main__":
    sys.exit(main())
