"""LAOYUTALKS 5.0 - fact strip for tool pages.

Reads resources-data.js (the same data the Resources Hub cards use) and returns, per page,
the facts shown under the tool page title: Free / no sign-up, category, level, time, what you
need, and an honest "Simulated AI" label for rule-based AI tools and demos.
Used by src/stamp_layout.py; also by src/qa_check.py.
"""
import os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def _block(js, start, end="};"):
    return js.split(start, 1)[1].split(end, 1)[0]


def load_facts():
    js = open(os.path.join(ROOT, "resources-data.js"), encoding="utf-8").read()
    levels = {k: (en, zh) for k, en, zh in re.findall(r'(\w+):\s*\["(Beginner|Intermediate|Advanced)", "([^"]+)"\]', js)}
    cats3 = {k: (en, zh) for k, en, zh in re.findall(r'\n\s+(\w+):\s+\{ t: \["([^"]+)", "([^"]+)"\]', _block(js, "D.cats3 = {"))}
    cat_of = {}
    for k, ids in re.findall(r'\n\s+(\w+): \[([^\]]*)\]', _block(js, "var CAT3 = {")):
        for i in re.findall(r'"([^"]+)"', ids):
            cat_of[i] = k
    starts = [(m.start(), m.group(1)) for m in re.finditer(r'\bid: "([a-z0-9-]+)", url: "\1\.html"', js)]
    starts += [(m.start(), m.group(1)) for m in re.finditer(r'\btool\("([a-z0-9-]+)"', js)]
    starts.sort()
    out = {}
    for n, (at, rid) in enumerate(starts):
        chunk = js[at: starts[n + 1][0] if n + 1 < len(starts) else len(js)]
        lv = re.search(r'level: "(\w+)"', chunk)
        tm = re.search(r'setup: \["([^"]+)", "([^"]+)"\]', chunk)
        sw = re.search(r'software: \["([^"]+)", "([^"]+)"\]', chunk)
        is_tool_helper = chunk.startswith("tool(")
        out[rid + ".html"] = {
            "level": levels.get(lv.group(1) if lv else "beginner", ("Beginner", "入门")),
            "time": (tm.group(1), tm.group(2)) if tm else ("2 min", "2 分钟"),
            "needs": (sw.group(1), sw.group(2)) if sw else ("Web browser", "网页浏览器"),
            "cat": cats3.get(cat_of.get(rid, "productivity"), ("Productivity", "效率")),
            "ai": is_tool_helper or (re.search(r'type: "(\w+)"', chunk) or [0, ""])[1] in ("demo", "aitool"),
        }
    return out


FACTS = None


def facts_html(page):
    global FACTS
    if FACTS is None:
        FACTS = load_facts()
    f = FACTS.get(page)
    if not f:
        return ""

    def li(label, val):
        return ('<li><span class="en"><b>%s</b> %s</span><span class="zh"><b>%s</b> %s</span></li>'
                % (label[0], val[0], label[1], val[1]))
    items = ['<li class="vfFree"><span class="en">Free · No sign-up</span><span class="zh">免费 · 无需注册</span></li>',
             li(("Category", "分类"), f["cat"]), li(("Level", "难度"), f["level"]),
             li(("Time", "用时"), f["time"]), li(("Needs", "所需"), f["needs"])]
    if f["ai"]:
        items.append('<li class="vfAi"><span class="en">Simulated AI · fixed rules in your browser</span>'
                     '<span class="zh">模拟 AI · 浏览器内固定规则</span></li>')
    return '<ul class="v5Facts" aria-label="About this tool" data-i18n-block>' + "".join(items) + "</ul>"


if __name__ == "__main__":
    for k, v in sorted(load_facts().items()):
        print(k, v)
