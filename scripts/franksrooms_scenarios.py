"""
Generates the scenario-card drawings for the FranksRooms case study (217x117,
the image slot at the top of each scenario card in "The Study").

For each scenario there are two files in public/franksrooms/scenarios/:
  sN.svg         animated: plays once from the moment it loads
  sN-static.svg  the finished frame, for people with reduced motion on

The page only hands the animated file to an <img> once it's on screen and
clears it when it leaves, so it replays each time (see ReplayArt in the page).
Animation is SMIL (<animate>) so it runs inside an <img> in every browser.

Run:  python3 scripts/franksrooms_scenarios.py
"""
import pathlib

# ---- Palette (same tokens as the rest of the case study) ----
NAVY, LIME, ACCENT, MILK, SANDY = "#10094C", "#E4F262", "#2514BA", "#FFFDFA", "#E6DCCB"
W, H = 217, 117
OUT = pathlib.Path(__file__).resolve().parent.parent / "public/franksrooms/scenarios"

# Easing presets for SMIL. keySplines are cubic-bezier curves, one per gap
# between keyTimes.
EASE = 'calcMode="spline" keyTimes="0;1" keySplines="0.65 0 0.35 1"'                      # ease-in-out
def springy(n):
    """Spline easing for an n-value 'values' list (bouncy settle)."""
    kt = ";".join(f"{i/(n-1):.3f}" for i in range(n))
    return f'calcMode="spline" keyTimes="{kt}" keySplines="' + ";".join(["0.33 0 0.4 1"] * (n - 1)) + '"'

def line(w=2, fill="none"):
    """Shared navy outline style. Pass fill= for shapes that are filled too."""
    return f'fill="{fill}" stroke="{NAVY}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'

def svg(body):
    """Wrap a drawing: milk background so lime reads on the lime-50 card."""
    # non-scaling-stroke: when the card shows the drawing bigger than 217px, the
    # shapes grow but lines stay their drawn weight (matching the process icons).
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            '<style>*{vector-effect:non-scaling-stroke}</style>'
            f'<rect width="{W}" height="{H}" rx="6" fill="{MILK}"/>{body}</svg>')


# =====================================================================
# Scenario 1 — budget + dates: a lime range sweeps across a calendar,
# then a price tag drops in on its string and swings to a stop.
# =====================================================================
def scenario1(anim):
    o = []
    # Calendar body + navy header strip + two binder rings.
    cx, cy, cw, ch = 30, 16, 104, 86
    o.append(f'<rect x="{cx}" y="{cy}" width="{cw}" height="{ch}" rx="6" {line(fill="#FFFFFF")}/>')
    o.append(f'<path d="M{cx} {cy+6} a6 6 0 0 1 6 -6 h{cw-12} a6 6 0 0 1 6 6 v10 h-{cw} z" fill="{NAVY}"/>')
    for rx in (cx + 24, cx + cw - 24):
        o.append(f'<line x1="{rx}" y1="{cy-5}" x2="{rx}" y2="{cy+6}" {line(2.6)}/>')
    # Date grid: 7 columns x 4 rows of little squares.
    gx, gy, cell, gap = cx + 9, cy + 24, 10, 3
    # The summer range: these cells (row, col) turn lime in order.
    rng = [(1, 3), (1, 4), (1, 5), (1, 6), (2, 0), (2, 1), (2, 2), (2, 3), (2, 4), (2, 5), (2, 6), (3, 0), (3, 1)]
    order = {rc: i for i, rc in enumerate(rng)}
    for r in range(4):
        for c in range(7):
            x, y = gx + c * (cell + gap), gy + r * (cell + gap)
            if (r, c) in order:
                i = order[(r, c)]
                if anim:
                    # starts sand, flips to lime one after another
                    o.append(f'<rect x="{x}" y="{y}" width="{cell}" height="{cell}" rx="2" fill="{SANDY}">'
                             f'<set attributeName="fill" to="{LIME}" begin="{0.35 + i*0.07:.2f}s" fill="freeze"/></rect>')
                else:
                    o.append(f'<rect x="{x}" y="{y}" width="{cell}" height="{cell}" rx="2" fill="{LIME}"/>')
            else:
                o.append(f'<rect x="{x}" y="{y}" width="{cell}" height="{cell}" rx="2" fill="{SANDY}"/>')
    # Navy rings on the first and last day of the range.
    for k, (r, c) in enumerate((rng[0], rng[-1])):
        x, y = gx + c * (cell + gap) + cell / 2, gy + r * (cell + gap) + cell / 2
        t = 0.35 + (0 if k == 0 else len(rng) - 1) * 0.07
        ring = f'<circle cx="{x}" cy="{y}" r="6.5" {line(1.6)}'
        o.append(ring + (f' opacity="0"><set attributeName="opacity" to="1" begin="{t:.2f}s" fill="freeze"/></circle>' if anim else '/>'))

    # Price tag hanging from a string. Origin of the inner group = the hang point.
    hx, hy = 168, 10
    tag = (f'<line x1="0" y1="0" x2="0" y2="18" {line(1.4)}/>'
           f'<path d="M-15 26 L0 16 L15 26 V70 a4 4 0 0 1 -4 4 H-11 a4 4 0 0 1 -4 -4 Z" {line(2, fill=LIME)}/>'
           f'<circle cx="0" cy="25" r="3" {line(1.4, fill=MILK)}/>'
           f'<text x="0" y="58" text-anchor="middle" font-family="DM Sans, sans-serif" font-weight="700" font-size="22" fill="{NAVY}">$</text>')
    o.append(f'<line x1="{hx-14}" y1="{hy}" x2="{hx+14}" y2="{hy}" {line(2)}/>')   # little rail it hangs from
    if anim:
        t0 = 1.45
        o.append(f'<g transform="translate({hx} {hy})">'
                 # drop in from above the frame
                 f'<g transform="translate(0 -95)"><animateTransform attributeName="transform" type="translate" values="0 -95;0 4;0 0" begin="{t0}s" dur="0.55s" fill="freeze" {springy(3)}/>'
                 # swing around the hang point, smaller each time
                 f'<g><animateTransform attributeName="transform" type="rotate" values="0;14;-9;5;-2;0" begin="{t0+0.35:.2f}s" dur="1.6s" fill="freeze" {springy(6)}/>'
                 f'{tag}</g></g></g>')
    else:
        o.append(f'<g transform="translate({hx} {hy})">{tag}</g>')
    return svg("".join(o))


# =====================================================================
# Scenario 2 — near Williamsburg: a pin drops in the middle of a little
# street map, rings ripple out from it, and listings (dots) pop up nearby.
# =====================================================================
def scenario2(anim):
    o = []
    # Street grid: faint navy lines, slightly skewed so it reads as a map.
    for x in (36, 74, 112, 150, 188):
        o.append(f'<line x1="{x}" y1="0" x2="{x - 10}" y2="117" stroke="{NAVY}" stroke-width="1" stroke-opacity=".16"/>')
    for y in (24, 60, 96):
        o.append(f'<line x1="0" y1="{y + 6}" x2="217" y2="{y - 6}" stroke="{NAVY}" stroke-width="1" stroke-opacity=".16"/>')

    px, py = 108.5, 67          # the pin's tip: centered; rings and dots work off this point
    # Ripple rings: each grows out from the pin, then settles as a faint ring.
    # (radius, opacity it settles at)
    rings = [(16, .55), (29, .35), (42, .18)]
    land = 0.4 + 0.5            # when the pin hits the map
    for k, (r, op) in enumerate(rings):
        base = f'<circle cx="{px}" cy="{py}" fill="none" stroke="{ACCENT}" stroke-width="1.6"'
        if anim:
            t = land + k * 0.22
            o.append(base + f' r="0" opacity="0">'
                     f'<animate attributeName="r" from="2" to="{r}" begin="{t:.2f}s" dur="0.7s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.2 0.6 0.4 1"/>'
                     # flash bright as it leaves the pin, then fade down to its resting opacity
                     f'<animate attributeName="opacity" values="0;1;{op}" keyTimes="0;0.15;1" begin="{t:.2f}s" dur="0.7s" fill="freeze"/></circle>')
        else:
            o.append(base + f' r="{r}" opacity="{op}"/>')

    # Listings near the pin: small lime dots that pop in one by one.
    # (dx, dy) offsets from the pin's tip, picked to sit between the rings.
    dots = [(-24, -10), (20, 12), (-10, 26), (32, -20), (-36, 14), (-28, -28)]
    for k, (dx, dy) in enumerate(dots):
        x, y = px + dx, py + dy
        if anim:
            t = land + 0.75 + k * 0.12
            o.append(f'<circle cx="{x}" cy="{y}" r="0" {line(1.4, fill=LIME)}>'
                     f'<animate attributeName="r" values="0;5.5;4" begin="{t:.2f}s" dur="0.35s" fill="freeze" {springy(3)}/></circle>')
        else:
            o.append(f'<circle cx="{x}" cy="{y}" r="4" {line(1.4, fill=LIME)}/>')

    # The pin (drawn last so it sits on top of everything).
    pin = (f'<path d="M0 0 C -4 -8, -12 -13, -12 -22 a12 12 0 0 1 24 0 C 12 -13, 4 -8, 0 0 Z" {line(2, fill=LIME)}/>'
           f'<circle cx="0" cy="-22" r="4.2" fill="{NAVY}"/>')
    shadow = f'<ellipse cx="{px}" cy="{py+1}" rx="7" ry="2.2" fill="{NAVY}" fill-opacity=".2"'
    if anim:
        o.append(shadow + f' opacity="0"><set attributeName="opacity" to="1" begin="{land:.2f}s" fill="freeze"/></ellipse>')
        # Drops from above the frame and bounces once.
        o.append(f'<g transform="translate({px} {py - 110})"><animateTransform attributeName="transform" type="translate" '
                 f'values="{px} {py-110};{px} {py};{px} {py-7};{px} {py}" begin="0.4s" dur="0.75s" fill="freeze" {springy(4)}/>{pin}</g>')
    else:
        o.append(shadow + '/>')
        o.append(f'<g transform="translate({px} {py})">{pin}</g>')
    return svg("".join(o))


# =====================================================================
# Scenario 3 — queer-friendly roommates: a white brownstone with dark
# windows; one window "turns on" (flickers to lime), a rod slides out on
# its sill, and a pride flag unrolls down from it and sways to a stop.
# =====================================================================
PRIDE = ["#E40303", "#FF8C00", "#FFED00", "#008026", "#24408E", "#732982"]   # six-stripe flag

def scenario3(anim):
    o = []
    x, y, w, h = 66, 16, 84, 92                       # facade box
    o.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" {line(fill="#FFFFFF")}/>')
    o.append(f'<rect x="{x-5}" y="{y-6}" width="{w+10}" height="8" rx="1.5" {line(fill=NAVY)}/>')   # cornice
    # Upper windows: 2 floors x 2 columns, each with a sill underneath.
    lit = (0, 1)                                      # (floor, column) of the window that turns on
    for r, wy in enumerate((y + 12, y + 38)):
        for c, wx in enumerate((x + 14, x + 48)):
            if (r, c) == lit and anim:
                # Starts dark, flickers on/off/on, then stays lime.
                o.append(f'<rect x="{wx}" y="{wy}" width="22" height="18" rx="1.5" {line(1.6, fill=NAVY)}>'
                         f'<animate attributeName="fill" values="{NAVY};{LIME};{NAVY};{LIME}" keyTimes="0;0.25;0.45;1" '
                         f'calcMode="discrete" begin="0.5s" dur="0.45s" fill="freeze"/></rect>')
            else:
                o.append(f'<rect x="{wx}" y="{wy}" width="22" height="18" rx="1.5" {line(1.6, fill=LIME if (r, c) == lit else NAVY)}/>')
            o.append(f'<line x1="{wx}" y1="{wy+21}" x2="{wx+22}" y2="{wy+21}" {line(2.2)}/>')    # sill
    o.append(f'<rect x="{x+48}" y="{y+64}" width="22" height="18" rx="1.5" {line(1.6, fill=NAVY)}/>')  # ground-floor window
    o.append(f'<path d="M{x+16} {y+h-10} v-11 a9 9 0 0 1 18 0 v11 z" {line(1.6, fill=NAVY)}/>')       # arched door
    for k in range(2):                                                                               # stoop steps
        o.append(f'<rect x="{x+10-k*4}" y="{y+h-10+k*5}" width="{30+k*8}" height="5" {line(1.4, fill=MILK)}/>')
    o.append(f'<line x1="20" y1="{y+h}" x2="197" y2="{y+h}" {line()}/>')                              # sidewalk

    # Flag: centered under the lit window, hanging from a rod on its sill.
    # Everything below is drawn around (0,0) = middle of the rod.
    fx, fy = x + 48 + 11, y + 12 + 21                # window's center x, sill y
    fw, fh = 26, 24                                  # flag size (a touch wider than the window)
    stripes = "".join(f'<rect x="{-fw/2}" y="{i*fh/6:.2f}" width="{fw}" height="{fh/6+0.3:.2f}" fill="{col}"/>'
                      for i, col in enumerate(PRIDE))
    flag = stripes + f'<rect x="{-fw/2}" y="0" width="{fw}" height="{fh}" {line(1.6)}/>'
    rod = f'<line x1="{-fw/2-3}" y1="0" x2="{fw/2+3}" y2="0" {line(2.6)}/>'
    if anim:
        t_rod, t_unroll, t_sway = 1.05, 1.3, 1.95
        o.append(f'<g transform="translate({fx} {fy})">')
        o.append('<defs><clipPath id="unroll">'
                 # a window onto the flag that grows downward = the flag unrolling
                 f'<rect x="{-fw/2-4}" y="-2" width="{fw+8}" height="0">'
                 f'<animate attributeName="height" from="0" to="{fh+6}" begin="{t_unroll}s" dur="0.7s" fill="freeze" {EASE}/></rect>'
                 '</clipPath></defs>')
        # Sway: skew pivots at the top edge, so the bottom swings side to side.
        o.append(f'<g><animateTransform attributeName="transform" type="skewX" values="0;7;-4.5;2;0" '
                 f'begin="{t_sway}s" dur="1.5s" fill="freeze" {springy(5)}/>'
                 f'<g clip-path="url(#unroll)">{flag}</g></g>')
        # Rod slides out from the middle.
        o.append(f'<g transform="scale(0 1)"><animateTransform attributeName="transform" type="scale" values="0 1;1 1" '
                 f'begin="{t_rod}s" dur="0.3s" fill="freeze" {EASE}/>{rod}</g>')
        o.append('</g>')
    else:
        o.append(f'<g transform="translate({fx} {fy})">{flag}{rod}</g>')
    return svg("".join(o))


OUT.mkdir(parents=True, exist_ok=True)
for n, fn in ((1, scenario1), (2, scenario2), (3, scenario3)):
    (OUT / f"s{n}.svg").write_text(fn(True))
    (OUT / f"s{n}-static.svg").write_text(fn(False))
print("wrote", OUT)
