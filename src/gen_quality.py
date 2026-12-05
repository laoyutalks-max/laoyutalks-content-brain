"""LAOYUTALKS 5.0 - build quality.html (the Quality Dashboard) from src/quality_main.html.

The page shell (head, header, footer) is copied from case-studies.html, then the shared
menu, footer and skip link are stamped as usual:
    python src/gen_quality.py && python src/stamp_layout.py
The page is noindex (an internal review page), English only, and not in the sitemap.
"""
import os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, "case-studies.html"), encoding="utf-8").read()
main = open(os.path.join(ROOT, "src", "quality_main.html"), encoding="utf-8").read().strip()

TITLE = "Quality Dashboard | LAOYUTALKS"
DESC = "LAOYUTALKS quality review: scores for seven categories, evidence, defects, open tasks and test status."

s = re.sub(r"<title>.*?</title>", "<title>%s</title>" % TITLE, src, count=1)
s = re.sub(r'<link rel="canonical"[^>]*>', "", s)
s = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % DESC, s, count=1)
s = re.sub(r'<meta name="robots" content="[^"]*">', '<meta name="robots" content="noindex, follow">', s, count=1)
s = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="%s">' % TITLE, s, count=1)
s = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="%s">' % DESC, s, count=1)
s = re.sub(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="https://laoyutalks-max.github.io/laoyutalks-content-brain/quality.html">', s, count=1)
s = re.sub(r"<main\b.*?</main>", lambda m: main, s, count=1, flags=re.S)
# the dashboard needs no case-study or resource data
s = re.sub(r'<script src="(?:resources-data|workflows-data|cases-data|cases)\.js\?v=[^"]*"></script>', "", s)
s = re.sub(r'<script type="application/ld\+json">.*?</script>\s*', "", s, flags=re.S)
open(os.path.join(ROOT, "quality.html"), "w", encoding="utf-8", newline="").write(s)
print("wrote quality.html")
