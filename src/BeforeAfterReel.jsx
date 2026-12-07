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

// Scale and offset that frame the zones in a W×H stage.
function camera(frame, zones, W, H) {
  const [x, y, w, h] = unionOf(zones);
  const fit = Math.min(W / frame.w, H / frame.h);
  let s = Math.min(W / (w + PAD * 2), H / (h + PAD * 2));
  s = Math.min(s, (W / 880) * MAX_ZOOM);
  s = Math.max(s, fit);
  const axis = (stage, size, c) => {
    const span = size * s;
    if (span <= stage) return (stage - span) / 2;
    return Math.min(0, Math.max(stage - span, stage / 2 - c * s));
  };
  return { s, tx: axis(W, frame.w, x + w / 2), ty: axis(H, frame.h, y + h / 2) };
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
  const kind = KIND[beat.kind];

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
      </div>

      <figcaption
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "stretch",
          gap: 12,
          marginTop: 14,
        }}
      >
        <p
          aria-live="polite"
          style={{
            margin: 0,
            flex: "1 1 auto",
            minHeight: isMobile ? 72 : 50,
            fontFamily: F.sans,
            fontSize: isMobile ? 16 : 17,
            lineHeight: 1.4,
            color: C.navy,
            textAlign: "left",
          }}
        >
          <span
            style={{
              display: "inline-block",
              marginRight: 10,
              padding: "2px 9px",
              borderRadius: 999,
              background: kind.chipBg,
              color: kind.chipFg,
              border: `1.5px solid ${C.navy}`,
              fontFamily: F.mono,
              fontSize: 12,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              verticalAlign: "2px",
            }}
          >
            {kind.label}
          </span>
          <span className="sr-only" style={srOnly}>
            Step {i + 1} of {beats.length}.{" "}
          </span>
          {beat.text}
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
