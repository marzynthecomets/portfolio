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
const RING = 6; // highlight ring offset around a zone, in frame px
const CALLOUT_W = 240;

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

// Scale and offset that frame the zones in a W×H stage, leaving a band below
// or to the right of them for the callout (whichever allows more zoom).
const RESERVE = { w: CALLOUT_W + 28, h: 128 + 24 };

// Establishing shot. Full pages fill the stage's width, centered vertically
// on the zone the camera is about to push into; small frames (a single card)
// are shown whole.
function wideCamera(frame, W, H, zones) {
  const contain = Math.min(W / frame.w, H / frame.h);
  const s = frame.w >= 800 ? W / frame.w : contain * 0.92;
  const span = frame.h * s;
  let ty = (H - span) / 2;
  if (span > H && zones) {
    const [, y, , h] = unionOf(zones);
    ty = Math.min(0, Math.max(H - span, H / 2 - (y + h / 2) * s));
  }
  return { s, tx: (W - frame.w * s) / 2, ty, side: "below" };
}

function camera(frame, zones, W, H) {
  const [x, y, w, h] = unionOf(zones);
  const fit = Math.min(W / frame.w, H / frame.h);
  const cap = (W / 880) * MAX_ZOOM;
  const scaleIn = (aw, ah) => Math.max(fit, Math.min(cap, aw / (w + PAD * 2), ah / (h + PAD * 2)));
  const below = { s: scaleIn(W, H - RESERVE.h), aw: W, ah: H - RESERVE.h };
  const right = { s: scaleIn(W - RESERVE.w, H), aw: W - RESERVE.w, ah: H };
  const pick = right.s > below.s * 1.05 ? right : below;
  const s = pick.s;
  const axis = (stage, area, size, c) => {
    const span = size * s;
    if (span <= area) return (area - span) / 2;
    // Keep the frame filling the camera area; the reserved band may show background.
    return Math.min(Math.max(0, stage - span), Math.max(area - span, area / 2 - c * s));
  };
  return {
    s,
    tx: axis(W, pick.aw, frame.w, x + w / 2),
    ty: axis(H, pick.ah, frame.h, y + h / 2),
    side: pick === right ? "right" : "below",
  };
}

// Show the whole page first at the start of the reel and whenever it moves to
// a different page (results, card, listing). Within a page it pans, and a
// before cuts straight to its after.
const pageType = (frame) => frame.replace(/^(before|after)/, "");
function needsWide(beats, n) {
  if (n === 0) return true;
  const a = beats[n - 1], b = beats[n];
  return pageType(a.frame) !== pageType(b.frame);
}

// A before followed by its after on the same kind of page: swap with a wipe
// instead of moving the camera.
function isSwap(beats, n) {
  if (n === 0) return false;
  const a = beats[n - 1], b = beats[n];
  return a.kind === "before" && b.kind === "after" && a.frame !== b.frame && pageType(a.frame) === pageType(b.frame);
}

// Plan every beat's camera up front so moves only happen when they mean
// something:
// - a before and its after that sit in roughly the same place share one
//   framing (covering both), so the wipe swaps the page and nothing moves;
// - a step to another area of the same page holds the camera if the new
//   highlight (plus room for its callout) is already comfortably in view.
function planCameras(beats, frames, W, H) {
  const own = beats.map((b) => camera(frames[b.frame], b.zones, W, H));
  const cams = own.slice();
  for (let n = 1; n < beats.length; n++) {
    if (!isSwap(beats, n)) continue;
    const a = beats[n - 1], b = beats[n];
    const shared = camera(frames[a.frame], [...a.zones, ...b.zones], W, H);
    if (shared.s >= 0.75 * Math.min(own[n - 1].s, own[n].s)) cams[n - 1] = cams[n] = shared;
  }
  for (let n = 1; n < beats.length; n++) {
    const a = beats[n - 1], b = beats[n];
    if (a.frame !== b.frame || isSwap(beats, n)) continue;
    const c = cams[n - 1];
    const R = screenRect(b.zones, c);
    const m = 16;
    const inView = R.l >= m && R.t >= m && R.r <= W - m && R.b <= H - m;
    const roomBelow = R.b + 12 + 110 <= H - m;
    const roomRight = R.r + 12 + CALLOUT_W <= W - m;
    if (inView && (roomBelow || roomRight) && c.s >= 0.55 * own[n].s) {
      cams[n] = { ...c, side: roomBelow ? "below" : "right" };
    }
  }
  return cams;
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
          transition: reduced ? "none" : "opacity 400ms ease",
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
function placeCallout(R, cw, ch, W, H, side) {
  const g = 12, m = 10;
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
  const order = side === "right" ? ["right", "below", "left", "above"] : ["below", "right", "above", "left"];
  for (const k of order) {
    const o = options[k];
    if (o.ok) {
      // Keep the shared edge exact; only nudge along it if it would leave the stage.
      return k === "below" || k === "above" ? { x: clampX(o.x), y: o.y } : { x: o.x, y: clampY(o.y) };
    }
  }
  return { x: clampX(R.l), y: clampY(R.b + g) };
}

function Callout({ kind, text, rect, side, W, H, show, reduced, isMobile }) {
  const ref = useRef(null);
  const [size, setSize] = useState([CALLOUT_W, 110]);
  const cw = Math.min(CALLOUT_W, W - 20);
  useLayoutEffect(() => {
    if (ref.current) setSize([ref.current.offsetWidth, ref.current.offsetHeight]);
  }, [text, cw]);
  const pos = rect ? placeCallout(rect, size[0], size[1], W, H, side) : { x: 10, y: 10 };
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
        padding: "12px 13px",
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
          fontSize: 10,
          lineHeight: "14px",
          letterSpacing: "0.4px",
          textTransform: "uppercase",
        }}
      >
        {KIND[kind].label}
      </span>
      <span
        style={{
          fontFamily: F.sans,
          fontVariationSettings: "'opsz' 30",
          fontSize: 14,
          lineHeight: "18px",
          letterSpacing: "0.2px",
          color: C.navy,
        }}
      >
        {text}
      </span>
    </div>
  );
}

const btnStyle = (ink) => ({
  appearance: "none",
  border: `1.5px solid ${ink}`,
  background: "transparent",
  color: ink,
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

// `dark` (default) is for navy sections: navy stage, white frame and controls.
export default function BeforeAfterReel({ reel, frames, isMobile, aspect, dark = true }) {
  const ink = dark ? "#FFFFFF" : C.navy;
  const btn = btnStyle(ink);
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
  const started = useRef(false);
  const beat = beats[i];
  const atEnd = i === beats.length - 1;
  const plan = useMemo(() => (W ? planCameras(beats, frames, W, H) : null), [beats, frames, W, H]);
  const newPage = needsWide(beats, i);
  const swap = isSwap(beats, i);
  // Until this beat's effect runs, derive its opening phase so the previous
  // beat's "lit" state never flashes on the new one.
  const phase = phaseOf.i === i ? phaseOf.phase : reduced ? "lit" : newPage ? "wide" : swap ? "wipe0" : "push";
  const lit = phase === "lit";
  const wiping = phase === "wipe0" || phase === "wipe";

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
    if (reduced) {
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
      // Wipe to the after at the before's framing, then move to the change.
      setPhase("wipe0");
      timers.push(setTimeout(() => setPhase("wipe"), 40)); // let the closed clip paint once
      const samePlace = plan && plan[i] === plan[i - 1];
      timers.push(setTimeout(samePlace ? () => setPhase("lit") : push, 40 + WIPE_MS + (samePlace ? 150 : 250)));
    } else push();
    return () => timers.forEach(clearTimeout);
  }, [i, reduced, kick, newPage, swap, plan]);

  useEffect(() => {
    if (!playing || !lit) return;
    if (atEnd) {
      const t = setTimeout(() => setPlaying(false), readTime(beat.text));
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setI((n) => n + 1), readTime(beat.text));
    return () => clearTimeout(t);
  }, [playing, lit, i, atEnd, beat.text]);

  // The active layer is wide or pushed in; the outgoing layer keeps its last
  // camera so it fades out without moving; every other layer waits wide.
  const zoomCam = plan ? plan[i] : null;
  const cams = useMemo(() => {
    if (!W) return {};
    const out = {};
    for (const key of new Set(beats.map((b) => b.frame))) {
      const upcoming = beats.slice(i).find((b) => b.frame === key) || beats.find((b) => b.frame === key);
      out[key] = wideCamera(frames[key], W, H, upcoming.zones);
    }
    // The outgoing frame holds still while it fades out. Once it's hidden
    // (by the time this beat is lit), park the next frame where it will open,
    // so the following cut or wipe lands without any camera move.
    const prev = beats[i - 1];
    if (prev && prev.frame !== beat.frame) out[prev.frame] = plan[i - 1];
    const next = beats[i + 1];
    const prevStillFading = prev && next && prev.frame === next.frame && phase !== "lit";
    if (next && next.frame !== beat.frame && !needsWide(beats, i + 1) && !prevStillFading) {
      // A coming wipe starts on this beat's framing; a plain cut on its own.
      out[next.frame] = isSwap(beats, i + 1) ? zoomCam : plan[i + 1];
    }
    // A wipe opens on the before's exact framing; the camera moves after.
    const beforeCam = swap ? plan[i - 1] : null;
    out[beat.frame] = reduced ? zoomCam : phase === "wide" ? out[beat.frame] : wiping ? beforeCam : zoomCam;
    return out;
  }, [beats, frames, i, W, H, beat, phase, reduced, zoomCam, swap, wiping, plan]);

  const used = [...new Set(beats.map((b) => b.frame))];

  const begin = () => {
    if (!started.current) {
      started.current = true;
      setKick(1);
    }
  };
  const go = (n) => {
    begin();
    setI(Math.max(0, Math.min(beats.length - 1, n)));
  };
  const toggle = () => {
    begin();
    if (atEnd && !playing) {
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
          border: `1.5px solid ${ink}`,
          background: dark ? C.navy : "#E9E6DE",
        }}
      >
        {W > 0 &&
          used.map((key) => {
            const active = key === beat.frame;
            const outgoing = swap && wiping && beats[i - 1].frame === key;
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
                dimmed={(active && lit) || outgoing}
                reduced={reduced}
                z={active ? 2 : outgoing ? 1 : 0}
                clip={active && swap && !reduced ? (phase === "wipe0" ? "inset(0 100% 0 0)" : "inset(0 0 0 0)") : "none"}
                clipMs={active && phase === "wipe" ? WIPE_MS : 0}
                instant={swap && !wiping && beats[i - 1].frame === key}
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
        {W > 0 && zoomCam && (
          <Callout
            key={i}
            kind={beat.kind}
            text={beat.text}
            rect={screenRect(beat.zones, zoomCam)}
            side={zoomCam.side}
            W={W}
            H={H}
            show={lit}
            reduced={reduced}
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

        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: "0 0 auto", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 5 }}>
            {beats.map((b, n) => (
              <button
                key={n}
                type="button"
                onClick={() => { setPlaying(false); go(n); }}
                aria-label={`Step ${n + 1}: ${KIND[b.kind].label}`}
                aria-current={n === i ? "step" : undefined}
                style={{
                  appearance: "none",
                  border: 0,
                  padding: 6,
                  margin: -3,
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
          <div style={{ display: "flex", gap: 6 }}>
            <button type="button" style={{ ...btn, opacity: i === 0 ? 0.35 : 1 }} onClick={() => { setPlaying(false); go(i - 1); }} disabled={i === 0} aria-label="Previous step" >
              ←
            </button>
            <button type="button" style={{ ...btn, minWidth: 84 }} onClick={toggle}>
              {playing ? "Pause" : atEnd ? "Replay" : "Play"}
            </button>
            <button type="button" style={{ ...btn, opacity: atEnd ? 0.35 : 1 }} onClick={() => { setPlaying(false); go(i + 1); }} disabled={atEnd} aria-label="Next step">
              →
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
