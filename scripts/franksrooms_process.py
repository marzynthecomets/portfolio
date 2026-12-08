"""
Generates the five icons for the FranksRooms "The Process" stepper (306x194).

For each step there are two files in public/franksrooms/process/:
  pN.svg         animated: plays once from the moment it loads
  pN-static.svg  the finished frame, for people with reduced motion on

The page shows the current step's icon and swaps in a fresh copy each time
you change steps, so it plays again (see Process + ReplayArt in the page).
Animation is SMIL (<animate>) so it runs inside an <img> in every browser.

Steps 3 and 4 have two "frames": the first plays, then hands off to the
second, which is also the finished/static frame.

Run:  python3 scripts/franksrooms_process.py
"""
import pathlib

# ---- Palette (same tokens as the rest of the case study) ----
NAVY, LIME, LIME50, ACCENT, MILK, SANDY = "#10094C", "#E4F262", "#F8FFB7", "#2514BA", "#FFFDFA", "#E6DCCB"
W, H = 306, 194
OUT = pathlib.Path(__file__).resolve().parent.parent / "public/franksrooms/process"

# ---- Small helpers --------------------------------------------------------
def ln(w=2, fill="none"):
    """Navy outline style (pass fill= for filled shapes)."""
    return f'fill="{fill}" stroke="{NAVY}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'

EASE = 'calcMode="spline" keyTimes="0;1" keySplines="0.65 0 0.35 1"'          # ease-in-out, 2 values
def springy(n):
    """Spline easing for an n-value list (used for bouncy overshoot-and-settle)."""
    kt = ";".join(f"{i/(n-1):.3f}" for i in range(n))
    return f'calcMode="spline" keyTimes="{kt}" keySplines="' + ";".join(["0.33 0 0.4 1"] * (n - 1)) + '"'

class Art:
    """Builds one drawing. In animated mode the helpers add SMIL; in static
    mode they just return the finished shape, so one recipe makes both files."""
    def __init__(self, anim):
        self.anim = anim

    def pop(self, cx, cy, t, inner, dur=0.45):
        """Scale `inner` up from (cx,cy) with a little overshoot, starting at t seconds."""
        if not self.anim:
            return inner
        return (f'<g transform="translate({cx} {cy})"><g transform="scale(0)">'
                f'<animateTransform attributeName="transform" type="scale" values="0;1.12;1" begin="{t:.2f}s" dur="{dur}s" fill="freeze" {springy(3)}/>'
                f'<g transform="translate({-cx} {-cy})">{inner}</g></g></g>')

    def fade(self, t, inner, dur=0.4, to=1):
        """Fade `inner` in (to `to` opacity) starting at t."""
        if not self.anim:
            return f'<g opacity="{to}">{inner}</g>' if to != 1 else inner
        return (f'<g opacity="0"><animate attributeName="opacity" from="0" to="{to}" begin="{t:.2f}s" dur="{dur}s" fill="freeze"/>{inner}</g>')

    def draw(self, t, shape_open, dur=0.5):
        """Draw a stroke on from start to end. shape_open = '<path d=... ' (no closing '/>')."""
        if not self.anim:
            return shape_open + '/>'
        return (shape_open + ' pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1">'
                f'<animate attributeName="stroke-dashoffset" from="1" to="0" begin="{t:.2f}s" dur="{dur}s" fill="freeze" {EASE}/></path>')

    def slide(self, dx, dy, t, inner, dur=0.6):
        """Move `inner` in from an offset (dx,dy) to where it's drawn."""
        if not self.anim:
            return inner
        return (f'<g transform="translate({dx} {dy})"><animateTransform attributeName="transform" type="translate" '
                f'values="{dx} {dy};0 0" begin="{t:.2f}s" dur="{dur}s" fill="freeze" {EASE}/>{inner}</g>')

    def frame_out(self, t, inner, dur=0.35):
        """Show `inner` from the start, then fade it away at t (first frame of a 2-frame icon).
        Left out entirely in the static file."""
        if not self.anim:
            return ""
        return f'<g><animate attributeName="opacity" from="1" to="0" begin="{t:.2f}s" dur="{dur}s" fill="freeze"/>{inner}</g>'

def svg(body):
    """Wrap a drawing. No background or frame: it sits straight on the card."""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{body}</svg>')


# =====================================================================
# 1. Frame the problem — founder's "?" leads to the site's analytics.
# =====================================================================
def p1(a):
    o = []
    bubble = f'<path d="M40 52h76a8 8 0 0 1 8 8v40a8 8 0 0 1-8 8H72l-16 14v-14H40a8 8 0 0 1-8-8V60a8 8 0 0 1 8-8z" {ln(2,"#fff")}/>'
    o.append(a.pop(56, 122, 0.2, bubble))                                   # bubble grows from its tail
    q = f'<text x="78" y="95" text-anchor="middle" font-family="DM Sans, sans-serif" font-weight="700" font-size="40" fill="{ACCENT}">?</text>'
    o.append(a.pop(78, 82, 0.55, q))                                        # then the question mark
    o.append(a.draw(0.95, f'<path d="M136 96h24m-8-8 8 8-8 8" {ln(2)}', 0.35))   # arrow
    win = (f'<rect x="172" y="40" width="104" height="112" rx="8" {ln(2,"#fff")}/><line x1="172" y1="58" x2="276" y2="58" {ln(2)}/>'
           + "".join(f'<circle cx="{182+i*8}" cy="49" r="2.4" fill="{NAVY}"/>' for i in range(3))
           + f'<line x1="186" y1="138" x2="262" y2="138" {ln(1.6)}/>')
    o.append(a.pop(224, 96, 1.25, win))                                     # browser window
    for i, h in enumerate((26, 44, 34, 62)):                                # bars grow up from the baseline
        x, fill, t = 190 + i * 18, LIME if i == 3 else SANDY, 1.6 + i * 0.13
        if a.anim:
            o.append(f'<rect x="{x}" y="138" width="11" height="0" rx="1.5" {ln(1.6, fill)}>'
                     f'<animate attributeName="height" values="0;{h}" begin="{t:.2f}s" dur="0.45s" fill="freeze" {EASE}/>'
                     f'<animate attributeName="y" values="138;{138-h}" begin="{t:.2f}s" dur="0.45s" fill="freeze" {EASE}/></rect>')
        else:
            o.append(f'<rect x="{x}" y="{138-h}" width="11" height="{h}" rx="1.5" {ln(1.6, fill)}/>')
    o.append(a.draw(2.25, f'<path d="M193 100 L211 84 L229 92 L249 66" fill="none" stroke="{ACCENT}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"', 0.6))
    return svg("".join(o))


# =====================================================================
# 2. Plan the study — the checklist ticks off, then 10 participant dots fill in.
# =====================================================================
def p2(a):
    o = [f'<rect x="62" y="36" width="130" height="138" rx="8" {ln(2,"#fff")}/>',
         f'<rect x="102" y="28" width="50" height="16" rx="4" {ln(2, NAVY)}/>']
    widths = [70, 54, 62]
    # First the empty checklist writes itself: each box pops in and its line grows out.
    for i in range(3):
        y, t = 60 + i * 26, 0.25 + i * 0.2
        o.append(a.pop(85, y + 7, t, f'<rect x="78" y="{y}" width="14" height="14" rx="3" {ln(1.8,"#fff")}/>', 0.35))
        bar = f'<rect x="102" y="{y+3}" height="7" rx="3.5" fill="{NAVY}" opacity="{1 if i==0 else .35}"'
        if a.anim:
            o.append(bar + f' width="0"><animate attributeName="width" from="0" to="{widths[i]}" begin="{t+0.1:.2f}s" dur="0.4s" fill="freeze" {EASE}/></rect>')
        else:
            o.append(bar + f' width="{widths[i]}"/>')
    # Then each item gets ticked: box turns lime, check draws on.
    for i in range(3):
        y, t = 60 + i * 26, 1.15 + i * 0.35
        if a.anim:
            o.append(f'<rect x="78" y="{y}" width="14" height="14" rx="3" {ln(1.8, LIME)} opacity="0"><set attributeName="opacity" to="1" begin="{t:.2f}s" fill="freeze"/></rect>')
        else:
            o.append(f'<rect x="78" y="{y}" width="14" height="14" rx="3" {ln(1.8, LIME)}/>')
        o.append(a.draw(t, f'<path d="M81 {y+7} l3 3.5 l6 -7" {ln(2)}', 0.25))
    # Finally the participants: white → lime, one by one.
    for i in range(10):
        cx, cy, t = 216 + (i % 2) * 26, 56 + (i // 2) * 24, 2.3 + i * 0.09
        if a.anim:
            o.append(f'<circle cx="{cx}" cy="{cy}" r="8" {ln(1.6,"#fff")}>'
                     f'<set attributeName="fill" to="{LIME}" begin="{t:.2f}s" fill="freeze"/>'
                     f'<animate attributeName="r" values="8;10;8" begin="{t:.2f}s" dur="0.3s" fill="freeze" {springy(3)}/></circle>')
        else:
            o.append(f'<circle cx="{cx}" cy="{cy}" r="8" {ln(1.6, LIME)}/>')
    return svg("".join(o))


# =====================================================================
# 3. Test the site — frame 1: a recording close-up of eyes glancing around;
#    frame 2: pull back to the listing page as heat blobs bloom where they looked.
# =====================================================================
def p3(a):
    o = []
    # ---- frame 1 (animated file only) ----
    corners = "".join(f'<path d="{d}" {ln(2.4)}/>' for d in ("M22 40v-18h18", "M284 40v-18h-18", "M22 154v18h18", "M284 154v18h-18"))
    def eye_outline(cx, cy):
        return f'<path d="M{cx-48} {cy} Q{cx} {cy-46} {cx+48} {cy} Q{cx} {cy+46} {cx-48} {cy} Z" {ln(2.6,"#fff")}/>'
    def iris(cx, cy):
        return f'<circle cx="{cx}" cy="{cy}" r="23" fill="{NAVY}"/><circle cx="{cx+6}" cy="{cy-7}" r="7.5" fill="#fff"/>'
    # irises glance: right, left, right, down-right, back (all together)
    look = ('<animateTransform attributeName="transform" type="translate" '
            'values="11 0;11 0;-12 0;-12 0;12 0;12 0;6 7;6 7" keyTimes="0;0.12;0.25;0.42;0.55;0.7;0.82;1" '
            'begin="0s" dur="2.4s" fill="freeze"/>')
    rec = (f'<circle cx="40" cy="38" r="5.5" fill="{LIME}" stroke="{NAVY}" stroke-width="1.4">'
           '<animate attributeName="opacity" values="1;0.25;1" dur="0.8s" begin="0s" repeatCount="3"/></circle>'
           f'<text x="51" y="42.5" font-family="DM Mono, monospace" font-size="12" fill="{NAVY}" letter-spacing="1.2">REC</text>'
           f'<text x="266" y="42.5" text-anchor="end" font-family="DM Mono, monospace" font-size="11" fill="{NAVY}" opacity=".6" letter-spacing="1">00:04:12</text>')
    f1 = (corners + eye_outline(96, 102) + eye_outline(210, 102)
          + f'<g>{look}{iris(96, 102)}{iris(210, 102)}</g>' + rec)
    o.append(a.frame_out(2.5, f1))

    # ---- frame 2: the listing page heatmap (this is also the static frame) ----
    page = (f'<rect x="56" y="22" width="194" height="152" rx="8" {ln(2,"#fff")}/><line x1="56" y1="40" x2="250" y2="40" {ln(2)}/>'
            + "".join(f'<circle cx="{66+i*8}" cy="31" r="2.4" fill="{NAVY}"/>' for i in range(3))
            + f'<rect x="96" y="27" width="120" height="8" rx="4" fill="none" stroke="{NAVY}" stroke-width="1.2" opacity=".5"/>'
            + f'<rect x="68" y="52" width="74" height="10" rx="5" fill="{NAVY}" opacity=".3"/><rect x="148" y="52" width="40" height="10" rx="5" fill="{NAVY}" opacity=".3"/>'
            + "".join(f'<rect x="{68+c*60}" y="74" width="52" height="86" rx="4" {ln(1.5,"#fff")}/><rect x="{72+c*60}" y="78" width="44" height="34" rx="2" fill="{SANDY}"/>'
                      f'<rect x="{72+c*60}" y="120" width="34" height="5" rx="2.5" fill="{NAVY}"/><rect x="{72+c*60}" y="130" width="24" height="5" rx="2.5" fill="{NAVY}" opacity=".35"/>' for c in range(3)))
    def blob(x, y, r):
        return "".join(f'<circle cx="{x}" cy="{y}" r="{r*f:.1f}" fill="{c}" fill-opacity="{op}"/>'
                       for f, c, op in ((1, LIME, .55), (.62, LIME, .85), (.3, ACCENT, .7)))
    blobs = "".join(a.pop(x, y, 3.3 + k * 0.35, blob(x, y, r), 0.6) for k, (x, y, r) in enumerate(((104, 57, 22), (150, 96, 30), (92, 124, 16))))
    cursor = f'<path d="M206 118 l0 22 l6 -5 l4.5 9.5 l4.5 -1.9 l-4.5 -9.3 l7.5 0 z" fill="#fff" stroke="{NAVY}" stroke-width="1.6" stroke-linejoin="round"/>'
    cursor = a.slide(-40, 20, 4.4, cursor, 0.8)
    f2 = page + blobs + cursor
    if a.anim:
        # zoom out from a little bigger to normal while it fades in = "pulling back"
        f2 = (f'<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="2.6s" dur="0.4s" fill="freeze"/>'
              f'<g transform="translate(153 97)"><g transform="scale(1.25)">'
              f'<animateTransform attributeName="transform" type="scale" values="1.25;1" begin="2.6s" dur="0.7s" fill="freeze" {EASE}/>'
              f'<g transform="translate(-153 -97)">{f2}</g></g></g></g>')
    o.append(f2)
    return svg("".join(o))


# =====================================================================
# 4. Make sense of the data — frame 1: stickies fly into theme columns;
#    frame 2: gaze, interviews and analytics converge on one insight.
# =====================================================================
def p4(a):
    o = []
    # ---- frame 1 (animated file only): affinity board ----
    def st(x, y, r, f):
        return (f'<g transform="rotate({r} {x+15} {y+12})"><rect x="{x}" y="{y}" width="30" height="24" rx="2" {ln(1.6,f)}/>'
                f'<path d="M{x+5} {y+9}h18M{x+5} {y+15}h11" stroke="{NAVY}" stroke-width="1.2" opacity=".5"/></g>')
    cols = [(52, LIME, 4), (130, SANDY, 3), (208, "#fff", 2)]
    board = (f'<rect x="30" y="20" width="246" height="158" rx="8" {ln(2,LIME50)}/>'
             + "".join(f'<rect x="{x}" y="32" width="56" height="14" rx="7" fill="{ACCENT}"/><rect x="{x+10}" y="37" width="36" height="4" rx="2" fill="#fff"/>' for x, _, _ in cols)
             + "".join(f'<line x1="{x}" y1="30" x2="{x}" y2="168" stroke="{NAVY}" stroke-width="1" opacity=".15"/>' for x in (118, 196)))
    # stickies start piled at the bottom centre and fly to their column, interleaved by row
    stickies, n = [], 0
    for i in range(4):
        for x, f, cnt in cols:
            if i < cnt:
                sx, sy = x + 13 + (i % 2) * 3 - 1, 56 + i * 28
                stickies.append(a.slide(153 - sx - 15, 150 - sy, 0.3 + n * 0.14, st(sx, sy, (-4, 3, -2, 5)[i], f), 0.5))
                n += 1
    o.append(a.frame_out(2.8, board + "".join(stickies)))

    # ---- frame 2: triangulation (also the static frame) ----
    src = [(56, 46, "eye"), (56, 148, "bubble"), (250, 148, "bars")]
    cx, cy = 153, 104
    def icon(kind, x, y):
        ring = f'<circle cx="{x}" cy="{y}" r="24" {ln(2,"#fff")}/>'
        if kind == "eye":
            return ring + f'<path d="M{x-14} {y} q14 -14 28 0 q-14 14 -28 0z" {ln(1.8)}/><circle cx="{x}" cy="{y}" r="4" fill="{ACCENT}"/>'
        if kind == "bubble":
            return ring + f'<path d="M{x-13} {y-9}h26a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-14l-6 5v-5h-6a3 3 0 0 1-3-3v-10a3 3 0 0 1 3-3z" {ln(1.8)}/>'
        return ring + "".join(f'<rect x="{x-11+i*8}" y="{y+9-h}" width="5" height="{h}" rx="1" fill="{NAVY}"/>' for i, h in enumerate((8, 14, 20)))
    T0 = 3.0
    o.append(a.fade(T0, f'<path d="M56 46 L250 148 L56 148 Z" fill="none" stroke="{NAVY}" stroke-width="1" opacity=".18"/>', 0.4))
    for k, (x, y, _) in enumerate(src):                                  # dashed lines grow from each source to the centre
        t = T0 + 0.5 + k * 0.2
        if a.anim:
            o.append(f'<line x1="{x}" y1="{y}" x2="{x}" y2="{y}" stroke="{ACCENT}" stroke-width="1.6" stroke-dasharray="4 4">'
                     f'<animate attributeName="x2" from="{x}" to="{cx}" begin="{t:.2f}s" dur="0.5s" fill="freeze" {EASE}/>'
                     f'<animate attributeName="y2" from="{y}" to="{cy}" begin="{t:.2f}s" dur="0.5s" fill="freeze" {EASE}/></line>')
        else:
            o.append(f'<line x1="{x}" y1="{y}" x2="{cx}" y2="{cy}" stroke="{ACCENT}" stroke-width="1.6" stroke-dasharray="4 4"/>')
    o += [a.pop(x, y, T0 + k * 0.15, icon(kind, x, y)) for k, (x, y, kind) in enumerate(src)]
    star = (f'<circle cx="{cx}" cy="{cy}" r="22" fill="{LIME}" fill-opacity=".35"/>'
            f'<path d="M{cx} {cy-16} l4.5 10 l11 1 l-8.5 7.5 l2.5 11 l-9.5 -5.5 l-9.5 5.5 l2.5 -11 l-8.5 -7.5 l11 -1 z" {ln(1.8,LIME)}/>')
    o.append(a.pop(cx, cy, T0 + 1.25, star, 0.55))
    label = (f'<path d="M206 42 Q 180 50 168 88" fill="none" stroke="{ACCENT}" stroke-width="1.4"/>'
             f'<rect x="206" y="34" width="74" height="16" rx="8" fill="{ACCENT}"/>'
             f'<text x="243" y="45.5" text-anchor="middle" font-family="DM Mono, monospace" font-size="9" fill="#fff" letter-spacing=".6">INSIGHT</text>')
    o.append(a.fade(T0 + 1.7, label, 0.4))
    return svg("".join(o))


# =====================================================================
# 5. Design & deliver — three teammates' drafts slide into one card; it
#    fills in and gets a lime check.
# =====================================================================
def p5(a):
    o = []
    def wf(x, y, s=0.75):
        return (f'<g transform="translate({x} {y}) scale({s})"><rect width="64" height="80" rx="6" {ln(2,"#fff")}/>'
                f'<rect x="8" y="8" width="48" height="26" rx="3" fill="{SANDY}"/><rect x="8" y="42" width="34" height="5" rx="2.5" fill="{NAVY}"/>'
                f'<rect x="8" y="52" width="44" height="5" rx="2.5" fill="{NAVY}" opacity=".35"/><rect x="8" y="64" width="22" height="9" rx="4.5" fill="{LIME}" stroke="{NAVY}" stroke-width="1.2"/></g>')
    drafts = [(30, 32), (30, 104), (86, 68)]
    for k, (x, y) in enumerate(drafts):
        o.append(a.pop(x + 24, y + 30, 0.2 + k * 0.18, a.fade(0, wf(x, y), 0.01, 0.45) if not a.anim else f'<g opacity=".45">{wf(x, y)}</g>'))
        if a.anim:
            # a copy of each draft slides over into the final card and fades as it arrives
            dx, dy = 206 - x, 66 - y
            o.append(f'<g opacity="0"><set attributeName="opacity" to=".6" begin="1.2s" fill="freeze"/>'
                     f'<animate attributeName="opacity" from=".6" to="0" begin="1.55s" dur="0.4s" fill="freeze"/>'
                     f'<g><animateTransform attributeName="transform" type="translate" values="0 0;{dx} {dy}" begin="1.2s" dur="0.75s" fill="freeze" {EASE}/>{wf(x, y)}</g></g>')
    o.append(a.draw(1.0, f'<path d="M140 98h26m-8-8 8 8-8 8" {ln(2)}', 0.35))
    card = f'<rect x="184" y="34" width="92" height="126" rx="8" {ln(2,"#fff")}/>'
    o.append(a.pop(230, 97, 1.75, card, 0.5))
    parts = [f'<rect x="194" y="44" width="72" height="40" rx="4" fill="{SANDY}"/>',
             f'<rect x="194" y="94" width="50" height="6" rx="3" fill="{NAVY}"/>',
             f'<rect x="194" y="106" width="64" height="6" rx="3" fill="{NAVY}" opacity=".35"/>',
             f'<rect x="194" y="118" width="44" height="6" rx="3" fill="{NAVY}" opacity=".35"/>',
             f'<rect x="194" y="132" width="40" height="16" rx="8" {ln(1.4, LIME)}/>']
    o += [a.fade(2.1 + k * 0.1, p, 0.3) for k, p in enumerate(parts)]
    check = f'<circle cx="272" cy="38" r="15" {ln(2, LIME)}/><path d="M265 38 l5 5 l9 -10" {ln(2.6)}/>'
    o.append(a.pop(272, 38, 2.75, check, 0.5))
    return svg("".join(o))


if __name__ == "__main__":
  OUT.mkdir(parents=True, exist_ok=True)
  for n, fn in enumerate((p1, p2, p3, p4, p5), 1):
    (OUT / f"p{n}.svg").write_text(fn(Art(True)))
    (OUT / f"p{n}-static.svg").write_text(fn(Art(False)))
  print("wrote", OUT)
