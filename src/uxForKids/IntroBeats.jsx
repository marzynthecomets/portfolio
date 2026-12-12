// The opening scrollytelling: one sentence per screen, each with a toy beside
// it, ending on the "cute, fun, flashy" sentence with textured words.

import { useState } from "react";
import { INTRO_BEATS, CUTE_FUN_FLASHY } from "./content.js";
import { Spirograph, Piano, Papers } from "./Toys.jsx";
import { Photo } from "./Bits.jsx";
import { useInView } from "./hooks.js";
import { INK, MUTED, FONT } from "./look.js";

// A snapshot taped beside a sentence (used by the boarding-school beat).
function Snapshot({ photo }) {
  return (
    <figure style={{ margin: 0, padding: 12, background: "#fff", boxShadow: "0 10px 30px rgba(16,9,76,.14)", transform: "rotate(2deg)" }}>
      <Photo src={photo.src} alt={photo.alt} position={photo.position} label="Photo" style={{ width: 260, height: 390, maxWidth: "70vw" }} />
    </figure>
  );
}

// Which toy goes with which widget name in content.js.
const WIDGETS = { spirograph: Spirograph, piano: Piano, papers: Papers, photo: Snapshot };

// One beat: a sentence that fades up as it scrolls in, with an optional toy.
function Beat({ beat, isMobile }) {
  const [ref, seen] = useInView({ threshold: 0.4 }); // Fade in the first time it's 40% visible
  const Widget = WIDGETS[beat.widget]; // undefined for plain sentences and the flicker beat
  const flicker = beat.widget === "flicker";
  return (
    <section
      ref={ref}
      id={`beat-${beat.id}`}
      style={{
        minHeight: isMobile ? "70vh" : "85vh", // Roughly a screen per beat
        display: "grid",
        gridTemplateColumns: Widget && !isMobile ? "1fr 1fr" : "1fr", // Text | toy side by side on desktop
        alignItems: "center",
        gap: isMobile ? 32 : 64,
        padding: isMobile ? "48px 20px" : "64px 64px",
        maxWidth: 1200,
        margin: "0 auto",
      }}
    >
      <p
        className={flicker && seen ? "ufk-flicker" : undefined} // Flicker-and-fade runs once, when seen
        style={{
          margin: 0,
          fontFamily: FONT.display,
          fontSize: isMobile ? 28 : 44,
          lineHeight: 1.2,
          color: INK,
          maxWidth: "20ch",
          justifySelf: Widget || isMobile ? "start" : "center",
          textAlign: Widget || isMobile ? "left" : "center",
          // Simple entrance: fade and rise. The flicker beat handles its own opacity.
          opacity: flicker ? undefined : seen ? 1 : 0,
          transform: seen ? "none" : "translateY(16px)",
          transition: "opacity 700ms ease, transform 700ms ease",
        }}
      >
        {beat.text}
      </p>
      {Widget && (
        <div style={{ justifySelf: "center", opacity: seen ? 1 : 0, transition: "opacity 900ms ease 250ms" }}>
          <Widget photo={beat.photo} /> {/* Toys ignore `photo`; the snapshot uses it */}
        </div>
      )}
    </section>
  );
}

// "What it was like to be a kid" — hover, focus or tap to see a photo of kid Mars.
function KidPhrase({ text, photo }) {
  const [open, setOpen] = useState(false);
  return (
    <span style={{ position: "relative", display: "inline" }}>
      <button
        type="button"
        aria-expanded={open}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((v) => !v)} // Taps toggle it on phones
        style={{
          font: "inherit",
          color: "inherit",
          background: "none",
          border: "none",
          padding: 0,
          cursor: "help",
          textDecoration: "underline dotted",
          textUnderlineOffset: "0.18em",
          textDecorationThickness: "2px",
        }}
      >
        {text}
      </button>
      {open && (
        // A little polaroid that pops up above the phrase.
        <span
          role="presentation"
          style={{
            position: "absolute",
            left: "50%",
            bottom: "100%",
            transform: "translate(-50%, -8px) rotate(-3deg)",
            width: 200,
            padding: "10px 10px 34px",
            background: "#fff",
            boxShadow: "0 10px 30px rgba(16,9,76,.22)",
            zIndex: 5,
            animation: "ufk-pop 220ms ease-out", // Springs in
          }}
        >
          <Photo src={photo.src} alt={photo.alt} label="Kid me (hover photo)" style={{ width: 180, height: 180 }} />
        </span>
      )}
    </span>
  );
}

// A word with a texture you can play with.
function TexturedWord({ word, texture }) {
  const [petted, setPetted] = useState(0); // Counts strokes on the furry word, to fluff it
  return (
    <span
      className={`ufk-tex ufk-${texture}`} // All the look lives in INTRO_CSS below
      data-text={word} // The chroma effect copies the word from here
      tabIndex={0}
      onPointerMove={texture === "furry" ? () => setPetted((n) => (n + 1) % 60) : undefined}
      style={texture === "furry" ? { "--fluff": 2 + (petted % 20) / 5 } : undefined}
    >
      {word}
    </span>
  );
}

export function CuteFunFlashy({ isMobile }) {
  const [ref, seen] = useInView({ threshold: 0.4 });
  const c = CUTE_FUN_FLASHY;
  return (
    <section
      ref={ref}
      style={{
        minHeight: "85vh",
        display: "flex",
        alignItems: "center",
        padding: isMobile ? "48px 20px" : "64px",
        maxWidth: 1100,
        margin: "0 auto",
      }}
    >
      <p
        style={{
          margin: 0,
          fontFamily: FONT.display,
          fontSize: isMobile ? 28 : 44,
          lineHeight: 1.35,
          color: INK,
          opacity: seen ? 1 : 0,
          transition: "opacity 700ms ease",
        }}
      >
        {c.before}
        <KidPhrase text={c.hoverPhrase} photo={c.kidPhoto} />
        {c.middle}
        {c.words.map((w, i) => (
          <span key={w.word}>
            <TexturedWord {...w} />
            {/* Commas between words, "and" before the last one */}
            {i < c.words.length - 2 ? ", " : i === c.words.length - 2 ? " and " : ""}
          </span>
        ))}
        {c.after}
      </p>
    </section>
  );
}

export default function IntroBeats({ isMobile }) {
  return (
    <>
      {INTRO_BEATS.map((b) => <Beat key={b.id} beat={b} isMobile={isMobile} />)}
      <CuteFunFlashy isMobile={isMobile} />
      <p style={{ textAlign: "center", fontFamily: FONT.mono, fontSize: 12, color: MUTED, margin: 0 }} aria-hidden="true">
        ↓
      </p>
    </>
  );
}

// The textures and the flicker, as plain CSS. The fur uses an SVG filter
// (FurFilter, rendered once on the page) to rough up the letter edges.
export const INTRO_CSS = `
@keyframes ufk-pop { from { opacity: 0; transform: translate(-50%, 6px) rotate(-3deg) scale(.9); } }

/* Flicker like a dying bulb, then settle to faint. */
.ufk-flicker { animation: ufk-flicker 2.6s linear forwards; }
@keyframes ufk-flicker {
  0% { opacity: 1; } 8% { opacity: .2; } 10% { opacity: 1; } 18% { opacity: .1; } 22% { opacity: .9; }
  30% { opacity: .3; } 34% { opacity: .8; } 50% { opacity: .15; } 55% { opacity: .5; } 100% { opacity: .22; }
}

.ufk-tex { display: inline-block; outline-offset: 4px; padding: 0 .04em; }

/* CUTE: pink, fuzzy edges. Petting (moving over it) fluffs the fur. */
.ufk-furry {
  color: #F49AC1;
  filter: url(#ufk-fur);
  text-shadow: 0 0 1px #E077A6, 0 0 calc(var(--fluff, 2) * 1px) #F9C6DD;
  cursor: grab;
  transition: text-shadow 200ms;
}

/* FUN: glossy toy plastic with a highlight, and it bounces when you touch it. */
.ufk-plastic {
  font-weight: 700;
  background: linear-gradient(180deg, #FFE16B 0%, #FFB21E 48%, #F28A00 52%, #FFC43A 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
  -webkit-text-stroke: 1px #C96B00;
  filter: drop-shadow(0 3px 0 #C96B00);
  cursor: pointer;
}
.ufk-plastic:hover, .ufk-plastic:focus-visible { animation: ufk-bounce 700ms cubic-bezier(.3,1.6,.5,1); }
@keyframes ufk-bounce { 0% { transform: translateY(0) scale(1,1); } 20% { transform: translateY(0) scale(1.15,.8); } 45% { transform: translateY(-.35em) scale(.92,1.1); } 70% { transform: translateY(0) scale(1.06,.94); } 100% { transform: none; } }

/* FLASHY: sci-fi chroma split, pixel stepping, glitches harder on hover. */
.ufk-chroma {
  position: relative; color: ${INK}; font-family: 'Space Mono', monospace; letter-spacing: .02em;
  text-shadow: -2px 0 #FF2BD6, 2px 0 #00E5FF;
  animation: ufk-chroma 2.4s steps(6) infinite;
}
.ufk-chroma::after {
  content: attr(data-text); position: absolute; inset: 0;
  color: transparent; text-shadow: none;
  background: repeating-linear-gradient(0deg, rgba(0,229,255,.0) 0 3px, rgba(0,229,255,.35) 3px 4px);
  -webkit-background-clip: text; background-clip: text; pointer-events: none;
}
.ufk-chroma:hover, .ufk-chroma:focus-visible { animation-duration: .5s; }
@keyframes ufk-chroma {
  0%, 100% { text-shadow: -2px 0 #FF2BD6, 2px 0 #00E5FF; }
  33% { text-shadow: 3px 1px #FF2BD6, -3px -1px #00E5FF; transform: translateX(1px); }
  66% { text-shadow: -1px -2px #FF2BD6, 1px 2px #00E5FF; transform: translateX(-1px); }
}

@media (prefers-reduced-motion: reduce) {
  .ufk-flicker { animation: none; opacity: .3; }
  .ufk-chroma, .ufk-plastic:hover { animation: none; }
}
`;

// The SVG filter that makes the fur. Rendered once, invisibly.
export function FurFilter() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <filter id="ufk-fur" x="-10%" y="-20%" width="120%" height="140%">
        {/* Fine noise, like hair */}
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="noise" />
        {/* Push the letter edges around by that noise */}
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" />
      </filter>
    </svg>
  );
}
