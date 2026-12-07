import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { C, F, usePrefersReducedMotion } from "./tnsShared.jsx";

// A stepped before/after walkthrough. A camera pans and zooms over full-page
// frames; the rest of the frame dims while the zone being discussed stays lit,
// and a caption under the stage says what changed. Plays when scrolled into
// view, pauses when scrolled away, and steps manually with reduced motion.

const DIM = "rgba(16, 9, 76, 0.58)"; // navy scrim
const PAD = 28; // breathing room around a zone, in frame px
const MAX_ZOOM = 1.8; // screen px per frame px, at an 880px-wide stage
const MOVE_MS = 1000;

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
const RESERVE = { w: 214 + 28, h: 100 + 28 };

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
  return { s, tx: axis(W, pick.aw, frame.w, x + w / 2), ty: axis(H, pick.ah, frame.h, y + h / 2) };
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

function Layer({ id, frame, active, cam, zones, kind, lit, reduced }) {
  const ring = KIND[kind].ring;
  const stroke = 2.5 / cam.s;
  const r = 6 / cam.s + 4;
  const holes = zones.map(([x, y, w, h]) => [x - 6, y - 6, w + 12, h + 12]);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: frame.w,
        height: frame.h,
        transformOrigin: "0 0",
        transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.s})`,
        transition: reduced ? "none" : `transform ${MOVE_MS}ms cubic-bezier(.65,0,.35,1), opacity 450ms ease`,
        opacity: active ? 1 : 0,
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
          opacity: active && lit ? 1 : 0,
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
  );
}

// Screen-space box of the lit zones for a camera.
function screenRect(zones, cam) {
  const [x, y, w, h] = unionOf(zones);
  return { l: x * cam.s + cam.tx, t: y * cam.s + cam.ty, r: (x + w) * cam.s + cam.tx, b: (y + h) * cam.s + cam.ty };
}

// Put the callout beside the highlight: below, above, right, then left; if
// none fits, tuck it into the corner farthest from the highlight.
function placeCallout(R, cw, ch, W, H) {
  const g = 14, m = 10;
  const clampX = (x) => Math.max(m, Math.min(W - cw - m, x));
  const clampY = (y) => Math.max(m, Math.min(H - ch - m, y));
  if (R.b + g + ch <= H - m) return { x: clampX(R.l), y: R.b + g };
  if (R.t - g - ch >= m) return { x: clampX(R.l), y: R.t - g - ch };
  if (R.r + g + cw <= W - m) return { x: R.r + g, y: clampY(R.t) };
  if (R.l - g - cw >= m) return { x: R.l - g - cw, y: clampY(R.t) };
  const cx = (R.l + R.r) / 2, cy = (R.t + R.b) / 2;
  return { x: cx > W / 2 ? m : W - cw - m, y: cy > H / 2 ? m : H - ch - m };
}

function Callout({ kind, text, rect, W, H, show, reduced, isMobile }) {
  const ref = useRef(null);
  const [size, setSize] = useState([214, 94]);
  const cw = isMobile ? Math.min(240, W - 20) : 214;
  useLayoutEffect(() => {
    if (ref.current) setSize([ref.current.offsetWidth, ref.current.offsetHeight]);
  }, [text, cw]);
  const pos = rect ? placeCallout(rect, size[0], size[1], W, H) : { x: 10, y: 10 };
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
        zIndex: 2,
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
          fontSize: isMobile ? 14 : 12,
          lineHeight: isMobile ? "17px" : "14px",
          letterSpacing: "0.4px",
          color: C.navy,
        }}
      >
        {text}
      </span>
    </div>
  );
}

const btn = {
  appearance: "none",
  border: `1.5px solid ${C.navy}`,
  background: "transparent",
  color: C.navy,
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
};

export default function BeforeAfterReel({ reel, frames, isMobile, aspect }) {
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
  const [lit, setLit] = useState(false);
  const started = useRef(false);
  const beat = beats[i];
  const atEnd = i === beats.length - 1;

  // Start once, the first time the reel is mostly on screen.
  useEffect(() => {
    if (inView && !started.current && !reduced) {
      started.current = true;
      setPlaying(true);
    }
    if (!inView) setPlaying(false);
  }, [inView, reduced]);

  // Each beat: move the camera, then light the zone once it settles.
  useEffect(() => {
    setLit(false);
    const t = setTimeout(() => setLit(true), reduced ? 0 : MOVE_MS * 0.8);
    return () => clearTimeout(t);
  }, [i, reduced]);

  useEffect(() => {
    if (!playing || !lit) return;
    if (atEnd) {
      const t = setTimeout(() => setPlaying(false), readTime(beat.text));
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setI((n) => n + 1), readTime(beat.text));
    return () => clearTimeout(t);
  }, [playing, lit, i, atEnd, beat.text]);

  // Each frame layer holds the camera of the latest beat that used it, so a
  // cut to another frame crossfades without the outgoing frame jumping.
  const cams = useMemo(() => {
    if (!W) return {};
    const out = {};
    beats.forEach((b, n) => {
      if (n <= i || !(b.frame in out)) out[b.frame] = camera(frames[b.frame], b.zones, W, H);
    });
    out[beat.frame] = camera(frames[beat.frame], beat.zones, W, H);
    return out;
  }, [beats, frames, i, W, H, beat]);

  const used = [...new Set(beats.map((b) => b.frame))];

  const go = (n) => {
    setI(Math.max(0, Math.min(beats.length - 1, n)));
  };
  const toggle = () => {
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
          border: `1.5px solid ${C.navy}`,
          background: "#E9E6DE",
        }}
      >
        {W > 0 &&
          used.map((key) => (
            <Layer
              key={key}
              id={`${reel.id}-${key}`}
              frame={frames[key]}
              active={key === beat.frame}
              cam={cams[key]}
              zones={key === beat.frame ? beat.zones : beats.find((b) => b.frame === key).zones}
              kind={key === beat.frame ? beat.kind : "before"}
              lit={lit}
              reduced={reduced}
            />
          ))}
        {W > 0 && cams[beat.frame] && (
          <Callout
            key={i}
            kind={beat.kind}
            text={beat.text}
            rect={screenRect(beat.zones, cams[beat.frame])}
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
                    background: n <= i ? C.navy : "transparent",
                    border: `1.5px solid ${C.navy}`,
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
