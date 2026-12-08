import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { C, F, usePrefersReducedMotion } from "./tnsShared.jsx";

// A stepped before/after walkthrough. A camera pans and zooms over full-page
// frames; the rest of the frame dims while the zone being discussed stays lit,
// and a callout beside it says what changed. Whenever the reel lands on a new
// page it shows the whole page first, then pushes in. Plays when scrolled into
// view, pauses when scrolled away, and steps manually with reduced motion.

const DIM = "rgba(16, 9, 76, 0.58)"; // navy scrim
const PAD = 28; // breathing room around a zone, in frame px
const MAX_ZOOM = 1.8; // screen px per frame px, at an 880px-wide stage
const MOVE_MS = 1000;
const WIDE_MS = 1300; // hold on the whole page before pushing in
const WIPE_MS = 700; // lime wipe from a before to its after
const CURSOR_MS = 900; // cursor glide to a button before a click
const RING = 6; // highlight ring offset around a zone, in frame px
const CALLOUT_W = 290;
const CALLOUT_H = 150; // typical callout height at 17px text, used for planning

const KIND = {
  before: { label: "Before", ring: "#FFFFFF", chipBg: C.navy, chipFg: "#FFFFFF" },
  after: { label: "After", ring: C.lime100, chipBg: C.lime100, chipFg: C.navy },
};

function unionOf(zones) {
  const x1 = Math.min(...zones.map((z) => z[0]));
  const y1 = Math.min(...zones.map((z) => z[1]));
  const x2 = Math.max(...zones.map((z) => z[0] + z[2]));
  const y2 = Math.max(...zones.map((z) => z[1] + z[3]));
  return [x1, y1, x2 - x1, y2 - y1];
}

// Which side of the highlight the callout can sit on, flush with it and
// inside the stage; null if none.
function calloutSide(R, W, H, prefer) {
  const g = 12, m = 10;
  const fits = {
    below: R.b + g + CALLOUT_H <= H - m,
    right: R.r + g + CALLOUT_W <= W - m,
    above: R.t - g - CALLOUT_H >= m,
    left: R.l - g - CALLOUT_W >= m,
  };
  const order = prefer === "right" ? ["right", "below", "above", "left"] : ["below", "right", "above", "left"];
  return order.find((k) => fits[k]) || null;
}

// Single cards get one steady framing (the whole card, same scale for every
// card), so card steps only move the highlight, never the camera.
let CARD_MAX_H = 0; // tallest card, so every card sits at the same top edge
function cardScale(frames, W, H) {
  const cards = Object.values(frames).filter((f) => f.w < 800);
  if (!cards.length) return 1;
  CARD_MAX_H = Math.max(...cards.map((f) => f.h));
  return 0.9 * Math.min(...cards.map((f) => Math.min(W / f.w, H / f.h)));
}
function cardCamera(frame, W, H, cs) {
  // Center on the tallest card; shorter cards share its top edge.
  const ty = (H - (CARD_MAX_H || frame.h) * cs) / 2;
  // Leave room on the right for callouts when the stage is wide enough.
  const room = W - frame.w * cs >= CALLOUT_W + 60 ? CALLOUT_W + 24 : 0;
  return { s: cs, tx: (W - frame.w * cs - room) / 2, ty };
}

// Establishing shots.
// "top": full pages fill the stage width from the top of the page (a new page).
// "zones": zoom out just enough to show all the given zones (a far swap).
// Small frames (a single card) are shown whole either way.
function wideCamera(frame, W, H, zones, mode = "top", cs) {
  if (frame.w < 800) return { ...cardCamera(frame, W, H, cs || Math.min(W / frame.w, H / frame.h) * 0.92, zones), side: "below" };
  if (mode === "top" || !zones) {
    // Cover the stage: fill the width, or the height if the page is short,
    // so a wide shot never shows background.
    const s = Math.max(W / frame.w, H / frame.h);
    const tx = (W - frame.w * s) / 2;
    if (frame.h * s <= H + 1 || !zones) return { s, tx, ty: 0, side: "below" };
    return { s, tx, ty: 0, side: "below" };
  }
  const [, y, , h] = unionOf(zones);
  const s = Math.min(W / frame.w, H / (h + PAD * 4));
  const span = frame.h * s;
  const ty = span <= H ? (H - span) / 2 : Math.min(0, Math.max(H - span, H / 2 - (y + h / 2) * s));
  return { s, tx: (W - frame.w * s) / 2, ty, side: "below" };
}

// Frame the zones. First choice: the highlight centered, the page filling the
// stage (no background showing), zooming out a little if needed so the
// callout fits beside it. With `inside`, the callout sits inside the
// highlight instead (over a map, say). Last resort: shift the page to open a
// band for the callout, which may show background.
function camera(frame, zones, W, H, opts = {}) {
  if (frame.w < 800 && opts.cs) {
    const c = cardCamera(frame, W, H, opts.cs, zones);
    const colX = c.tx + frame.w * opts.cs + 24;
    // Callouts for a card sit in one column to its right, level with the highlight.
    if (colX + CALLOUT_W <= W - 10) return { ...c, side: "column", colX };
    return { ...c, side: calloutSide(screenRect(zones, c), W, H) || "below" };
  }
  const [x, y, w, h] = unionOf(zones);
  const fit = Math.min(W / frame.w, H / frame.h);
  const cap = (W / 880) * MAX_ZOOM;
  const sMax = Math.max(fit, Math.min(cap, W / (w + PAD * 2), H / (h + PAD * 2)));
  const centered = (s) => {
    const axis = (stage, size, c) => {
      const span = size * s;
      if (span <= stage) return (stage - span) / 2;
      return Math.min(0, Math.max(stage - span, stage / 2 - c * s));
    };
    return { s, tx: axis(W, frame.w, x + w / 2), ty: axis(H, frame.h, y + h / 2) };
  };
  if (opts.inside) return { ...centered(sMax), side: "inside" };
  // Never zoom out past the page's width, which would show background.
  const floor = frame.w >= 800 ? W / frame.w : fit;
  for (let k = 0; k <= 5; k++) { // zoom out at most 25% to make room
    const s = Math.max(floor, sMax * (1 - k * 0.05));
    const c = centered(s);
    const side = calloutSide(screenRect(zones, c), W, H);
    if (side) return { ...c, side };
    if (s === floor) break;
  }
  const RESERVE = { w: CALLOUT_W + 28, h: CALLOUT_H + 24 };
  const scaleIn = (aw, ah) => Math.max(fit, Math.min(cap, aw / (w + PAD * 2), ah / (h + PAD * 2)));
  const below = { s: scaleIn(W, H - RESERVE.h), aw: W, ah: H - RESERVE.h };
  const right = { s: scaleIn(W - RESERVE.w, H), aw: W - RESERVE.w, ah: H };
  const pick = right.s > below.s * 1.05 ? right : below;
  const s = pick.s;
  const axis = (stage, area, size, c) => {
    const span = size * s;
    if (span <= area) return (area - span) / 2;
    return Math.min(Math.max(0, stage - span), Math.max(area - span, area / 2 - c * s));
  };
  return {
    s,
    tx: axis(W, pick.aw, frame.w, x + w / 2),
    ty: axis(H, pick.ah, frame.h, y + h / 2),
    side: pick === right ? "right" : "below",
  };
}

// Show the whole page first at the start of the reel, whenever it moves to a
// different page (results, card, listing), or when a step asks for it.
const pageType = (frame) => frame.replace(/^(before|after)/, "");
function needsWide(beats, n) {
  if (n === 0 || beats[n].wide) return true;
  if (isSwap(beats, n)) return false;
  return pageType(beats[n - 1].frame) !== pageType(beats[n].frame);
}

// A before followed by its after: swap with a wipe. Normally both are the same
// kind of page; a step marked `swap` wipes across different pages too (a
// "cross" swap), landing straight on the after's own framing.
function isSwap(beats, n) {
  if (n === 0) return false;
  const a = beats[n - 1], b = beats[n];
  if (!(a.kind === "before" && b.kind === "after" && a.frame !== b.frame)) return false;
  return b.swap || pageType(a.frame) === pageType(b.frame);
}
const isCross = (beats, n) => isSwap(beats, n) && pageType(beats[n - 1].frame) !== pageType(beats[n].frame);

// Plan every beat's camera up front so moves only happen when they mean
// something:
// - a before and its after in roughly the same place share one framing, so
//   the wipe swaps the page and nothing moves;
// - if the after is somewhere the before's framing can't see ("far"), the
//   camera pulls back to show both, wipes there, then pushes in on the change;
// - a step to another area of the same page holds the camera if the new
//   highlight (plus room for its callout) is already comfortably in view.
function planCameras(beats, frames, W, H) {
  const cs = cardScale(frames, W, H);
  const own = beats.map((b) => camera(frames[b.frame], b.zones, W, H, { inside: b.inside, cs }));
  const cams = own.slice();
  const far = beats.map(() => false);
  for (let n = 1; n < beats.length; n++) {
    if (!isSwap(beats, n) || isCross(beats, n)) continue;
    const a = beats[n - 1], b = beats[n];
    const shared = camera(frames[a.frame], [...a.zones, ...b.zones], W, H, { inside: a.inside && b.inside, cs });
    if (shared.s >= 0.75 * Math.max(own[n - 1].s, own[n].s)) {
      cams[n - 1] = cams[n] = shared;
      continue;
    }
    const R = screenRect(b.zones, cams[n - 1]);
    far[n] = !(R.l >= 0 && R.t >= 0 && R.r <= W && R.b <= H);
  }
  for (let n = 1; n < beats.length; n++) {
    const a = beats[n - 1], b = beats[n];
    if (a.frame !== b.frame || isSwap(beats, n) || b.wide) continue;
    const c = cams[n - 1];
    const R = screenRect(b.zones, c);
    const m = 16;
    const inView = R.l >= m && R.t >= m && R.r <= W - m && R.b <= H - m;
    const side = calloutSide(R, W, H);
    if (c.side === "column") cams[n] = c; // cards: same framing, same callout column
    else if (inView && side && c.s >= 0.55 * own[n].s) cams[n] = { ...c, side };
  }
  return { cams, far };
}

function readTime(text) {
  return Math.min(7000, 2600 + text.length * 38);
}

function useInView(ref, threshold = 0.5) {
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setV(e.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
  return v;
}

function useWidth(ref) {
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = () => setW(el.clientWidth);
    on();
    const ro = new ResizeObserver(on);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

function Layer({ id, frame, visible, cam, zones, kind, dimmed, reduced, z, clip, clipMs, instant }) {
  const ring = KIND[kind].ring;
  const stroke = 2.5 / cam.s;
  const r = 6 / cam.s + 4;
  const holes = zones.map(([x, y, w, h]) => [x - RING, y - RING, w + RING * 2, h + RING * 2]);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: z,
        clipPath: clip,
        transition: clipMs ? `clip-path ${clipMs}ms cubic-bezier(.65,0,.35,1)` : "none",
      }}
    >
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: frame.w,
        height: frame.h,
        transformOrigin: "0 0",
        transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.s})`,
        transition: reduced || instant ? "none" : `transform ${MOVE_MS}ms cubic-bezier(.65,0,.35,1), opacity 450ms ease`,
        opacity: visible ? 1 : 0,
        willChange: "transform, opacity",
      }}
    >
      <img
        src={frame.src}
        alt=""
        width={frame.w}
        height={frame.h}
        draggable={false}
        style={{ display: "block", width: "100%", height: "100%" }}
      />
      <svg
        width={frame.w}
        height={frame.h}
        viewBox={`0 0 ${frame.w} ${frame.h}`}
        style={{
          position: "absolute",
          inset: 0,
          opacity: dimmed ? 1 : 0,
          transition: reduced || instant ? "none" : "opacity 400ms ease",
          pointerEvents: "none",
        }}
      >
        <defs>
          <mask id={`${id}-mask`}>
            <rect x="0" y="0" width={frame.w} height={frame.h} fill="white" />
            {holes.map(([x, y, w, h], i) => (
              <rect key={i} x={x} y={y} width={w} height={h} rx={r} fill="black" />
            ))}
          </mask>
        </defs>
        <rect x="-2000" y="-2000" width={frame.w + 4000} height={frame.h + 4000} fill={DIM} mask={`url(#${id}-mask)`} />
        {holes.map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx={r} fill="none" stroke={ring} strokeWidth={stroke} />
        ))}
      </svg>
    </div>
    </div>
  );
}

// Screen-space box of the highlight rings for a camera.
function screenRect(zones, cam) {
  const [x, y, w, h] = unionOf(zones);
  const X = (v) => v * cam.s + cam.tx, Y = (v) => v * cam.s + cam.ty;
  return { l: X(x - RING), t: Y(y - RING), r: X(x + w + RING), b: Y(y + h + RING) };
}

// Place the callout flush with the highlight: below it lined up with its left
// edge, or beside it lined up with its top. Tries the side the camera left
// room for first, then the others.
function placeCallout(R, cw, ch, W, H, side, colX) {
  const g = 12, m = 10;
  if (side === "column") return { x: colX, y: Math.max(m, Math.min(H - ch - m, R.t)) };
  if (side === "inside") return { x: Math.max(m, R.r - cw - 16), y: Math.max(m, R.b - ch - 16) };
  const fitsX = (x) => x >= m && x + cw <= W - m;
  const fitsY = (y) => y >= m && y + ch <= H - m;
  const clampX = (x) => Math.max(m, Math.min(W - cw - m, x));
  const clampY = (y) => Math.max(m, Math.min(H - ch - m, y));
  const options = {
    below: { x: R.l, y: R.b + g, ok: fitsY(R.b + g) },
    right: { x: R.r + g, y: R.t, ok: fitsX(R.r + g) },
    above: { x: R.l, y: R.t - g - ch, ok: fitsY(R.t - g - ch) },
    left: { x: R.l - g - cw, y: R.t, ok: fitsX(R.l - g - cw) },
  };
  const order = side === "right" ? ["right", "below", "left", "above"] : side === "above" ? ["above", "below", "right", "left"] : ["below", "right", "above", "left"];
  for (const k of order) {
    const o = options[k];
    if (o.ok) {
      // Keep the shared edge exact; only nudge along it if it would leave the stage.
      return k === "below" || k === "above" ? { x: clampX(o.x), y: o.y } : { x: o.x, y: clampY(o.y) };
    }
  }
  return { x: clampX(R.l), y: clampY(R.b + g) };
}

function Callout({ kind, text, rect, side, colX, W, H, show, reduced, isMobile }) {
  const ref = useRef(null);
  const [size, setSize] = useState([CALLOUT_W, CALLOUT_H]);
  const cw = Math.min(CALLOUT_W, W - 20);
  useLayoutEffect(() => {
    if (ref.current) setSize([ref.current.offsetWidth, ref.current.offsetHeight]);
  }, [text, cw]);
  const pos = rect ? placeCallout(rect, size[0], size[1], W, H, side, colX) : { x: 10, y: 10 };
  const before = kind === "before";
  return (
    <div
      ref={ref}
      style={{
        position: "absolute",
        left: pos.x,
        top: pos.y,
        width: cw,
        boxSizing: "border-box",
        padding: "14px 16px",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 7,
        background: "#F8FFB7",
        border: `0.5px solid ${C.navy}`,
        borderRadius: 9,
        boxShadow: "0 6px 18px rgba(16, 9, 76, 0.22)",
        opacity: show ? 1 : 0,
        transform: show || reduced ? "none" : "translateY(6px)",
        transition: reduced ? "none" : "opacity 350ms ease, transform 350ms ease",
        pointerEvents: "none",
        zIndex: 4,
      }}
    >
      <span
        style={{
          padding: "3px 9px 2px",
          borderRadius: 20,
          border: `0.5px solid ${C.navy}`,
          background: before ? C.navy : "#FFFFFF",
          color: before ? "#FFFFFF" : C.navy,
          fontFamily: F.mono,
          fontSize: 13,
          lineHeight: "17px",
          letterSpacing: "0.5px",
          textTransform: "uppercase",
        }}
      >
        {KIND[kind].label}
      </span>
      <span
        style={{
          fontFamily: F.sans,
          fontVariationSettings: "'opsz' 30",
          fontSize: 17,
          lineHeight: "22px",
          letterSpacing: "0.1px",
          color: C.navy,
        }}
      >
        {text}
      </span>
    </div>
  );
}

// A pointer that glides in from below-right to a button and clicks it.
function Cursor({ rect, phase }) {
  const tx = (rect.l + rect.r) / 2, ty = (rect.t + rect.b) / 2;
  const at = phase !== "cursor0";
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          zIndex: 5,
          transform: `translate(${at ? tx : tx + 140}px, ${at ? ty : ty + 110}px) scale(${phase === "click" ? 0.86 : 1})`,
          transition: phase === "cursor0" ? "none" : `transform ${phase === "click" ? 120 : CURSOR_MS}ms cubic-bezier(.45,0,.25,1)`,
          transformOrigin: "0 0",
          pointerEvents: "none",
          filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.35))",
        }}
      >
        <svg width="26" height="30" viewBox="0 0 26 30">
          <path d="M2 2 L2 24 L8 18.5 L12 28 L16 26.3 L12 17 L20 17 Z" fill="#111" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
      <div
        style={{
          position: "absolute",
          left: tx - 22,
          top: ty - 22,
          width: 44,
          height: 44,
          zIndex: 4,
          borderRadius: "50%",
          border: `3px solid ${C.lime100}`,
          opacity: phase === "click" ? 0 : 0.9,
          transform: `scale(${phase === "click" ? 1.6 : 0.2})`,
          transition: phase === "click" ? "transform 420ms ease-out, opacity 420ms ease-out" : "none",
          visibility: phase === "click" ? "visible" : "hidden",
          pointerEvents: "none",
        }}
      />
    </>
  );
}

const btnStyle = (ink, fill) => ({
  appearance: "none",
  border: `1.5px solid ${fill || ink}`,
  background: fill || "transparent",
  color: fill ? C.navy : ink,
  fontWeight: fill ? 500 : 400,
  borderRadius: 999,
  height: 36,
  minWidth: 36,
  padding: "0 12px",
  fontFamily: F.mono,
  fontSize: 13,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
});

// Reel control buttons: lime circle artwork shared with the Process stepper.
const BTN = "/franksrooms/process";
const iconBtn = { all: "unset", width: 44, height: 44, borderRadius: "50%", cursor: "pointer", transition: "opacity 200ms ease" };

// `dark` (default) is for navy sections: navy stage, white frame and controls.
export default function BeforeAfterReel({ reel, frames, isMobile, aspect, dark = true }) {
  // On navy: lime controls with navy text. On light: navy outlines.
  const ink = dark ? C.lime100 : C.navy;
  const btn = btnStyle(ink, dark ? C.lime100 : null);
  const { beats } = reel;
  const reduced = usePrefersReducedMotion();
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const inView = useInView(wrapRef);
  const W = useWidth(stageRef);
  const ratio = aspect ?? (isMobile ? 4 / 3 : 880 / 585);
  const H = W / ratio;

  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  // "wide" shows the whole page, "push" moves in, "lit" dims and captions.
  const [phaseOf, setPhaseOf] = useState({ i: 0, phase: "wide" });
  const [kick, setKick] = useState(0); // >0 once the reel has been started
  // Back and dot jumps land on a step's finished state with no animation.
  const [snapTo, setSnapTo] = useState(-1);
  const [snapping, setSnapping] = useState(false);
  const started = useRef(false);
  const beat = beats[i];
  const atEnd = i === beats.length - 1;
  const planned = useMemo(() => (W ? planCameras(beats, frames, W, H) : null), [beats, frames, W, H]);
  const plan = planned ? planned.cams : null;
  const newPage = needsWide(beats, i);
  const swap = isSwap(beats, i);
  const far = !!(planned && planned.far[i]);
  const cross = isCross(beats, i);
  const clicks = !!beat.click && !newPage && !swap && !reduced;
  // Until this beat's effect runs, derive its opening phase so the previous
  // beat's "lit" state never flashes on the new one.
  const phase = phaseOf.i === i ? phaseOf.phase : reduced || snapTo === i ? "lit" : newPage ? "wide" : swap ? (far ? "pull" : "wipe0") : clicks ? "cursor0" : "push";
  const lit = phase === "lit";
  const wiping = phase === "wipe0" || phase === "wipe";
  const swapping = swap && (wiping || phase === "pull");

  // Start once, the first time the reel is mostly on screen.
  useEffect(() => {
    if (inView && !started.current && !reduced) {
      started.current = true;
      setPlaying(true);
      setKick(1);
    }
    if (!inView) setPlaying(false);
  }, [inView, reduced]);

  // Each beat: on a new page, hold wide first; then push in; then light the
  // zone once the camera settles.
  useEffect(() => {
    const setPhase = (ph) => setPhaseOf({ i, phase: ph });
    if (reduced || snapTo === i) {
      setPhase("lit");
      return;
    }
    const timers = [];
    const push = () => {
      setPhase("push");
      timers.push(setTimeout(() => setPhase("lit"), MOVE_MS * 0.85));
    };
    if (newPage) {
      setPhase("wide");
      if (kick > 0) timers.push(setTimeout(push, WIDE_MS));
    } else if (swap) {
      // Near: wipe at the before's framing, then move to the change if needed.
      // Far: pull back to show both spots, wipe there, then push in.
      const pull = far ? MOVE_MS : 0;
      setPhase(far ? "pull" : "wipe0");
      if (far) timers.push(setTimeout(() => setPhase("wipe0"), pull));
      timers.push(setTimeout(() => setPhase("wipe"), pull + 40)); // let the closed clip paint once
      const samePlace = cross || (plan && plan[i] === plan[i - 1]);
      timers.push(setTimeout(samePlace ? () => setPhase("lit") : push, pull + 40 + WIPE_MS + (samePlace ? 150 : 300)));
    } else if (clicks) {
      // A cursor glides to the button, clicks, then the camera follows.
      setPhase("cursor0");
      timers.push(setTimeout(() => setPhase("cursor"), 40));
      timers.push(setTimeout(() => setPhase("click"), 40 + CURSOR_MS));
      timers.push(setTimeout(push, 40 + CURSOR_MS + 450));
    } else push();
    return () => timers.forEach(clearTimeout);
  }, [i, reduced, kick, newPage, swap, far, cross, clicks, plan, snapTo]);

  // Turn transitions back on once a snapped step has painted.
  useEffect(() => {
    if (!snapping) return;
    const t = setTimeout(() => setSnapping(false), 80);
    return () => clearTimeout(t);
  }, [snapping, i]);

  useEffect(() => {
    if (!playing || !lit) return;
    if (atEnd) {
      const t = setTimeout(() => setPlaying(false), readTime(beat.text));
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setSnapTo(-1);
      setI((n) => n + 1);
    }, readTime(beat.text));
    return () => clearTimeout(t);
  }, [playing, lit, i, atEnd, beat.text]);

  // The active layer is wide or pushed in; the outgoing layer keeps its last
  // camera so it fades out without moving; every other layer waits wide.
  const zoomCam = plan ? plan[i] : null;
  const cams = useMemo(() => {
    if (!W) return {};
    const out = {};
    const cs = cardScale(frames, W, H);
    for (const key of new Set(beats.map((b) => b.frame))) out[key] = wideCamera(frames[key], W, H, null, "top", cs);
    const prev = beats[i - 1];
    const next = beats[i + 1];
    // Wide view used by a far swap: shows the before's spot and the after's.
    const farWide = (n) => wideCamera(frames[beats[n - 1].frame], W, H, [...beats[n - 1].zones, ...beats[n].zones], "zones", cs);
    // The outgoing frame holds still while it fades out.
    if (prev && prev.frame !== beat.frame) out[prev.frame] = plan[i - 1];
    // Once it's hidden, park the next frame where it will open.
    const prevStillFading = prev && next && prev.frame === next.frame && phase !== "lit";
    if (next && next.frame !== beat.frame && !needsWide(beats, i + 1) && !prevStillFading) {
      out[next.frame] = !isSwap(beats, i + 1) || isCross(beats, i + 1) ? plan[i + 1] : planned.far[i + 1] ? farWide(i + 1) : zoomCam;
    }
    if (reduced) out[beat.frame] = zoomCam;
    else if (phase === "wide") out[beat.frame] = wideCamera(frames[beat.frame], W, H, beat.zones, "top", cs);
    else if (swapping && far) out[prev.frame] = out[beat.frame] = farWide(i);
    else if (swapping && cross) out[beat.frame] = zoomCam;
    else if (swapping) out[beat.frame] = plan[i - 1];
    else if (phase === "cursor0" || phase === "cursor" || phase === "click") out[beat.frame] = plan[i - 1];
    else out[beat.frame] = zoomCam;
    return out;
  }, [beats, frames, i, W, H, beat, phase, reduced, zoomCam, swapping, far, cross, plan, planned]);

  const used = [...new Set(beats.map((b) => b.frame))];

  const begin = () => {
    if (!started.current) {
      started.current = true;
      setKick(1);
    }
  };
  const go = (n, snap = false) => {
    begin();
    const to = Math.max(0, Math.min(beats.length - 1, n));
    setSnapTo(snap ? to : -1);
    if (snap) setSnapping(true);
    setI(to);
  };
  const toggle = () => {
    begin();
    if (atEnd && !playing) {
      setSnapTo(-1);
      setI(0);
      setPlaying(true);
    } else setPlaying((p) => !p);
  };

  return (
    <figure
      ref={wrapRef}
      aria-label={reel.label}
      aria-roledescription="walkthrough"
      style={{ margin: 0, width: "100%" }}
    >
      <div
        ref={stageRef}
        aria-hidden="true"
        style={{
          position: "relative",
          width: "100%",
          height: H || undefined,
          aspectRatio: H ? undefined : String(ratio),
          overflow: "hidden",
          borderRadius: 12,
          border: `1.5px solid ${dark ? "#FFFFFF" : C.navy}`,
          background: dark ? C.navy : "#E9E6DE",
        }}
      >
        {W > 0 &&
          used.map((key) => {
            const active = key === beat.frame;
            const outgoing = swapping && beats[i - 1].frame === key;
            const own = active ? beat : outgoing ? beats[i - 1] : beats.find((b) => b.frame === key);
            return (
              <Layer
                key={key}
                id={`${reel.id}-${key}`}
                frame={frames[key]}
                visible={active || outgoing}
                cam={cams[key]}
                zones={own.zones}
                kind={own.kind}
                dimmed={(active && lit) || (outgoing && !far)}
                reduced={reduced}
                z={active ? 2 : outgoing ? 1 : 0}
                clip={active && swap && !reduced ? (phase === "wipe0" || phase === "pull" ? "inset(0 100% 0 0)" : "inset(0 0 0 0)") : "none"}
                clipMs={active && phase === "wipe" ? WIPE_MS : 0}
                instant={snapping || (swap && !swapping && beats[i - 1].frame === key)}
              />
            );
          })}
        {W > 0 && swap && wiping && !reduced && (
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              width: 10,
              marginLeft: -5,
              zIndex: 3,
              background: C.lime100,
              boxShadow: "0 0 18px rgba(228, 242, 98, 0.6)",
              transform: `translateX(${phase === "wipe" ? W + 10 : 0}px)`,
              transition: phase === "wipe" ? `transform ${WIPE_MS}ms cubic-bezier(.65,0,.35,1)` : "none",
            }}
          />
        )}
        {W > 0 && clicks && plan && ["cursor0", "cursor", "click"].includes(phase) && (
          <Cursor rect={screenRect([beat.click], plan[i - 1])} phase={phase} />
        )}
        {W > 0 && zoomCam && (
          <Callout
            key={i}
            kind={beat.kind}
            text={beat.text}
            rect={screenRect(beat.zones, zoomCam)}
            side={zoomCam.side}
            colX={zoomCam.colX}
            W={W}
            H={H}
            show={lit}
            reduced={reduced || snapping}
            isMobile={isMobile}
          />
        )}
      </div>

      <figcaption
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "stretch",
          gap: 12,
          marginTop: 12,
        }}
      >
        <p aria-live="polite" style={srOnly}>
          Step {i + 1} of {beats.length}, {KIND[beat.kind].label}: {beat.text}
        </p>

        <div style={{ display: "flex", alignItems: "center", gap: 8, rowGap: 12, flex: "0 0 auto", flexWrap: "wrap", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 0 }}>
            {beats.map((b, n) => (
              <button
                key={n}
                type="button"
                onClick={() => { setPlaying(false); go(n, true); }}
                aria-label={`Step ${n + 1}: ${KIND[b.kind].label}`}
                aria-current={n === i ? "step" : undefined}
                style={{
                  appearance: "none",
                  border: 0,
                  padding: 8,            // 8px dot + 8px each side = 24px tap target (WCAG 2.5.8)
                  margin: 0,
                  background: "transparent",
                  cursor: "pointer",
                }}
              >
                <span
                  style={{
                    display: "block",
                    width: n === i ? 18 : 8,
                    height: 8,
                    borderRadius: 999,
                    background: n <= i ? ink : "transparent",
                    border: `1.5px solid ${ink}`,
                    transition: reduced ? "none" : "width 250ms ease",
                  }}
                />
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 12, marginLeft: "auto" }}>
            {/* Icon buttons, same artwork as the Process stepper's chevrons. */}
            <button type="button" style={{ ...iconBtn, opacity: i === 0 ? 0.35 : 1, cursor: i === 0 ? "default" : "pointer" }} onClick={() => { setPlaying(false); go(i - 1, true); }} disabled={i === 0} aria-label="Previous step">
              <img src={`${BTN}/arrow-prev.svg`} alt="" width={44} height={44} style={{ display: "block" }} />
            </button>
            <button type="button" style={iconBtn} onClick={toggle} aria-label={playing ? "Pause" : atEnd ? "Replay" : "Play"}>
              <img src={`${BTN}/btn-${playing ? "pause" : atEnd ? "replay" : "play"}.svg`} alt="" width={44} height={44} style={{ display: "block" }} />
            </button>
            <button type="button" style={{ ...iconBtn, opacity: atEnd ? 0.35 : 1, cursor: atEnd ? "default" : "pointer" }} onClick={() => { setPlaying(false); go(i + 1); }} disabled={atEnd} aria-label="Next step">
              {/* the "next" art is the "prev" art mirrored, as in the Process stepper */}
              <img src={`${BTN}/arrow-next.svg`} alt="" width={44} height={44} style={{ display: "block", transform: "scaleX(-1)" }} />
            </button>
          </div>
        </div>
      </figcaption>
    </figure>
  );
}

const srOnly = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
};
