"""
Animated TL;DR drawings + "What we delivered" icons for the FranksRooms case
study (344x154 each). Each gets an animated file (plays once from load) and a
-static file (finished frame, for reduced motion). The page loops them every
few seconds while they're on screen.

TL;DR drawings are built from the original hand-tuned drawings saved in
scripts/franksrooms_tldr_src/: we split each into its shapes and wrap groups
of shapes in animation. Deliverable icons are drawn here from scratch.

Run:  python3 scripts/franksrooms_tldr.py
"""
import pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from franksrooms_process import Art, ln, EASE, springy, NAVY, LIME, LIME50, ACCENT, MILK, SANDY

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE / "franksrooms_tldr_src"
OUT = HERE.parent / "public/franksrooms/tldr"
W, H = 344, 154

def shapes(name):
    """Split an original drawing into its top-level shapes (one string each)."""
    s = (SRC / f"{name}.svg").read_text()
    body = s[s.index(">") + 1 : s.rindex("</svg>")]
    parts = re.findall(r"<g[^>]*>.*?</g>|<[^>]+/>|<text[^>]*>.*?</text>", body, re.S)
    return parts

def svg(body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{body}</svg>'

def rise(a, t, inner, dy=14, dur=0.45):
    """Fade in while moving up from dy below."""
    if not a.anim:
        return inner
    return (f'<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="{t:.2f}s" dur="{dur}s" fill="freeze"/>'
            f'<g transform="translate(0 {dy})"><animateTransform attributeName="transform" type="translate" values="0 {dy};0 0" begin="{t:.2f}s" dur="{dur}s" fill="freeze" {EASE}/>{inner}</g></g>')

def grow_bar(a, x, base, w, h, t, extra, dur=0.45):
    """A bar that grows up from its baseline."""
    if not a.anim:
        return f'<rect x="{x}" y="{base-h}" width="{w}" height="{h}" {extra}/>'
    return (f'<rect x="{x}" y="{base}" width="{w}" height="0" {extra}>'
            f'<animate attributeName="height" values="0;{h}" begin="{t:.2f}s" dur="{dur}s" fill="freeze" {EASE}/>'
            f'<animate attributeName="y" values="{base};{base-h}" begin="{t:.2f}s" dur="{dur}s" fill="freeze" {EASE}/></rect>')


# ---------- TL;DR 1: Who — the FranksRooms site builds itself ----------
def who(a):
    p = shapes("01-who")
    assert 'fill="#134F34"' in p[7] and p[8].startswith("<image") and len(p) == 24, len(p)
    o = [p[0]]                                                   # background
    o.append(a.pop(172, 78, 0.15, "".join(p[1:7])))              # browser window + url bar
    o.append(a.fade(0.5, p[7], 0.35))                            # green banner
    o.append(a.pop(124, 61, 0.75, p[8]))                         # logo
    o += [a.fade(0.95 + k * 0.1, p[9 + k], 0.3) for k in range(2)]   # headline bars
    for c in range(3):                                           # listing cards rise one by one
        o.append(rise(a, 1.15 + c * 0.18, "".join(p[12 + c * 4 : 16 + c * 4])))
    o.append(a.pop(199, 70.5, 1.85, p[11]))                      # lime button last
    return svg("".join(o))

# ---------- TL;DR 2: What — listing & lister, magnifier moves from one to the other ----------
def what(a):
    p = shapes("02-what")
    assert p[16].startswith("<text") and len(p) == 19, len(p)
    o = [p[0]]
    listing, profile = "".join(p[1:7]), "".join(p[7:16])
    o.append(a.slide(-30, 0, 0.15, a.fade(0.15, listing, 0.4) if a.anim else listing, 0.5))
    o.append(a.slide(30, 0, 0.4, a.fade(0.4, profile, 0.4) if a.anim else profile, 0.5))
    o.append(a.pop(176, 77, 0.9, p[16]))                         # "&"
    lens = "".join(p[17:19])
    if a.anim:                                                   # lens appears over the listing, then glides to the lister
        o.append(f'<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="1.2s" dur="0.3s" fill="freeze"/>'
                 f'<g><animateTransform attributeName="transform" type="translate" values="-12 6;-12 6;88 -10" keyTimes="0;0.35;1" '
                 f'begin="1.2s" dur="1.5s" fill="freeze" calcMode="spline" keySplines="0 0 1 1;0.65 0 0.35 1"/>{lens}</g></g>')
    else:
        o.append(f'<g transform="translate(88 -10)">{lens}</g>')
    return svg("".join(o))

# ---------- TL;DR 3: Why — a home lights up, the path reaches the person ----------
ARC = "M140 82 C 170 50, 210 50, 236 76"
def arc_pt(t):
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = (140, 82), (170, 50), (210, 50), (236, 76)
    u = 1 - t
    return (u**3*x0 + 3*u*u*t*x1 + 3*u*t*t*x2 + t**3*x3, u**3*y0 + 3*u*u*t*y1 + 3*u*t*t*y2 + t**3*y3)
def why(a):
    p = shapes("03-why")
    assert p[13].startswith("<path") and "stroke-dasharray" in p[13] and len(p) == 17, len(p)
    o = [p[0]]
    lit = p[7]; assert 'fill="#E4F262"' in lit
    unlit = lit.replace(f'fill="{LIME}"', f'fill="{SANDY}"')
    if a.anim:                                                   # one window warms up to lime
        lit = unlit.replace("/>", f'><animate attributeName="fill" from="{SANDY}" to="{LIME}" begin="0.7s" dur="0.6s" fill="freeze" {EASE}/></rect>')
    building = "".join(p[1:7]) + lit + "".join(p[8:13])
    o.append(a.pop(94, 134, 0.15, building, 0.5))
    o.append(a.pop(268, 92, 0.9, "".join(p[14:16])))             # the person
    if a.anim:                                                   # dashed path draws on (revealed by a growing mask)
        o.append(f'<defs><mask id="arcm" maskUnits="userSpaceOnUse" x="0" y="0" width="{W}" height="{H}">'
                 f'<path d="{ARC}" fill="none" stroke="#fff" stroke-width="8" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1">'
                 f'<animate attributeName="stroke-dashoffset" from="1" to="0" begin="1.2s" dur="0.9s" fill="freeze" {EASE}/></path></mask></defs>'
                 f'<g mask="url(#arcm)">{p[13]}</g>')
    else:
        o.append(p[13])
    cursor = '<path d="M0 0 L0 22 L6 17 L10.5 26.5 L15 24.6 L10.5 15.3 L18 15.3 Z" fill="#E4F262" stroke="#10094C" stroke-width="1.8" stroke-linejoin="round" transform="rotate(-8)"/>'
    end = 0.55                                                   # how far along the path the cursor stops
    if a.anim:                                                   # cursor rides the path, stopping partway
        o.append(f'<g opacity="0"><set attributeName="opacity" to="1" begin="1.2s" fill="freeze"/>'
                 f'<g><animateMotion path="{ARC}" keyPoints="0;{end}" keyTimes="0;1" calcMode="linear" begin="1.2s" dur="0.9s" fill="freeze"/>'
                 f'<g transform="translate(4 -2)">{cursor}</g></g></g>')
    else:
        x, y = arc_pt(end)
        o.append(f'<g transform="translate({x+4:.1f} {y-2:.1f})">{cursor}</g>')
    return svg("".join(o))

# ---------- TL;DR 4: How — gaze hops across the screen, then interviews + analytics ----------
def how(a):
    p = shapes("04-how")
    assert len(p) == 28 and p[20].startswith("<path"), len(p)
    o = [p[0]]
    o.append(a.pop(115, 76, 0.15, "".join(p[1:11])))             # monitor + page
    circles = p[15:20]
    lines = p[11:15]
    for k, c in enumerate(circles):                              # fixation dots pop, each line draws to the next
        t = 0.65 + k * 0.32
        cx, cy = re.search(r'cx="([\d.]+)" cy="([\d.]+)"', c).groups()
        o.append(a.pop(float(cx), float(cy), t, c, 0.35))
        if k < 4:
            x1, y1, x2, y2 = re.search(r'x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"', lines[k]).groups()
            o.append(a.draw(t + 0.15, f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{ACCENT}" stroke-width="1.2" opacity=".6" fill="none"', 0.25))
    o.append(a.pop(252, 50, 2.2, "".join(p[20:23])))             # speech bubble
    o.append(a.fade(2.4, p[23], 0.3))                            # chart baseline
    for k, b in enumerate(p[24:28]):                             # bars grow, lime one last
        x, y, w, h = (float(v) for v in re.search(r'x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"', b).groups())
        extra = re.sub(r'\s(x|y|width|height)="[^"]*"', "", b)[5:-2]
        o.append(grow_bar(a, x, y + h, w, h, 2.55 + k * 0.13, extra))
    return svg("".join(o))


# ---------- Deliverables ----------
def report(a):
    o = [f'<rect width="{W}" height="{H}" fill="{MILK}"/>']
    doc = (f'<path d="M118 16 h86 l22 22 v104 a4 4 0 0 1 -4 4 h-104 a4 4 0 0 1 -4 -4 v-122 a4 4 0 0 1 4 -4z" {ln(2,"#fff")}/>'
           f'<path d="M204 16 v18 a4 4 0 0 0 4 4 h18" {ln(2)}/>')
    o.append(rise(a, 0.15, doc, 18, 0.5))
    o.append(a.fade(0.6, f'<rect x="130" y="30" width="52" height="7" rx="3.5" fill="{NAVY}"/>', 0.3))   # title
    if a.anim:                                                   # highlighter swipes left → right
        o.append(f'<rect x="128" y="50" width="0" height="9" rx="2" fill="{LIME}"><animate attributeName="width" from="0" to="70" begin="1.5s" dur="0.5s" fill="freeze" {EASE}/></rect>')
    else:
        o.append(f'<rect x="128" y="50" width="70" height="9" rx="2" fill="{LIME}"/>')
    for k, (y, w, op) in enumerate(((52, 66, 1), (64, 80, .35), (74, 60, .35))):   # text lines write on
        r = f'<rect x="130" y="{y}" height="5" rx="2.5" fill="{NAVY}" opacity="{op}"'
        o.append(r + (f' width="0"><animate attributeName="width" from="0" to="{w}" begin="{0.8+k*0.18:.2f}s" dur="0.35s" fill="freeze" {EASE}/></rect>' if a.anim else f' width="{w}"/>'))
    o.append(a.fade(1.9, f'<rect x="130" y="88" width="84" height="44" rx="3" fill="{LIME50}"/><line x1="134" y1="126" x2="210" y2="126" {ln(1.4)}/>', 0.3))
    o += [grow_bar(a, 138 + i * 18, 126, 11, h, 2.1 + i * 0.12, f'rx="1.5" {ln(1.4, LIME if i == 3 else SANDY)}') for i, h in enumerate((14, 24, 18, 32))]
    return svg("".join(o))

def annotated(a):
    o = [f'<rect width="{W}" height="{H}" fill="{MILK}"/>']
    page = (f'<rect x="70" y="18" width="150" height="118" rx="8" {ln(2,"#fff")}/><line x1="70" y1="34" x2="220" y2="34" {ln(2)}/>'
            + "".join(f'<circle cx="{80+i*8}" cy="26" r="2.4" fill="{NAVY}"/>' for i in range(3))
            + f'<rect x="82" y="44" width="70" height="10" rx="5" {ln(1.5,"#fff")}/>'
            + "".join(f'<rect x="{x}" y="64" width="58" height="60" rx="4" {ln(1.5,"#fff")}/><rect x="{x+4}" y="68" width="50" height="24" rx="2" fill="{SANDY}"/>'
                      f'<rect x="{x+4}" y="98" width="36" height="5" rx="2.5" fill="{NAVY}"/><rect x="{x+4}" y="108" width="26" height="5" rx="2.5" fill="{NAVY}" opacity=".35"/>' for x in (82, 148)))
    o.append(a.pop(145, 77, 0.15, page, 0.5))
    notes = [((152, 49), (244, 36)), ((136, 80), (244, 76)), ((190, 104), (244, 116))]
    for k, ((px, py), (nx, ny)) in enumerate(notes):
        t = 0.8 + k * 0.45
        o.append(a.draw(t + 0.2, f'<path d="M{px} {py} L{nx-4} {ny}" fill="none" stroke="{ACCENT}" stroke-width="1.4"', 0.3))
        note = (f'<rect x="{nx}" y="{ny-11}" width="70" height="22" rx="4" {ln(1.4, LIME50)}/>'
                f'<rect x="{nx+20}" y="{ny-5}" width="40" height="4" rx="2" fill="{NAVY}"/><rect x="{nx+20}" y="{ny+2}" width="28" height="4" rx="2" fill="{NAVY}" opacity=".35"/>'
                f'<circle cx="{nx+10}" cy="{ny}" r="7" fill="{ACCENT}"/><text x="{nx+10}" y="{ny+3.5}" text-anchor="middle" font-family="DM Sans, sans-serif" font-weight="700" font-size="9.5" fill="#fff">{k+1}</text>')
        o.append(a.slide(-12, 0, t + 0.4, a.fade(t + 0.4, note, 0.3) if a.anim else note, 0.35))
        o.append(a.pop(px, py, t, f'<circle cx="{px}" cy="{py}" r="4" fill="{ACCENT}" stroke="#fff" stroke-width="1.4"/>', 0.35))
    return svg("".join(o))

def metrics(a):
    o = [f'<rect width="{W}" height="{H}" fill="{MILK}"/>']
    def screen(x, label):
        return (f'<rect x="{x}" y="20" width="76" height="62" rx="6" {ln(2,"#fff")}/><line x1="{x}" y1="32" x2="{x+76}" y2="32" {ln(1.6)}/>'
                f'<rect x="{x+8}" y="40" width="60" height="18" rx="2" fill="{SANDY}"/><rect x="{x+8}" y="64" width="40" height="5" rx="2.5" fill="{NAVY}"/>'
                f'<rect x="{x+8}" y="72" width="22" height="6" rx="3" fill="{LIME}" stroke="{NAVY}" stroke-width="1"/>'
                f'<circle cx="{x+76}" cy="20" r="11" {ln(1.8, NAVY)}/><text x="{x+76}" y="24.5" text-anchor="middle" font-family="DM Mono, monospace" font-weight="500" font-size="12" fill="{LIME}">{label}</text>')
    o.append(a.pop(130, 51, 0.15, screen(92, "A")))
    o.append(a.pop(228, 51, 0.35, screen(190, "B")))
    o.append(a.fade(0.7, f'<line x1="86" y1="140" x2="282" y2="140" {ln(1.8)}/>', 0.3))
    o.append(grow_bar(a, 114, 140, 32, 28, 0.9, f'rx="2" {ln(1.6, SANDY)}', 0.5))
    if a.anim:   # B climbs level with A, then pulls ahead and turns lime
        o.append(f'<rect x="212" y="140" width="32" height="0" rx="2" {ln(1.6, SANDY)}>'
                 f'<animate attributeName="height" values="0;28;28;46" keyTimes="0;0.35;0.55;1" begin="0.9s" dur="1.4s" fill="freeze"/>'
                 f'<animate attributeName="y" values="140;112;112;94" keyTimes="0;0.35;0.55;1" begin="0.9s" dur="1.4s" fill="freeze"/>'
                 f'<animate attributeName="fill" from="{SANDY}" to="{LIME}" begin="1.75s" dur="0.4s" fill="freeze"/></rect>')
    else:
        o.append(f'<rect x="212" y="94" width="32" height="46" rx="2" {ln(1.6, LIME)}/>')
    arrow = f'<path d="M256 116 v-22 m-7 7 l7 -7 l7 7" fill="none" stroke="{ACCENT}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
    o.append(rise(a, 2.35, arrow, 8, 0.35))
    return svg("".join(o))


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in (("01-who", who), ("02-what", what), ("03-why", why), ("04-how", how),
                     ("d1-report", report), ("d2-annotated", annotated), ("d3-metrics", metrics)):
        (OUT / f"{name}.svg").write_text(fn(Art(True)))
        (OUT / f"{name}-static.svg").write_text(fn(Art(False)))
    print("wrote", OUT)
