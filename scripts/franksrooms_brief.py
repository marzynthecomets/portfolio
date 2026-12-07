"""
Generates the two drawings for the FranksRooms "The Brief" slot (405x372):

  public/franksrooms/brief/brief.svg         animated: a tangled line (no dots) eases
                                             into a clean line, dots pop onto it, then
                                             icons (search, listing card, person,
                                             message) pop in over the dots. Plays once
                                             and holds on the final frame.
  public/franksrooms/brief/brief-static.svg  the final frame only, for people who
                                             have reduced motion turned on.

The animation uses SMIL (<animate>) instead of CSS because CSS can't morph a
path's shape in every browser; SMIL can, even inside an <img>.

Run:  python3 scripts/franksrooms_brief.py
"""
import math, pathlib

# ---- Palette (same tokens as the rest of the case study) ----
NAVY, LIME, ACCENT, MILK, SANDY = "#10094C", "#E4F262", "#2514BA", "#FFFDFA", "#E6DCCB"
W, H = 405, 372                      # slot size on desktop
OUT = pathlib.Path(__file__).resolve().parent.parent / "public/franksrooms/brief"

# ---- Both lines are 8 cubic curves joined end to end (9 anchor points). ----
# Using the same number of curves for both shapes is what lets SMIL morph one
# into the other point by point. Each anchor has a "tangent" vector: the curve
# leaves the anchor along +tangent and arrives along -tangent.
N = 8
X0, X1, MID = 38, W - 38, 196       # line runs edge to edge, centered vertically

def path(anchors, tangents):
    """Build an SVG path string from anchors + tangents (smooth joins)."""
    a, t = anchors, tangents
    d = f"M{a[0][0]:.1f} {a[0][1]:.1f}"
    for i in range(N):
        c1 = (a[i][0] + t[i][0], a[i][1] + t[i][1])          # leave anchor i
        c2 = (a[i+1][0] - t[i+1][0], a[i+1][1] - t[i+1][1])  # arrive at anchor i+1
        d += f" C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {a[i+1][0]:.1f} {a[i+1][1]:.1f}"
    return d

# Clean line: evenly spaced anchors on a soft wave. Dots sit on the odd anchors.
step = (X1 - X0) / N
AMP = 30                                     # wave height, px
# Two full waves, so the dots (odd anchors) land on peak, trough, peak, trough.
clean_a = [(X0 + i * step, MID - AMP * math.sin(i * math.pi / 2)) for i in range(N + 1)]
# Tangent = the wave's slope times one third of a step, so joins stay smooth.
clean_t = [(step / 3, -AMP * math.pi / 2 * math.cos(i * math.pi / 2) / 3) for i in range(N + 1)]

# Tangle: same two end points, the middle anchors scattered, and big tangents
# that swing around so each curve overshoots and loops back on itself.
tangle_a = [(X0, MID), (170, 130), (120, 250), (250, 150), (150, 180),
            (280, 260), (200, 110), (300, 200), (X1, MID)]
ang = [-10, 160, -30, 120, 280, 60, 200, -60, 20]    # degrees the tangent points
lng = [90, 150, 160, 150, 170, 150, 160, 140, 80]    # how far the curve swings
tangle_t = [(l * math.cos(math.radians(g)), l * math.sin(math.radians(g))) for g, l in zip(ang, lng)]

D_TANGLE, D_CLEAN = path(tangle_a, tangle_t), path(clean_a, clean_t)
DOTS = [clean_a[i] for i in (1, 3, 5, 7)]   # where the four steps land

# ---- Icons, drawn around (0,0), about 24px across ----
# Shared stroke style; sw() lets an icon part use a thinner or thicker line.
def sw(w=2.2): return f'fill="none" stroke="{NAVY}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'
S = sw()
ICONS = [
    # search: magnifying glass
    f'<circle cx="-3" cy="-3" r="7.5" {S}/><line x1="2.6" y1="2.6" x2="9" y2="9" {sw(3.2)}/>',
    # listing card: photo block + two text lines
    f'<rect x="-11" y="-9" width="22" height="18" rx="2.5" {S}/><rect x="-7.5" y="-5.5" width="15" height="6" rx="1" fill="{SANDY}"/>'
    f'<line x1="-7" y1="3.5" x2="4" y2="3.5" {sw(1.8)}/>',
    # person
    f'<circle cx="0" cy="-4.5" r="4.5" {S}/><path d="M-8.5 10 q0 -9.5 8.5 -9.5 q8.5 0 8.5 9.5" {S}/>',
    # message bubble with a tail
    f'<path d="M-10 -8 h20 a2.5 2.5 0 0 1 2.5 2.5 v9 a2.5 2.5 0 0 1 -2.5 2.5 h-11 l-5 4.5 v-4.5 h-4 a2.5 2.5 0 0 1 -2.5 -2.5 v-9 a2.5 2.5 0 0 1 2.5 -2.5 z" {S}/>'
    f'<line x1="-5" y1="-2" x2="5" y2="-2" {sw(1.8)}/>',
]

# ---- Timeline (seconds) ----
T_DRAW, T_HOLD, T_MORPH = 1.4, 0.5, 1.8       # scribble draws on, pauses, untangles
T_DOT0, T_DOT_GAP = T_DRAW + T_HOLD + T_MORPH, 0.18
T_ICON0, T_ICON_GAP = T_DOT0 + 0.75, 0.32
EASE = 'calcMode="spline" keyTimes="0;1" keySplines="0.65 0 0.35 1"'   # ease-in-out
POP = 'calcMode="spline" keyTimes="0;0.7;1" keySplines="0.3 0 0.4 1;0.4 0 0.6 1"'  # overshoot then settle

def build(animated):
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">']
    # The line. pathLength="1" lets the draw-on work no matter the real length.
    if animated:
        o.append(f'<path d="{D_TANGLE}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" fill="none" stroke="{NAVY}" stroke-width="2.5" stroke-linecap="round">'
                 f'<animate attributeName="stroke-dashoffset" from="1" to="0" dur="{T_DRAW}s" fill="freeze" {EASE}/>'
                 f'<animate attributeName="d" from="{D_TANGLE}" to="{D_CLEAN}" begin="{T_DRAW + T_HOLD}s" dur="{T_MORPH}s" fill="freeze" {EASE}/>'
                 '</path>')
    else:
        o.append(f'<path d="{D_CLEAN}" fill="none" stroke="{NAVY}" stroke-width="2.5" stroke-linecap="round"/>')
    for k, ((x, y), icon) in enumerate(zip(DOTS, ICONS)):
        td, ti = T_DOT0 + k * T_DOT_GAP, T_ICON0 + k * T_ICON_GAP
        o.append(f'<g transform="translate({x:.1f} {y:.1f})">')
        # Dot: pops on, then swells into a soft lime halo as the icon lands.
        if animated:
            o.append(f'<circle r="0" fill="{LIME}" stroke="{NAVY}" stroke-width="2">'
                     f'<animate attributeName="r" values="0;8;6.5" begin="{td:.2f}s" dur="0.45s" fill="freeze" {POP}/>'
                     f'<animate attributeName="r" from="6.5" to="32" begin="{ti:.2f}s" dur="0.5s" fill="freeze" {EASE}/>'
                     f'<animate attributeName="stroke-opacity" from="1" to="0" begin="{ti:.2f}s" dur="0.3s" fill="freeze"/>'
                     '</circle>')
        else:
            o.append(f'<circle r="32" fill="{LIME}" stroke="none"/>')
        # Icon badge: white circle + icon, scales up from the dot's center.
        badge = f'<circle r="26" fill="{MILK}" stroke="{NAVY}" stroke-width="2"/><g transform="scale(1.2)">{icon}</g>'
        if animated:
            o.append(f'<g transform="scale(0)" opacity="0">'
                     f'<animateTransform attributeName="transform" type="scale" values="0;1.12;1" begin="{ti:.2f}s" dur="0.55s" fill="freeze" {POP}/>'
                     f'<animate attributeName="opacity" from="0" to="1" begin="{ti:.2f}s" dur="0.2s" fill="freeze"/>'
                     f'{badge}</g>')
        else:
            o.append(badge)
        o.append('</g>')
    o.append('</svg>')
    return "".join(o)

OUT.mkdir(parents=True, exist_ok=True)
(OUT / "brief.svg").write_text(build(True))
(OUT / "brief-static.svg").write_text(build(False))
print("wrote", OUT)
