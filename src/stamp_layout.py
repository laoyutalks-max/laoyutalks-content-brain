"""LAOYUTALKS 3.0 - stamp the shared header, footer and shell stylesheet into every page.

One place to change the site menu or footer: edit NAV / FOOTER below, then run
    python src/stamp_layout.py
from the repo root. Safe to run again (it replaces what it stamped before).
Run it after any page generator in src/ too, because those still write the old header.

Pages that load v3.css are new-style pages (class "v3"); all others also get the
class "legacy", which switches on the legacy skin in shell3.css.
"""
import glob, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHELL_V = "20261204v6"     # bump when shell3.css changes
SIDEBAR_V = "20261204b"   # bump when sidebar.js changes
SITE = "https://laoyutalks-max.github.io/laoyutalks-content-brain/"  # GitHub Pages address, for canonical links

# Menu items (LAOYUTALKS 4.0): six sections. About, Contact and social links live in the footer.
NAV = [("index.html", "Home"), ("ai-lab.html", "AI Lab"), ("resources.html", "Resources"),
       ("automation.html", "Automation"), ("learn.html", "Learn"), ("case-studies.html", "Case Studies")]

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
      <a href="about.html">About LAOYU</a>
      <a href="contact.html">Contact</a>
      <a href="privacy.html">Privacy</a>
      <a href="terms.html">Terms</a>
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
    for href, label in NAV:
        # on the homepage, section links stay on the page
        if page == "index.html" and href.startswith("index.html#"):
            href = href[len("index.html"):]
        out.append('<a href="%s">%s</a>' % (href, label))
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
    s = re.sub(r"\n?<a class=\"(?:sr|skipLink)\" href=\"#main\">Skip to content</a>", "", s)
    if "<main" in s:
        s = re.sub(r"<main(?![^>]*\bid=)([^>]*)>", r'<main id="main"\1>', s, count=1)
        s, n = re.subn(r"(<body[^>]*>)", r'\1\n<a class="skipLink" href="#main">Skip to content</a>', s, count=1)
        if not n: notes.append("no <body> for skip link")

    # 4.1 SEO: canonical URL (og:url, else the page's own address) on indexable pages that have none
    if 'rel="canonical"' not in s and "noindex" not in s and "</title>" in s:
        m = re.search(r'<meta property="og:url" content="([^"]+)">', s)
        url = m.group(1) if m else SITE + page
        s = s.replace("</title>", '</title><link rel="canonical" href="%s">' % url, 1)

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
