// The three toys that sit beside the opening sentences:
//   <Spirograph />  drag across the letter to draw a spirograph curve
//   <Piano />       a short keyboard that plays real notes
//   <Papers />      a pile of homework that scatters away from your pointer
// Each one works with a mouse, a finger, or a keyboard, and goes still for
// visitors who ask for reduced motion.

import { useEffect, useRef, useState } from "react";
import { INK, MUTED, FONT } from "./look.js";
import { useReducedMotion, useInView } from "./hooks.js";

// ===========================================================================
// SPIROGRAPH
// ===========================================================================

// Gear setups, in "300px canvas" units (scaled up to the real canvas size).
// R = big ring, r = small wheel, d = pen hole distance.
// `loops` = how many times the pen goes around before the curve closes
// (r ÷ greatest common divisor of R and r). Drawing stops there, so every
// pattern finishes as a complete flower instead of trailing off.
// The pen hole (d) is always inside the gear (d < r), like a real spirograph.
const GEARS = [
  { R: 105, r: 48, d: 34, loops: 16 }, // 35 petals
  { R: 96, r: 33, d: 26, loops: 11 }, // 32 petals
  { R: 96, r: 52, d: 30, loops: 13 }, // 24 petals
  { R: 105, r: 40, d: 32, loops: 8 }, // 21 petals
];
// Dense flowers take many turns, so speed scales with length: any gear finishes
// in about the same amount of hovering (or ~11 seconds when it draws itself).
const curveEnd = (g) => 2 * Math.PI * g.loops;
const HOVER_PX_TO_FINISH = 2200; // Pixels of pointer travel to draw a whole flower
const AUTO_FRAMES_TO_FINISH = 660; // ~11s at 60fps, slow enough to watch the gear roll
// Colored pencil shades, picked to feel like a kid's pencil box.
const PENCILS = ["#E8505B", "#3B82C4", "#2E9E5B", "#BF7A14", "#8B6CFF"]; // Each ≥3:1 on white, so the gear buttons pass WCAG non-text contrast

export function Spirograph() {
  const canvasRef = useRef(null); // The drawing surface
  const rigRef = useRef(null); // Overlay: the ring and the gear rolling inside it
  // Pen state lives in a ref, not React state, so drawing never triggers re-renders.
  const state = useRef({ t: 0, last: null, gear: 0, pencil: 0, auto: null, finish: null });
  const [gearIndex, setGearIndex] = useState(0); // Which gear the button label shows
  const [done, setDone] = useState(false); // True once the current flower is complete
  const SIZE = 400; // CSS pixels: a third bigger than the first version (300)
  const SCALE = SIZE / 300; // Gear numbers above are written for 300px

  // Point on the curve at angle t (the hypotrochoid formula), scaled to the canvas.
  const point = (t, g) => {
    const k = g.R - g.r;
    return [
      SIZE / 2 + SCALE * (k * Math.cos(t) + g.d * Math.cos((k / g.r) * t)),
      SIZE / 2 + SCALE * (k * Math.sin(t) - g.d * Math.sin((k / g.r) * t)),
    ];
  };

  // Draw from the current t forward by `amount` radians, stopping at the end of the curve.
  const advance = (amount) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const s = state.current;
    const g = GEARS[s.gear];
    const end = 2 * Math.PI * g.loops; // Where this curve closes
    if (s.t >= end) return; // Already finished
    ctx.strokeStyle = PENCILS[s.pencil];
    ctx.lineWidth = 1.1; // Thin, so dense flowers stay lacy instead of solid
    ctx.globalAlpha = 0.75; // Slightly see-through, like pencil on paper
    ctx.lineCap = "round";
    ctx.beginPath();
    let [x, y] = point(s.t, g);
    ctx.moveTo(x, y);
    const step = 0.025; // Small steps keep the curve smooth
    const target = Math.min(end, s.t + amount);
    while (s.t < target) {
      s.t = Math.min(target, s.t + step);
      [x, y] = point(s.t, g);
      // A tiny wobble makes it look hand-drawn instead of plotted.
      ctx.lineTo(x + (Math.random() - 0.5) * 0.7, y + (Math.random() - 0.5) * 0.7);
    }
    ctx.stroke();
    drawRig();
    if (s.t >= end) setDone(true); // Flower complete: the rig fades away to show it
  };

  // Blank ruled letter paper, sharp on retina screens.
  const resetPaper = () => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = SIZE * dpr;
    c.height = SIZE * dpr;
    const ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // Draw in CSS pixels from here on
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#FFFDF6"; // Warm notebook paper
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.strokeStyle = "#D6E4F5"; // Pale blue ruled lines
    ctx.lineWidth = 1;
    for (let y = 52; y < SIZE; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(SIZE, y); ctx.stroke(); }
    ctx.strokeStyle = "#F3B6BE"; // The pink margin line
    ctx.beginPath(); ctx.moveTo(44, 0); ctx.lineTo(44, SIZE); ctx.stroke();
    state.current.t = 0;
    setDone(false);
    drawRig();
  };

  // The plastic ring and the toothed gear, drawn on the overlay at the pen's current spot.
  // The gear's center circles the ring while the gear spins the other way; the pen sits in one of its holes.
  const drawRig = () => {
    const c = rigRef.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    if (c.width !== SIZE * dpr) { c.width = SIZE * dpr; c.height = SIZE * dpr; }
    const ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, SIZE, SIZE);
    const s = state.current;
    const g = GEARS[s.gear];
    const color = PENCILS[s.pencil];
    const C = SIZE / 2;
    const R = g.R * SCALE, r = g.r * SCALE, d = g.d * SCALE, k = (g.R - g.r) * SCALE;
    // Ring: a translucent band with teeth on its inside edge.
    ctx.lineWidth = 10;
    ctx.strokeStyle = "rgba(16,9,76,.07)";
    ctx.beginPath(); ctx.arc(C, C, R + 6, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(16,9,76,.22)";
    ctx.beginPath();
    for (let i = 0; i < g.R; i++) {
      const a = (i / g.R) * Math.PI * 2;
      ctx.moveTo(C + R * Math.cos(a), C + R * Math.sin(a));
      ctx.lineTo(C + (R + 3) * Math.cos(a), C + (R + 3) * Math.sin(a));
    }
    ctx.stroke();
    // Gear: rolls inside the ring.
    const cx = C + k * Math.cos(s.t), cy = C + k * Math.sin(s.t);
    const spin = -((g.R - g.r) / g.r) * s.t; // Rolling without slipping
    ctx.beginPath();
    for (let i = 0; i <= g.r * 2; i++) {
      const a = spin + (i / (g.r * 2)) * Math.PI * 2;
      const rr = i % 2 ? r - 2.5 : r; // Alternate tooth tip / gap
      ctx.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a));
    }
    ctx.closePath();
    ctx.fillStyle = color + "2E"; // Tinted see-through plastic
    ctx.fill();
    ctx.strokeStyle = color + "99";
    ctx.lineWidth = 1;
    ctx.stroke();
    // A row of pen holes, like the real thing, with the pen in the outermost one used.
    ctx.fillStyle = "#FFFDF6";
    for (let j = 1; j <= 4; j++) {
      const hd = (d * j) / 4;
      if (hd > r - 5) continue;
      ctx.beginPath(); ctx.arc(cx + hd * Math.cos(spin), cy - hd * Math.sin(-spin), 2.2, 0, Math.PI * 2); ctx.fill();
    }
    const [px, py] = point(s.t, g);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
  };

  useEffect(() => {
    resetPaper(); // Paint the paper on first load
    return () => { cancelAnimationFrame(state.current.auto); clearTimeout(state.current.finish); }; // Stop any auto-draw when leaving
  }, []);

  // MOUSE: just hovering draws. Every pixel the pointer travels turns the gear a little.
  // TOUCH: a finger can't hover, so a tap plays the rest of the flower by itself
  // (and the page can still scroll past the letter).
  // Once a flower is started, it always gets finished: if the pointer rests for
  // a moment or leaves the letter partway through, the pen finishes on its own.
  const finishSoon = (delay = 500) => {
    const s = state.current;
    clearTimeout(s.finish);
    s.finish = setTimeout(() => {
      if (s.t > 0 && s.t < 2 * Math.PI * GEARS[s.gear].loops) autoDraw();
    }, delay);
  };
  const onMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const s = state.current;
    cancelAnimationFrame(s.auto); // Hovering again takes the pen back
    if (s.last) advance(Math.hypot(e.clientX - s.last[0], e.clientY - s.last[1]) * (curveEnd(GEARS[s.gear]) / HOVER_PX_TO_FINISH));
    s.last = [e.clientX, e.clientY];
    finishSoon();
  };
  const onLeave = () => { state.current.last = null; finishSoon(150); };
  const autoDraw = () => {
    const s = state.current;
    cancelAnimationFrame(s.auto);
    const tick = () => {
      advance(curveEnd(GEARS[s.gear]) / AUTO_FRAMES_TO_FINISH);
      const g = GEARS[s.gear];
      if (s.t < 2 * Math.PI * g.loops) s.auto = requestAnimationFrame(tick);
    };
    s.auto = requestAnimationFrame(tick);
  };
  const onDown = (e) => { if (e.pointerType !== "mouse") autoDraw(); };

  // Pick a gear (each has its own pencil color) and start a fresh sheet.
  const pickGear = (i) => {
    const s = state.current;
    cancelAnimationFrame(s.auto);
    clearTimeout(s.finish);
    s.gear = i;
    s.pencil = i % PENCILS.length;
    setGearIndex(i);
    resetPaper();
  };

  return (
    <figure style={{ margin: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      {/* Paper and rig tilt together, like a letter lying a little crooked on the desk */}
      <div style={{ position: "relative", width: SIZE, maxWidth: "100%", aspectRatio: "1 / 1", transform: "rotate(-2deg)" }}>
        <canvas
          ref={canvasRef}
          width={SIZE}
          height={SIZE}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          onPointerDown={onDown}
          // Keyboard: focus the letter and press space, Enter or an arrow to draw.
          tabIndex={0}
          onKeyDown={(e) => {
            if ([" ", "ArrowRight", "ArrowDown", "Enter"].includes(e.key)) { e.preventDefault(); cancelAnimationFrame(state.current.auto); advance(curveEnd(GEARS[state.current.gear]) / 120); finishSoon(); }
          }}
          role="img"
          aria-label="Lined letter paper with a spirograph ring. Pick a gear, then hover over the paper, tap it, or press space to draw."
          style={{
            width: SIZE,
            height: SIZE,
            maxWidth: "100%",
            aspectRatio: "1 / 1", // Stays square when squeezed on small phones
            borderRadius: 4,
            boxShadow: "0 1px 2px rgba(16,9,76,.12), 0 12px 32px rgba(16,9,76,.10)",
            cursor: "crosshair",
            touchAction: "pan-y", // Fingers can still scroll the page past it
          }}
        />
        <canvas
          ref={rigRef}
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: done ? 0 : 1, transition: "opacity 600ms ease" }}
        />
      </div>
      <figcaption style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center", fontFamily: FONT.mono, fontSize: 13, color: MUTED }}>
        <div role="radiogroup" aria-label="Gears" style={{ display: "flex", gap: 14, alignItems: "flex-end" }}>
          {GEARS.map((g, i) => {
            const on = gearIndex === i;
            const c = PENCILS[i % PENCILS.length];
            const rad = 10 + g.r * 0.3; // Bigger gear, bigger button
            const teeth = Math.round(g.r / 2.5);
            let path = "";
            for (let j = 0; j <= teeth * 2; j++) {
              const a = (j / (teeth * 2)) * Math.PI * 2;
              const rr = j % 2 ? rad - 3 : rad;
              path += `${j ? "L" : "M"}${(rad + 2 + rr * Math.cos(a)).toFixed(1)} ${(rad + 2 + rr * Math.sin(a)).toFixed(1)}`;
            }
            return (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={`${g.r}-tooth gear`}
                onClick={() => pickGear(i)}
                style={{ border: "none", background: "none", padding: 2, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, color: on ? INK : MUTED, font: "inherit", fontSize: 11, fontWeight: on ? 700 : 400 }}
              >
                <svg width={(rad + 2) * 2} height={(rad + 2) * 2} aria-hidden="true" style={{ transition: "transform 200ms", transform: on ? "rotate(20deg) scale(1.08)" : "none" }}>
                  {/* Selected: solid fill plus a navy outline, so it doesn't rely on color alone */}
                  <path d={path + "Z"} fill={on ? c : c + "33"} stroke={on ? INK : c} strokeWidth={on ? 2.2 : 1.2} strokeLinejoin="round" />
                  <circle cx={rad + 2} cy={rad + 2} r={rad * 0.22} fill="#FFFDF6" />
                  <circle cx={rad + 2 + rad * 0.55} cy={rad + 2} r="2" fill="#FFFDF6" />
                </svg>
                <span style={{ borderBottom: `2px solid ${on ? INK : "transparent"}`, paddingBottom: 1 }}>{g.r}</span>
              </button>
            );
          })}
        </div>
        <span>Pick a gear, then hover to draw</span>
      </figcaption>
    </figure>
  );
}

// ===========================================================================
// PIANO
// ===========================================================================

// One octave from middle C. `black` keys sit between the white ones.
const WHITE = [
  { note: "C4", f: 261.63, key: "a" },
  { note: "D4", f: 293.66, key: "s" },
  { note: "E4", f: 329.63, key: "d" },
  { note: "F4", f: 349.23, key: "f" },
  { note: "G4", f: 392.0, key: "g" },
  { note: "A4", f: 440.0, key: "h" },
  { note: "B4", f: 493.88, key: "j" },
  { note: "C5", f: 523.25, key: "k" },
];
// `after` = which white key each black key sits after (0-based).
const BLACK = [
  { note: "C#4", f: 277.18, after: 0, key: "w" },
  { note: "D#4", f: 311.13, after: 1, key: "e" },
  { note: "F#4", f: 369.99, after: 3, key: "t" },
  { note: "G#4", f: 415.3, after: 4, key: "y" },
  { note: "A#4", f: 466.16, after: 5, key: "u" },
];

// The long desktop keyboard: three octaves, C3 to C6. The computer keys still play
// the middle octave (A–K, W/E/T/Y/U) and carry on up: L ; ' and O P ] for the next notes.
const LONG = (() => {
  const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const letters = { C4: "a", D4: "s", E4: "d", F4: "f", G4: "g", A4: "h", B4: "j", C5: "k", D5: "l", E5: ";", F5: "'",
    "C#4": "w", "D#4": "e", "F#4": "t", "G#4": "y", "A#4": "u", "C#5": "o", "D#5": "p", "F#5": "]" };
  const white = [], black = [];
  for (let midi = 48; midi <= 84; midi++) { // C3 … C6
    const name = names[midi % 12] + (Math.floor(midi / 12) - 1);
    const k = { note: name, f: 440 * 2 ** ((midi - 69) / 12), key: letters[name] };
    if (name.includes("#")) black.push({ ...k, after: white.length - 1 });
    else white.push(k);
  }
  return { white, black };
})();

let audioCtx = null; // One shared audio engine, made on the first key press (browsers require a click first)

// Play one soft, piano-ish note: two quiet oscillators with a quick fade.
function playNote(freq) {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const now = audioCtx.currentTime;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.01); // Fast attack, like a hammer
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4); // Long, gentle fade
  gain.connect(audioCtx.destination);
  [1, 2].forEach((mult, i) => {
    const osc = audioCtx.createOscillator();
    osc.type = i === 0 ? "triangle" : "sine"; // Body + a soft overtone
    osc.frequency.value = freq * mult;
    const g = audioCtx.createGain();
    g.gain.value = i === 0 ? 1 : 0.25;
    osc.connect(g).connect(gain);
    osc.start(now);
    osc.stop(now + 1.5);
  });
}

export function Piano({ big = false }) {
  const [down, setDown] = useState(null); // Which key is pressed, for the pressed look
  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
  // Big on a wide screen: the long three-octave keyboard. Otherwise the short 8-key one.
  const long = big && vw >= 900;
  const WHITE_KEYS = long ? LONG.white : WHITE;
  const BLACK_KEYS = long ? LONG.black : BLACK;
  // White key width: fits the keyboard to the screen (44px normally, up to 80px for the big short one).
  const W = long
    ? Math.min(54, Math.floor((Math.min(vw - 128, 1136) - 28) / WHITE_KEYS.length))
    : big ? Math.min(80, Math.floor((vw - 40 - 28) / 8)) : vw < 440 ? 38 : 44;
  const S = W / 44; // Padding, corners and labels scale with the key width
  const KEY_H = long ? 240 : 150 * S; // The long keyboard keeps tall keys even though they're narrower
  const BLACK_W = long ? Math.round(W * 0.6) : 28 * S;
  const BLACK_H = long ? 148 : 92 * S;
  const press = (k) => {
    playNote(k.f);
    setDown(k.note);
    setTimeout(() => setDown((d) => (d === k.note ? null : d)), 180);
  };

  // Computer-keyboard play while the piano has focus: A–K for white, W/E/T/Y/U for black.
  const onKeyDown = (e) => {
    const k = [...WHITE_KEYS, ...BLACK_KEYS].find((x) => x.key && x.key === e.key.toLowerCase());
    if (k && !e.repeat) { e.preventDefault(); press(k); }
  };

  return (
    <figure style={{ margin: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div
        role="group"
        aria-label={long ? "Piano, three octaves. Click the keys, or use the letter keys A through apostrophe for the middle notes." : "Piano. Click the keys, or use letters A through K."}
        onKeyDown={onKeyDown}
        style={{
          position: "relative",
          display: "flex",
          padding: `${28 * S}px ${14 * S}px ${14 * S}px`,
          background: "#1B1530", // Dark lacquered case
          borderRadius: 10 * S,
          boxShadow: "0 12px 32px rgba(16,9,76,.18)",
          maxWidth: "100%",
          overflowX: "auto",
        }}
      >
        {WHITE_KEYS.map((k) => (
          <button
            key={k.note}
            type="button"
            aria-label={k.note}
            onPointerDown={() => press(k)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(k); } }}
            style={{
              width: W,
              height: KEY_H,
              border: "1px solid #C9C4D6",
              borderRadius: "0 0 6px 6px",
              background: down === k.note ? "#ECE8F6" : "#FFFFFF",
              transform: down === k.note ? "translateY(2px)" : "none", // Key dips when pressed
              transition: "transform 80ms, background 80ms",
              cursor: "pointer",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              paddingBottom: 8 * S,
              fontFamily: FONT.mono,
              fontSize: Math.round(11 * Math.min(S, 1.4)),
              color: MUTED,
            }}
          >
            {k.key ? k.key.toUpperCase() : ""}
          </button>
        ))}
        {BLACK_KEYS.map((k) => (
          <button
            key={k.note}
            type="button"
            aria-label={k.note}
            onPointerDown={() => press(k)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(k); } }}
            style={{
              position: "absolute",
              top: 28 * S,
              left: 14 * S + (k.after + 1) * W - BLACK_W / 2, // Straddles the line between two white keys
              width: BLACK_W,
              height: BLACK_H,
              border: "none",
              borderRadius: "0 0 4px 4px",
              background: down === k.note ? "#4A3F6B" : "#15101F",
              cursor: "pointer",
              zIndex: 1,
            }}
          />
        ))}
      </div>
      <figcaption style={{ fontFamily: FONT.mono, fontSize: 13, color: MUTED }}>Play me (sound on)</figcaption>
    </figure>
  );
}

// ===========================================================================
// PAPERS (with a paper airplane)
// ===========================================================================

// Fourteen blank ruled sheets. (Strings only serve as React keys; nothing is written on them.)
const SHEETS = Array.from({ length: 14 }, (_, i) => `sheet-${i}`);
const BOX_W = 440; // Size of the area the pile lives in
const BOX_H = 380;
const SHEET_W = 140; // Each sheet
const SHEET_H = 92;
const PLANE = 0; // Which sheet folds itself into the airplane

export function Papers({ big = false }) {
  // `big` (stacked beat): a wider box to fly through and larger sheets. Sized once, to fit the screen.
  const dims = useRef(null);
  if (!dims.current) {
    const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
    const roomy = big && vw >= 700; // Phones keep the regular size so the pile fits
    const k = roomy ? 1.35 : 1;
    dims.current = roomy
      ? { BOX_W: Math.min(880, vw - 40), BOX_H: 360, SHEET_W: Math.round(SHEET_W * k), SHEET_H: Math.round(SHEET_H * k), k }
      : { BOX_W, BOX_H, SHEET_W, SHEET_H, k };
  }
  const { BOX_W: BW, BOX_H: BH, SHEET_W: SW, SHEET_H: SH, k } = dims.current;
  const boxRef = useRef(null); // The area the papers live in
  const sheetRefs = useRef([]); // Each sheet's DOM node, moved directly for speed
  const planeRef = useRef(null); // The airplane's DOM node
  const reduced = useReducedMotion();
  const [watchRef, visible] = useInView({ once: false, threshold: 0.1 }); // Only animate while on screen

  // Each sheet's position (x, y), velocity (vx, vy), home spot and tilt.
  const sim = useRef(null);
  if (!sim.current) {
    sim.current = SHEETS.map((_, i) => {
      // Start in a loose pile near the middle of the box.
      const hx = BW / 2 + (Math.cos(i * 2.4) * 60 + (i % 3) * 10) * k;
      const hy = BH / 2 + (Math.sin(i * 1.7) * 45 + (i % 4) * 8) * k;
      return { x: hx, y: hy, vx: 0, vy: 0, hx, hy, rot: (i * 37) % 30 - 15 };
    });
  }
  // The airplane: where it is, which way it points, and whether it's flying.
  // fold goes 0 → 1 as the sheet turns into a plane (and back when it lands).
  const plane = useRef({ x: 0, y: 0, angle: 0, flying: false, fold: 0 });
  const pointer = useRef(null); // Where the pointer is inside the box, or null

  useEffect(() => {
    if (reduced || !visible) return undefined; // Still pile when motion is off or off-screen
    let raf;
    const tick = () => {
      const pl = plane.current;
      const home = sim.current[PLANE];

      // ---- Move the airplane ----
      pl.flying = !!pointer.current; // It flies while the pointer is in the box
      const target = pl.flying ? pointer.current : [home.x, home.y]; // Chase the pointer, or glide home
      const px = pl.x;
      const py = pl.y;
      pl.x += (target[0] - pl.x) * 0.12; // Ease toward the target (a slight lag feels like gliding)
      pl.y += (target[1] - pl.y) * 0.12;
      const speed = Math.hypot(pl.x - px, pl.y - py);
      if (speed > 0.3) pl.angle = Math.atan2(pl.y - py, pl.x - px); // Nose points where it's heading
      // Fold up when it takes off; unfold once it's landed back on its spot.
      const landed = !pl.flying && Math.hypot(pl.x - home.x, pl.y - home.y) < 6;
      pl.fold += ((landed ? 0 : 1) - pl.fold) * 0.15;

      // ---- Move the sheets ----
      sim.current.forEach((p, i) => {
        if (i === PLANE) {
          // The folded sheet rides along with the plane while it's flying.
          if (pl.fold > 0.5) { p.vx = 0; p.vy = 0; }
        } else if (pl.fold > 0.5) {
          // The plane shoves sheets out of its path. Faster flying = harder shove.
          const dx = p.x - pl.x;
          const dy = p.y - pl.y;
          const d = Math.hypot(dx, dy) || 1;
          const reach = 120 * k; // How close the plane has to get to shove a sheet
          if (d < reach) {
            const force = (reach - d) * (0.03 + Math.min(speed, 20) * 0.012);
            p.vx += (dx / d) * force;
            p.vy += (dy / d) * force;
          }
        }
        // A soft spring pulls each sheet slowly back toward the pile.
        p.vx += (p.hx - p.x) * 0.004;
        p.vy += (p.hy - p.y) * 0.004;
        p.vx *= 0.9; // Air drag so they settle
        p.vy *= 0.9;
        p.x += p.vx;
        p.y += p.vy;
        // Keep them inside the box.
        const r = boxRef.current?.getBoundingClientRect();
        if (r) {
          p.x = Math.max(40, Math.min(r.width - 40, p.x));
          p.y = Math.max(30, Math.min(r.height - 30, p.y));
        }
        const el = sheetRefs.current[i];
        if (el) {
          el.style.transform = `translate(${p.x - SW / 2}px, ${p.y - SH / 2}px) rotate(${p.rot + p.vx * 2}deg)`;
          // The plane's sheet fades out as it folds, and back in as it unfolds.
          if (i === PLANE) el.style.opacity = String(1 - pl.fold);
        }
      });

      // ---- Draw the airplane ----
      const pe = planeRef.current;
      if (pe) {
        pe.style.opacity = String(pl.fold);
        pe.style.transform = `translate(${pl.x - 54}px, ${pl.y - 36}px) rotate(${pl.angle}rad) scale(${(0.4 + pl.fold * 0.6) * k})`;
      }
      raf = requestAnimationFrame(tick);
    };
    // The plane starts sitting on its sheet.
    plane.current.x = sim.current[PLANE].x;
    plane.current.y = sim.current[PLANE].y;
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced, visible]);

  // Pointer position relative to the box.
  const track = (e) => {
    const r = boxRef.current.getBoundingClientRect();
    pointer.current = [e.clientX - r.left, e.clientY - r.top];
  };

  // Tap or press Enter: throw every sheet in a random direction.
  const scatter = () => {
    sim.current.forEach((p) => {
      const a = Math.random() * Math.PI * 2;
      p.vx += Math.cos(a) * 18;
      p.vy += Math.sin(a) * 18;
    });
  };

  return (
    <figure ref={watchRef} style={{ margin: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div
        ref={boxRef}
        onPointerMove={track}
        onPointerLeave={() => { pointer.current = null; }}
        onPointerUp={(e) => { if (e.pointerType !== "mouse") pointer.current = null; }} // Finger lifted: plane flies home
        onPointerDown={(e) => { track(e); if (e.pointerType !== "mouse") scatter(); }}
        tabIndex={0}
        role="button"
        aria-label="A pile of papers. Move your pointer through it to fly a paper airplane, or press Enter to scatter them."
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); scatter(); } }}
        style={{ position: "relative", width: BW, height: BH, maxWidth: "100%", cursor: reduced ? "default" : "none" /* the plane stands in for the cursor */, outlineOffset: 4, touchAction: "pan-y" }}
      >
        {SHEETS.map((key, i) => {
          const p = sim.current[i];
          return (
            <div
              key={key}
              ref={(el) => { sheetRefs.current[i] = el; }}
              aria-hidden="true"
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: SW,
                height: SH,
                background: "#FFFFFF",
                border: "1px solid #E2DFEA",
                // Faint ruled lines drawn with a gradient.
                backgroundImage: `repeating-linear-gradient(#fff 0 ${Math.round(15 * k)}px, #DCE7F5 ${Math.round(15 * k)}px ${Math.round(15 * k) + 1}px)`,
                boxShadow: "0 2px 6px rgba(16,9,76,.10)",
                transform: `translate(${p.x - SW / 2}px, ${p.y - SH / 2}px) rotate(${p.rot}deg)`,
                willChange: "transform",
                zIndex: i === PLANE ? 1 : 0,
              }}
            />
          );
        })}
        {/* The paper airplane. Drawn pointing right; rotated to face its heading. */}
        <svg
          ref={planeRef}
          aria-hidden="true"
          viewBox="0 0 72 48"
          width="108" // Drawn at 72×48, shown 1.5× so it reads next to the big sheets
          height="72"
          style={{ position: "absolute", left: 0, top: 0, opacity: 0, pointerEvents: "none", zIndex: 2, transformOrigin: "54px 36px", filter: "drop-shadow(0 3px 2px rgba(16,9,76,.10)) drop-shadow(0 14px 10px rgba(16,9,76,.12))" }}
        >
          {/* Folded from the same ruled paper as the pile: same faint blue lines, same pale edge.
              Shading gives it some depth: the far wing catches the light, the near wing and
              the keel underneath fall into shadow. Strokes stay hairline at any scale. */}
          <defs>
            <pattern id="ufk-plane-rule-far" width="6" height="8.5" patternUnits="userSpaceOnUse" patternTransform="rotate(-14)">
              <rect width="6" height="8.5" fill="none" />
              <line x1="0" y1="8.2" x2="6" y2="8.2" stroke="#DCE7F5" strokeWidth="0.5" />
            </pattern>
            <pattern id="ufk-plane-rule-near" width="6" height="8.5" patternUnits="userSpaceOnUse" patternTransform="rotate(17)">
              <rect width="6" height="8.5" fill="none" />
              <line x1="0" y1="8.2" x2="6" y2="8.2" stroke="#D3DFF0" strokeWidth="0.5" />
            </pattern>
            <linearGradient id="ufk-plane-far" x1="70" y1="22" x2="4" y2="6" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#F7F8FC" />
            </linearGradient>
            <linearGradient id="ufk-plane-near" x1="30" y1="24" x2="10" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#EEF1F8" />
              <stop offset="1" stopColor="#FAFBFE" />
            </linearGradient>
          </defs>
          {/* Far wing */}
          <path d="M70 22 L3 5 L27 24 Z" fill="url(#ufk-plane-far)" />
          <path d="M70 22 L3 5 L27 24 Z" fill="url(#ufk-plane-rule-far)" stroke="#D9D5E4" strokeWidth="0.75" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          {/* Keel: the folded-under part, in shadow */}
          <path d="M70 22 L27 24 L39 38 Z" fill="#D9DFEC" stroke="#CFCADB" strokeWidth="0.75" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          {/* Near wing */}
          <path d="M70 22 L27 24 L8 41 Z" fill="url(#ufk-plane-near)" />
          <path d="M70 22 L27 24 L8 41 Z" fill="url(#ufk-plane-rule-near)" stroke="#D9D5E4" strokeWidth="0.75" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          {/* Center crease: a bright edge with a soft shadow line beside it */}
          <path d="M27 24.4 L70 22.4" stroke="#C9C4D6" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
          <path d="M27 23.6 L70 21.8" stroke="#FFFFFF" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <figcaption style={{ fontFamily: FONT.mono, fontSize: 13, color: MUTED }}>Fly through the pile</figcaption>
    </figure>
  );
}

// Shared small outlined button.
const smallButton = {
  fontFamily: FONT.mono,
  fontSize: 13,
  color: INK,
  background: "#fff",
  border: `1.5px solid ${INK}`,
  borderRadius: 999,
  padding: "4px 12px",
  cursor: "pointer",
};

