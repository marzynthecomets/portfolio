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

// A few gear setups. R = big ring, r = small wheel, d = pen hole distance.
// Different ratios give different flower shapes.
const GEARS = [
  { R: 96, r: 35, d: 52 },
  { R: 96, r: 60, d: 40 },
  { R: 96, r: 21, d: 48 },
  { R: 96, r: 52, d: 66 },
];
// Colored pencil shades, picked to feel like a kid's pencil box.
const PENCILS = ["#E8505B", "#3B82C4", "#2E9E5B", "#F2A93B", "#8B6CFF"];

export function Spirograph() {
  const canvasRef = useRef(null); // The drawing surface
  const state = useRef({ t: 0, last: null, gear: 0, pencil: 0 }); // Pen position, not React state (no re-renders mid-stroke)
  const [gearIndex, setGearIndex] = useState(0); // Which gear is shown in the label
  const SIZE = 300; // CSS pixels; the canvas is drawn sharper on retina screens

  // Point on the curve at angle t (the hypotrochoid formula).
  const point = (t, g) => {
    const k = g.R - g.r;
    return [
      SIZE / 2 + k * Math.cos(t) + g.d * Math.cos((k / g.r) * t),
      SIZE / 2 + k * Math.sin(t) - g.d * Math.sin((k / g.r) * t),
    ];
  };

  // Draw from the current t forward by `amount` radians.
  const advance = (amount) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const s = state.current;
    const g = GEARS[s.gear];
    ctx.strokeStyle = PENCILS[s.pencil];
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.75; // Slightly see-through, like pencil on paper
    ctx.lineCap = "round";
    ctx.beginPath();
    let [x, y] = point(s.t, g);
    ctx.moveTo(x, y);
    const step = 0.03; // Small steps keep the curve smooth
    for (let a = 0; a < amount; a += step) {
      s.t += step;
      [x, y] = point(s.t, g);
      // A tiny wobble makes it look hand-drawn instead of plotted.
      ctx.lineTo(x + (Math.random() - 0.5) * 0.6, y + (Math.random() - 0.5) * 0.6);
    }
    ctx.stroke();
  };

  // Set up the canvas once: sharp on retina, ruled like letter paper.
  const resetPaper = () => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = SIZE * dpr;
    c.height = SIZE * dpr;
    const ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // Draw in CSS pixels from here on
    ctx.fillStyle = "#FFFDF6"; // Warm notebook paper
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.strokeStyle = "#D6E4F5"; // Pale blue ruled lines
    ctx.lineWidth = 1;
    for (let y = 40; y < SIZE; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(SIZE, y); ctx.stroke(); }
    ctx.strokeStyle = "#F3B6BE"; // The pink margin line
    ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(34, SIZE); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = `26px ${FONT.hand}`;
    ctx.fillText("Dear Mom,", 42, 32); // The letter home
    state.current.t = 0;
  };

  useEffect(resetPaper, []); // Paint the paper on first load

  // Dragging: every pixel the pointer moves turns the gear a little.
  const onMove = (e) => {
    const s = state.current;
    if (s.last == null) return; // Only while pressed
    const dist = Math.hypot(e.clientX - s.last[0], e.clientY - s.last[1]);
    s.last = [e.clientX, e.clientY];
    advance(dist * 0.06);
  };
  const onDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId); // Keep tracking even if the finger slides off
    state.current.last = [e.clientX, e.clientY];
  };
  const onUp = () => { state.current.last = null; };

  // Swap to the next gear and pencil, and start a fresh sheet.
  const newGear = () => {
    const s = state.current;
    s.gear = (s.gear + 1) % GEARS.length;
    s.pencil = (s.pencil + 1) % PENCILS.length;
    setGearIndex(s.gear);
    resetPaper();
  };

  return (
    <figure style={{ margin: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <canvas
        ref={canvasRef}
        width={SIZE}
        height={SIZE}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        // Keyboard: focus the letter and press arrow keys or space to draw.
        tabIndex={0}
        onKeyDown={(e) => {
          if ([" ", "ArrowRight", "ArrowDown", "Enter"].includes(e.key)) { e.preventDefault(); advance(0.8); }
        }}
        role="img"
        aria-label="A letter home on lined paper. Drag across it, or press space, to draw a spirograph flower."
        style={{
          width: SIZE,
          height: SIZE,
          maxWidth: "100%",
          borderRadius: 4,
          boxShadow: "0 1px 2px rgba(16,9,76,.12), 0 12px 32px rgba(16,9,76,.10)",
          cursor: "crosshair",
          touchAction: "none", // Stops the page from scrolling while a finger draws
          transform: "rotate(-2deg)", // A letter lying a little crooked on the desk
        }}
      />
      <figcaption style={{ display: "flex", gap: 12, alignItems: "center", fontFamily: FONT.mono, fontSize: 13, color: MUTED }}>
        <span>Drag to draw</span>
        <button type="button" onClick={newGear} style={smallButton}>
          New gear ({gearIndex + 1}/{GEARS.length})
        </button>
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

export function Piano() {
  const [down, setDown] = useState(null); // Which key is pressed, for the pressed look
  // White key width: 44px, or narrower on small phones so all 8 keys fit.
  const W = typeof window !== "undefined" && window.innerWidth < 440 ? 38 : 44;
  const press = (k) => {
    playNote(k.f);
    setDown(k.note);
    setTimeout(() => setDown((d) => (d === k.note ? null : d)), 180);
  };

  // Computer-keyboard play while the piano has focus: A–K for white, W/E/T/Y/U for black.
  const onKeyDown = (e) => {
    const k = [...WHITE, ...BLACK].find((x) => x.key === e.key.toLowerCase());
    if (k && !e.repeat) { e.preventDefault(); press(k); }
  };

  return (
    <figure style={{ margin: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div
        role="group"
        aria-label="Piano. Click the keys, or use letters A through K."
        onKeyDown={onKeyDown}
        style={{
          position: "relative",
          display: "flex",
          padding: "28px 14px 14px",
          background: "#1B1530", // Dark lacquered case
          borderRadius: 10,
          boxShadow: "0 12px 32px rgba(16,9,76,.18)",
          maxWidth: "100%",
          overflowX: "auto",
        }}
      >
        {WHITE.map((k) => (
          <button
            key={k.note}
            type="button"
            aria-label={k.note}
            onPointerDown={() => press(k)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(k); } }}
            style={{
              width: W,
              height: 150,
              border: "1px solid #C9C4D6",
              borderRadius: "0 0 6px 6px",
              background: down === k.note ? "#ECE8F6" : "#FFFFFF",
              transform: down === k.note ? "translateY(2px)" : "none", // Key dips when pressed
              transition: "transform 80ms, background 80ms",
              cursor: "pointer",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              paddingBottom: 8,
              fontFamily: FONT.mono,
              fontSize: 11,
              color: MUTED,
            }}
          >
            {k.key.toUpperCase()}
          </button>
        ))}
        {BLACK.map((k) => (
          <button
            key={k.note}
            type="button"
            aria-label={k.note}
            onPointerDown={() => press(k)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(k); } }}
            style={{
              position: "absolute",
              top: 28,
              left: 14 + (k.after + 1) * W - 14, // Straddles the line between two white keys
              width: 28,
              height: 92,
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
// PAPERS
// ===========================================================================

// What's written on each sheet. Short scraps of a kid's school week.
const SHEETS = [
  "Spelling: necessary, rhythm",
  "Long division p. 42",
  "Scales: C, G, D major",
  "Book report",
  "Latin vocab",
  "Times tables 7–9",
  "Practice log ✓✓✓✗",
  "Map quiz",
  "Cursive: Q, Z",
  "Science fair notes",
  "Hymn no. 214",
  "Grammar: diagram it",
];

export function Papers() {
  const boxRef = useRef(null); // The area the papers live in
  const sheetRefs = useRef([]); // Each paper's DOM node, moved directly for speed
  const reduced = useReducedMotion();
  const [watchRef, visible] = useInView({ once: false, threshold: 0.1 }); // Only animate while on screen

  // Each sheet's position (x, y), velocity (vx, vy), home spot and tilt.
  const sim = useRef(null);
  if (!sim.current) {
    sim.current = SHEETS.map((_, i) => {
      // Start in a loose pile near the middle.
      const hx = 150 + Math.cos(i * 2.4) * 40 + (i % 3) * 8;
      const hy = 130 + Math.sin(i * 1.7) * 30 + (i % 4) * 6;
      return { x: hx, y: hy, vx: 0, vy: 0, hx, hy, rot: (i * 37) % 30 - 15 };
    });
  }
  const pointer = useRef(null); // Where the pointer is inside the box, or null

  useEffect(() => {
    if (reduced || !visible) return undefined; // Still pile when motion is off or off-screen
    let raf;
    const tick = () => {
      const box = boxRef.current?.getBoundingClientRect();
      sim.current.forEach((p, i) => {
        // Push away from the pointer if it's close (the "flurry").
        if (pointer.current) {
          const dx = p.x - pointer.current[0];
          const dy = p.y - pointer.current[1];
          const d = Math.hypot(dx, dy) || 1;
          if (d < 110) {
            const force = (110 - d) * 0.06;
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
        if (box) {
          p.x = Math.max(30, Math.min(box.width - 30, p.x));
          p.y = Math.max(30, Math.min(box.height - 30, p.y));
        }
        const el = sheetRefs.current[i];
        if (el) el.style.transform = `translate(${p.x - 55}px, ${p.y - 36}px) rotate(${p.rot + p.vx * 2}deg)`;
      });
      raf = requestAnimationFrame(tick);
    };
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
        onPointerDown={(e) => { track(e); if (e.pointerType !== "mouse") scatter(); }}
        tabIndex={0}
        role="button"
        aria-label="A pile of homework. Move your pointer through it, or press Enter, to scatter the papers."
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); scatter(); } }}
        style={{ position: "relative", width: 320, height: 280, maxWidth: "100%", cursor: "grab", outlineOffset: 4 }}
      >
        {SHEETS.map((label, i) => {
          const p = sim.current[i];
          return (
            <div
              key={label}
              ref={(el) => { sheetRefs.current[i] = el; }}
              aria-hidden="true"
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: 110,
                height: 72,
                padding: "8px 10px",
                background: "#FFFFFF",
                border: "1px solid #E2DFEA",
                // Faint ruled lines drawn with a gradient.
                backgroundImage: "repeating-linear-gradient(#fff 0 13px, #DCE7F5 13px 14px)",
                boxShadow: "0 2px 6px rgba(16,9,76,.10)",
                transform: `translate(${p.x - 55}px, ${p.y - 36}px) rotate(${p.rot}deg)`,
                fontFamily: FONT.hand,
                fontSize: 18,
                lineHeight: "14px",
                color: INK,
                userSelect: "none",
                willChange: "transform",
              }}
            >
              {label}
            </div>
          );
        })}
      </div>
      <figcaption style={{ fontFamily: FONT.mono, fontSize: 13, color: MUTED }}>Swipe through the pile</figcaption>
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
