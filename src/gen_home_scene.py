"""Generate the homepage hero scene (isometric smart factory) and write it into index.html.

Pure inline SVG: no images, no libraries, ~10 KB. Colours and motion live in v4.css
(.h5Scene). Run from the repo root:  python src/gen_home_scene.py
The scene is placed between <!--scene:start--> and <!--scene:end--> in index.html.
"""
import math, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = 26                         # size of one floor tile
OX, OY = 520, 150              # screen position of world origin
C, N = math.cos(math.radians(30)), math.sin(math.radians(30))


def P(x, y, z=0):
    return OX + (x - y) * C * S, OY + (x + y) * N * S - z * S


def pts(*ps):
    return " ".join(f"{a:.1f},{b:.1f}" for a, b in ps)


def box(x, y, z, w, d, h, cls):
    """Isometric box: top, left (front-left, y+) and right (front-right, x+) faces."""
    t = pts(P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h))
    l = pts(P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h))
    r = pts(P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h))
    return (f'<polygon class="{cls}T" points="{t}"/><polygon class="{cls}L" points="{l}"/>'
            f'<polygon class="{cls}R" points="{r}"/>')


def line(a, b, cls):
    return f'<path class="{cls}" d="M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}"/>'


out = []
W, D = 16, 11
# floor slab and grid
out.append(box(0, 0, -0.45, W, D, 0.45, "pf"))
g = "".join(f"M{P(i,0)[0]:.1f} {P(i,0)[1]:.1f}L{P(i,D)[0]:.1f} {P(i,D)[1]:.1f}" for i in range(W + 1))
g += "".join(f"M{P(0,j)[0]:.1f} {P(0,j)[1]:.1f}L{P(W,j)[0]:.1f} {P(W,j)[1]:.1f}" for j in range(D + 1))
out.append(f'<path class="grid" d="{g}"/>')
# floor markings (walkway)
out.append(f'<polygon class="walk" points="{pts(P(0,5.2),P(W,5.2),P(W,5.8),P(0,5.8))}"/>')

# control tower with a bar dashboard (abstract, no figures)
out.append(box(13.6, 0.0, 0, 1.6, 1.6, 4.2, "tw"))
x, y, d = 13.6, 0.0, 1.6
out.append(f'<polygon class="scr" points="{pts(P(x+.15,y+d,1.4),P(x+1.45,y+d,1.4),P(x+1.45,y+d,3.9),P(x+.15,y+d,3.9))}"/>')
for i, hh in enumerate([1.1, 1.6, 0.9, 2.1]):
    x0 = x + .3 + i * .3
    out.append(f'<polygon class="bar" style="--i:{i}" points="{pts(P(x0,y+d,1.6),P(x0+.18,y+d,1.6),P(x0+.18,y+d,1.6+hh),P(x0,y+d,1.6+hh))}"/>')
# two conveyor lines running along x
LINES = [(2.2, 1.2), (7.0, 1.2)]
for y, dd in LINES:
    out.append(box(1, y, 0, 14, dd, 0.55, "cv"))
    out.append(line(P(1, y + dd / 2, 0.56), P(15, y + dd / 2, 0.56), "belt"))

# products moving along each belt (CSS animates translate along the x axis)
dx, dy = P(1, 0)[0] - P(0, 0)[0], P(1, 0)[1] - P(0, 0)[1]
for k, (y, dd) in enumerate(LINES):
    for i in range(5):
        out.append(f'<g class="prod" style="--d:-{i*2.6 + k*1.3:.1f}s">{box(1.2, y + .3, .56, .6, .6, .5, "pr")}</g>')
out.insert(0, f'<style>.h5Scene .prod{{--dx:{dx*13:.1f}px;--dy:{dy*13:.1f}px}}</style>')

# machines straddling the lines (back to front)
out.append(box(4.0, 1.4, 0, 2.2, 2.6, 2.4, "m"))
out.append(box(9.6, 1.4, 0, 2.2, 2.6, 2.0, "m"))
out.append(box(6.6, 6.2, 0, 2.4, 2.8, 2.2, "m"))
# machine screens (front-left faces) and status LEDs
for (x, y, w, d, h) in [(4.0, 1.4, 2.2, 2.6, 2.4), (9.6, 1.4, 2.2, 2.6, 2.0), (6.6, 6.2, 2.4, 2.8, 2.2)]:
    out.append(f'<polygon class="scr" points="{pts(P(x+.3,y+d,h*.45),P(x+w-.3,y+d,h*.45),P(x+w-.3,y+d,h*.85),P(x+.3,y+d,h*.85))}"/>')
    lx, ly = P(x + .45, y + d, h * .3)
    out.append(f'<circle class="led" cx="{lx:.1f}" cy="{ly:.1f}" r="2.6"/>')
    lx, ly = P(x + .8, y + d, h * .3)
    out.append(f'<circle class="led a" cx="{lx:.1f}" cy="{ly:.1f}" r="2.6"/>')

# robot arm beside line 2
out.append(box(12.2, 5.9, 0, 1, 1, .5, "rb"))
bx, by = P(12.7, 6.4, .5)
out.append(f'<g class="arm"><path class="armL" d="M{bx:.1f} {by:.1f}L{bx:.1f} {by-48:.1f}L{bx-34:.1f} {by-78:.1f}L{bx-44:.1f} {by-50:.1f}"/>'
           f'<circle class="joint" cx="{bx:.1f}" cy="{by-48:.1f}" r="5"/><circle class="joint" cx="{bx-34:.1f}" cy="{by-78:.1f}" r="5"/>'
           f'<path class="grip" d="M{bx-44:.1f} {by-50:.1f}l-5 9M{bx-44:.1f} {by-50:.1f}l5 9"/></g>')

# workstation / operator desk front-left
out.append(box(2.0, 6.6, 0, 1.8, 1.2, .9, "dk"))
out.append(f'<polygon class="scr" points="{pts(P(2.3,6.75,.95),P(3.5,6.75,.95),P(3.5,6.75,1.75),P(2.3,6.75,1.75))}"/>')
# pallet of finished goods
out.append(box(1.0, 9.2, 0, 1.6, 1.2, .25, "pl"))
out.append(box(1.15, 9.3, .25, .65, .5, .5, "pr"))
out.append(box(1.85, 9.3, .25, .65, .5, .5, "pr"))
out.append(box(1.5, 9.85, .25, .65, .5, .5, "pr"))

# AI layer: floating nodes linked to equipment
NODES = [(5.1, 2.7, 6.2), (10.7, 2.7, 5.6), (7.8, 7.6, 5.4), (14.4, 0.8, 7.2), (2.9, 7.2, 4.6)]
NP = [P(*n) for n in NODES]
links = [(0, 1), (0, 2), (1, 2), (1, 3), (2, 3), (2, 4), (0, 4)]
out.append('<g class="ai">' + "".join(line(NP[a], NP[b], "net") for a, b in links))
tops = [(5.1, 2.7, 2.4), (10.7, 2.7, 2.0), (7.8, 7.6, 2.2), (14.4, 0.8, 4.2), (2.9, 7.2, 1.8)]
out.append("".join(line(NP[i], P(*tops[i]), "drop") for i in range(len(NODES))))
for i, (sx, sy) in enumerate(NP):
    out.append(f'<circle class="halo" cx="{sx:.1f}" cy="{sy:.1f}" r="15" style="--d:{i*.7:.1f}s"/><circle class="node" cx="{sx:.1f}" cy="{sy:.1f}" r="5"/>')
# packets travelling along two links
for i, (a, b) in enumerate([(0, 1), (2, 3), (4, 0)]):
    out.append(f'<circle class="pkt" r="3"><animateMotion dur="{3.2+i*.6:.1f}s" repeatCount="indefinite" begin="{i*.9:.1f}s" '
               f'path="M{NP[a][0]:.1f} {NP[a][1]:.1f}L{NP[b][0]:.1f} {NP[b][1]:.1f}"/></circle>')
out.append("</g>")

# viewBox around everything
xs = [P(x, y, z)[0] for x in (0, W) for y in (0, D) for z in (0,)]
vb = "250 -16 650 540"
svg = (f'<svg viewBox="{vb}" focusable="false" aria-hidden="true">' + "".join(out) + "</svg>")

path = os.path.join(ROOT, "index.html")
html = open(path, encoding="utf-8").read()
new, n = re.subn(r"<!--scene:start-->.*?<!--scene:end-->", lambda m: "<!--scene:start-->" + svg + "<!--scene:end-->", html, flags=re.S)
if n != 1:
    raise SystemExit("scene markers not found in index.html")
if new != html:
    open(path, "w", encoding="utf-8", newline="\n").write(new)
print(f"scene: {len(svg)/1024:.1f} KB, written={new != html}")
