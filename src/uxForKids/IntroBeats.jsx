// The opening scrollytelling: one sentence per screen, each with a toy beside
// it, ending on the "cute, fun, flashy" sentence with 3D words.

import { useState } from "react";
import { INTRO_BEATS, CUTE_FUN_FLASHY } from "./content.js";
import { Spirograph, Piano, Papers } from "./Toys.jsx";
import { Photo } from "./Bits.jsx";
import { useInView } from "./hooks.js";
import Words3D from "./Words3D.jsx";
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
export function Beat({ beat, isMobile }) {
  const flicker = beat.widget === "flicker";
  // Most beats fade in the first time they're 40% visible. The flicker beat waits until the
  // sentence reaches the middle of the screen, and plays again each time you come back to it.
  const [ref, seen] = useInView(flicker ? { threshold: 0, once: false, rootMargin: "-38% 0px -38% 0px" } : { threshold: 0.4 });
  const Widget = WIDGETS[beat.widget]; // undefined for plain sentences and the flicker beat
  const stack = !!beat.stack; // Centered sentence on top, bigger toy below
  const sideBySide = Widget && !isMobile && !stack;
  return (
    <section
      ref={ref}
      id={`beat-${beat.id}`}
      style={{
        minHeight: isMobile ? "70vh" : "85vh", // Roughly a screen per beat
        display: "grid",
        gridTemplateColumns: sideBySide ? "1fr 1fr" : "1fr", // Text | toy side by side on desktop
        alignContent: "center",
        alignItems: "center",
        gap: isMobile ? 32 : stack ? 48 : 64,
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
          fontSize: isMobile ? 28 : 36, // Story sentences (was 44 on desktop)
          lineHeight: 1.2,
          color: INK,
          maxWidth: stack || flicker ? "none" : "20ch", // The flicker line stays on one line where it fits
          justifySelf: stack ? "center" : Widget || isMobile ? "start" : "center",
          textAlign: stack ? "center" : Widget || isMobile ? "left" : "center",
          // Simple entrance: fade and rise. The flicker beat handles its own opacity.
          opacity: flicker ? undefined : seen ? 1 : 0,
          transform: seen ? "none" : "translateY(16px)",
          transition: "opacity 700ms ease, transform 700ms ease",
        }}
      >
        {Array.isArray(beat.text)
          ? beat.text.map((t, i) => <span key={i} style={{ display: "block", marginTop: i ? "0.8em" : 0 }}>{t}</span>) // Several paragraphs in one beat
          : beat.text}
      </p>
      {Widget && (
        <div style={{ justifySelf: "center", maxWidth: "100%", opacity: seen ? 1 : 0, transition: "opacity 900ms ease 250ms" }}>
          <Widget photo={beat.photo} big={stack} /> {/* Toys ignore `photo`; the snapshot uses it. `big` = stacked beat */}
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

// The sentence ends on "cute, fun and flashy," shown as a 3D lockup
// (see Words3D.jsx), then "things." on its own line underneath.
export function CuteFunFlashy({ isMobile }) {
  const [ref, seen] = useInView({ threshold: 0.4 });
  const c = CUTE_FUN_FLASHY;
  // Shared text style for the two halves of the sentence.
  const sentence = {
    margin: 0,
    fontFamily: FONT.display,
    fontSize: isMobile ? 28 : 36,
    lineHeight: 1.35,
    color: INK,
    textAlign: "center",
    opacity: seen ? 1 : 0, // Fades in when scrolled to
    transition: "opacity 700ms ease",
  };
  return (
    <section
      ref={ref}
      style={{
        minHeight: "85vh",
        display: "flex",
        flexDirection: "column", // Sentence, then the 3D words (and any `after` text)
        justifyContent: "center",
        padding: isMobile ? "48px 20px" : "64px",
        maxWidth: 1100,
        margin: "0 auto",
      }}
    >
      <p style={sentence}>
        {c.before}
        {c.hoverPhrase /* Plain text now; the hover photo (KidPhrase) is switched off */}
        {c.middle.trimEnd() /* Drop the trailing space before the 3D words */}
        {/* Screen readers can't see the 3D words, so they read them here instead */}
        <span className="ufk-sr"> {c.words.map((w) => w.word).join(", ").replace(/, (?=[^,]*$)/, " and ")}{c.after.trim() || "."}</span>
      </p>
      <Words3D isMobile={isMobile} />
      {c.after.trim() && <p style={{ ...sentence, textAlign: "right" }}>{c.after.trim()}</p>}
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

// The flicker, the hidden screen-reader text and the Caprasimo font, as plain CSS.
export const INTRO_CSS = `
@keyframes ufk-pop { from { opacity: 0; transform: translate(-50%, 6px) rotate(-3deg) scale(.9); } }

/* Flicker like a dying bulb, then settle to faint. */
/* Holds steady for about 1.6s so it can be read, then flickers out over ~2.4s. */
.ufk-flicker { animation: ufk-flicker 4s linear forwards; }
@keyframes ufk-flicker {
  0% { opacity: 1; } 40% { opacity: 1; } 45% { opacity: .2; } 46% { opacity: 1; } 51% { opacity: .1; } 53% { opacity: .9; }
  58% { opacity: .3; } 60% { opacity: .8; } 70% { opacity: .15; } 73% { opacity: .5; } 100% { opacity: .22; }
}

/* Caprasimo, used by the flat fallback of the 3D words (the 3D reads the same file). */
@font-face { font-family: Caprasimo; src: url(/ux-for-kids/Caprasimo-Regular.ttf) format("truetype"); font-display: swap; }

/* Hidden from sight, still read by screen readers. */
.ufk-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

@media (prefers-reduced-motion: reduce) {
  .ufk-flicker { animation: none; opacity: .3; }
}
`;
