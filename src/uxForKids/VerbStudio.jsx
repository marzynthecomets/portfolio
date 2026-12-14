// "Entering the Verb Studio": the typed-out dictionary definition, then one
// section per studio project with its playable prototype, then the closing.

import { useEffect, useRef, useState } from "react";
import { VERB, STUDIOS, CLOSING } from "./content.js";
import { Placeholder, Photo } from "./Bits.jsx";
import { Beat } from "./IntroBeats.jsx";
import { Icon } from "./Icons.jsx";
import Necklace3D from "./Necklace3D.jsx";
import { useInView, useReducedMotion } from "./hooks.js";
import { INK, MUTED, ACCENT, FONT } from "./look.js";

// ---------------------------------------------------------------------------
// Typewriter definition
// ---------------------------------------------------------------------------

function Typewriter({ text, start }) {
  const reduced = useReducedMotion();
  const [n, setN] = useState(0); // How many characters are showing so far
  useEffect(() => {
    if (!start) return undefined; // Wait until it scrolls into view
    if (reduced) { setN(text.length); return undefined; } // No typing animation: show it all
    let i = 0;
    let timer;
    const type = () => {
      i += 1;
      setN(i);
      if (i < text.length) {
        // Uneven delays feel like real keystrokes; spaces pause a little longer.
        timer = setTimeout(type, text[i] === " " ? 70 : 28 + Math.random() * 40);
      }
    };
    timer = setTimeout(type, 400); // A beat before the first key
    return () => clearTimeout(timer);
  }, [start, reduced, text]);

  return (
    <p style={{ margin: "0 auto", fontFamily: FONT.mono, fontSize: "clamp(18px, 2.2vw, 26px)", lineHeight: 1.5, color: INK, maxWidth: "62ch" }}>
      {/* Screen readers get the whole definition at once instead of letter by letter */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, n)}
        <span className="ufk-caret">▍</span>
      </span>
    </p>
  );
}

// ---------------------------------------------------------------------------
// Rich text: strings, plus two kinds of pieces:
//   { sparkle: "word" }                     glitters on hover
//   { bold: "text" }                        bold lead-in
//   { define: "phrase", definition: "…" }   dotted underline; shows a little
//                                           definition bubble on hover, focus or tap
// ---------------------------------------------------------------------------

function RichText({ parts }) {
  return parts.map((part, i) =>
    typeof part === "string" ? (
      <span key={i}>{part}</span>
    ) : part.bold ? (
      // { bold: "…" }: a bold lead-in, like "What I learned:"
      <strong key={i} style={{ fontWeight: 700 }}>{part.bold}</strong>
    ) : part.define ? (
      // tabIndex makes it reachable by keyboard, and tapping it on a phone
      // focuses it, which opens the bubble (CSS :focus below).
      <span key={i} className="ufk-define" tabIndex={0} aria-describedby={`ufk-def-${i}`}>
        {part.define}
        {/* The bubble. role="tooltip" + aria-describedby lets screen readers read the definition. */}
        <span id={`ufk-def-${i}`} role="tooltip" className="ufk-define-tip">{part.definition}</span>
      </span>
    ) : (
      <span key={i} className="ufk-sparkle" tabIndex={0}>
        {part.sparkle}
        {/* Five little stars that burst out on hover/focus */}
        {[0, 1, 2, 3, 4].map((s) => <span key={s} aria-hidden="true" className={`ufk-star s${s}`}>✦</span>)}
      </span>
    )
  );
}

// ---------------------------------------------------------------------------
// Prototype embed: a device frame that loads the live prototype on tap.
// Loading waits for a tap so three heavy apps don't all load with the page.
// ---------------------------------------------------------------------------

function Embed({ embed, accent, isMobile }) {
  const [live, setLive] = useState(false); // Has the visitor pressed "Play"?
  const phone = embed.frame === "phone";
  // Frame sizes: a phone is portrait, a tablet is landscape.
  const w = phone ? 390 : isMobile ? "100%" : 900;
  const ratio = phone ? "390 / 780" : "4 / 3";

  if (!embed.url) {
    return <Placeholder height={phone ? 480 : 360}>{embed.title}<br />TODO(Mars): add the URL in content.js</Placeholder>;
  }

  return (
    <figure style={{ margin: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div
        style={{
          width: w,
          maxWidth: "100%",
          aspectRatio: ratio,
          padding: phone ? 12 : 16,
          borderRadius: phone ? 44 : 28,
          background: "#14112A", // Device bezel
          boxShadow: "0 20px 50px rgba(16,9,76,.22)",
        }}
      >
        <div style={{ width: "100%", height: "100%", borderRadius: phone ? 32 : 14, overflow: "hidden", background: `color-mix(in srgb, ${accent} 25%, white)`, position: "relative" }}>
          {live ? (
            <iframe
              src={embed.url}
              title={`${embed.title} prototype`}
              loading="lazy"
              allow="autoplay; clipboard-write" // Lets the game play sound and copy room codes
              style={{ width: "100%", height: "100%", border: 0, display: "block" }}
            />
          ) : (
            <button type="button" onClick={() => setLive(true)} className="ufk-play" style={{ "--accent": accent }}>
              <span aria-hidden="true" style={{ fontSize: 40 }}>▶</span>
              <span>Play {embed.title}</span>
            </button>
          )}
        </div>
      </div>
      <figcaption style={{ fontFamily: FONT.mono, fontSize: 13, color: MUTED }}>
        <a href={embed.url} target="_blank" rel="noreferrer" style={{ color: INK }}>Open in a new tab ↗</a>
      </figcaption>
    </figure>
  );
}

// ---------------------------------------------------------------------------
// One studio section
// ---------------------------------------------------------------------------

function Studio({ studio, isMobile }) {
  const [ref, seen] = useInView({ threshold: 0.2 });
  const accent = ACCENT[studio.id];
  return (
    <section
      ref={ref}
      aria-labelledby={`ufk-studio-${studio.id}`}
      style={{ padding: isMobile ? "56px 20px" : "96px 64px", maxWidth: 1100, margin: "0 auto", opacity: seen ? 1 : 0, transform: seen ? "none" : "translateY(20px)", transition: "opacity 700ms, transform 700ms" }}
    >
      <p style={{ margin: "0 0 8px", fontFamily: FONT.mono, fontSize: 13, letterSpacing: "0.08em", textTransform: "uppercase", color: MUTED }}>
        <span aria-hidden="true" style={{ display: "inline-block", width: 10, height: 10, borderRadius: 999, background: accent, marginRight: 8 }} />
        {studio.stage}
      </p>
      <h3 id={`ufk-studio-${studio.id}`} style={{ margin: "0 0 4px", fontFamily: FONT.display, fontWeight: 500, fontSize: isMobile ? 30 : 44, lineHeight: 1.1, color: INK }}>
        {studio.project}
      </h3>
      <p style={{ margin: "0 0 28px", fontFamily: FONT.body, fontSize: 15, color: MUTED }}>{studio.team}</p>

      {studio.paragraphs.length === 0 ? (
        <Placeholder height={140} style={{ marginBottom: 40 }}>{studio.stage} copy<br />TODO(Mars): write this in content.js</Placeholder>
      ) : (
        <div style={{ marginBottom: 48 }}>
          {studio.paragraphs.map((parts, i) => {
            const icon = studio.icons?.[i];
            const text = (
              <p style={{ margin: 0, fontFamily: FONT.body, fontSize: isMobile ? 18 : 21, lineHeight: 1.6, color: INK, maxWidth: "62ch" }}>
                <RichText parts={parts} />
              </p>
            );
            if (!icon) return <div key={i} style={{ marginBottom: 20 }}>{text}</div>;
            // Icon in a gutter beside the paragraph on desktop, above it on phones.
            return (
              <div
                key={i}
                className="is-live"
                style={{ "--accent": accent, display: "flex", flexDirection: isMobile ? "column" : "row", gap: isMobile ? 10 : 28, alignItems: "flex-start", marginBottom: isMobile ? 32 : 36 }}
              >
                <Icon name={icon} size={isMobile ? 48 : 64} />
                {text}
              </div>
            );
          })}
        </div>
      )}

      <Embed embed={studio.embed} accent={accent} isMobile={isMobile} />
    </section>
  );
}

// ---------------------------------------------------------------------------
// Closing: the heading types out its last word, then Mars's take, then the
// photos as polaroids and the sketches on a torn-out sheet.
// ---------------------------------------------------------------------------

// Types one word out (with a blinking caret) once `start` is true.
function TypedWord({ word, start }) {
  const reduced = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!start) return undefined;
    if (reduced) { setN(word.length); return undefined; }
    let i = 0;
    let timer;
    const type = () => { i += 1; setN(i); if (i < word.length) timer = setTimeout(type, 60 + Math.random() * 70); };
    timer = setTimeout(type, 500);
    return () => clearTimeout(timer);
  }, [start, reduced, word]);
  return (
    <>
      <span className="sr-only">{word}</span>
      <span aria-hidden="true">
        {word.slice(0, n)}
        {n < word.length && <span className="ufk-caret">▍</span>}
      </span>
    </>
  );
}

// A card that flips over on click, tap, Enter or space to show what's on the back
// (here: the image's description, written on the back like a note).
function FlipCard({ front, back, label, style }) {
  const [flipped, setFlipped] = useState(false);
  const reduced = useReducedMotion();
  return (
    <button
      type="button"
      aria-pressed={flipped}
      aria-label={label}
      onClick={() => setFlipped((f) => !f)}
      className="ufk-flip"
      style={{ display: "block", width: "100%", padding: 0, border: "none", background: "none", cursor: "pointer", perspective: 1400, font: "inherit", textAlign: "inherit", ...style }}
    >
      <div style={{ position: "relative", transformStyle: "preserve-3d", transition: reduced ? "none" : "transform 650ms cubic-bezier(.2,.7,.2,1)", transform: flipped ? "rotateY(180deg)" : "none" }}>
        <div style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}>{front}</div>
        <div aria-hidden={!flipped} style={{ position: "absolute", inset: 0, transform: "rotateY(180deg)", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}>{back}</div>
      </div>
    </button>
  );
}

// What's written on the back of a photo or sheet.
function BackNote({ text, style }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, boxSizing: "border-box", ...style }}>
      <p style={{ margin: 0, fontFamily: FONT.hand, fontSize: 30, lineHeight: 1.15, color: INK, textAlign: "center", transform: "rotate(-2deg)" }}>{text}</p>
    </div>
  );
}

function Polaroid({ photo, rotate, width, style }) {
  const frame = { padding: "12px 12px 44px", background: "#fff", boxShadow: "0 1px 3px rgba(16,9,76,.10), 0 14px 34px rgba(16,9,76,.14)" };
  return (
    <figure style={{ margin: 0, width, maxWidth: "100%", transform: `rotate(${rotate}deg)`, ...style }}>
      <FlipCard
        label="Flip the photo to read its description"
        front={<div style={frame}><Photo src={photo.src} alt={photo.alt} label="Photo" style={{ width: "100%", height: "auto" }} /></div>}
        back={<BackNote text={photo.alt} style={{ ...frame, padding: 28, background: "#FBFAF6" }} />}
      />
    </figure>
  );
}

// A jagged edge for torn paper: a fixed set of points so it doesn't change between renders.
const TORN = (() => {
  const pts = [];
  let seed = 7;
  const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let x = 0; x <= 100; x += 2.5) pts.push(`${x}% ${(rand() * 2.2).toFixed(2)}%`); // Top edge
  for (let x = 100; x >= 0; x -= 2.5) pts.push(`${x}% ${(100 - rand() * 2.6).toFixed(2)}%`); // Bottom edge
  return `polygon(${pts.join(", ")})`;
})();

function TornSketch({ sketch, style, isMobile }) {
  const sheet = { clipPath: TORN, background: "#FFFDF6", padding: "28px 22px" };
  const wrapRef = useRef(null);
  // Kid Mars's necklace (from the last photo), tossed over the sheet's top-right corner:
  // one end hangs off the top edge, the other off the right edge.
  // The drawing area reaches well past the corner (PAD on every side) so a bead pulled
  // away from the sheet stays visible instead of being cut off at the canvas edge.
  const PAD = isMobile ? 60 : 140;
  const base = isMobile
    ? { width: 250, height: 210, left: [50, 10], right: [244, 130], top: -30, right0: -10 }
    : { width: 330, height: 270, left: [70, 14], right: [316, 170], top: -36, right0: -36 };
  const neck = {
    width: base.width + PAD * 2, height: base.height + PAD * 2,
    left: [base.left[0] + PAD, base.left[1] + PAD], right: [base.right[0] + PAD, base.right[1] + PAD],
    style: { position: "absolute", top: base.top - PAD, right: base.right0 - PAD, maxWidth: "none", zIndex: 3 },
  };
  return (
    // drop-shadow on the wrapper follows the torn outline (box-shadow would be clipped away)
    <div ref={wrapRef} style={{ position: "relative", filter: "drop-shadow(0 2px 2px rgba(16,9,76,.10)) drop-shadow(0 12px 18px rgba(16,9,76,.12))", transform: "rotate(1.2deg)", ...style }}>
      <FlipCard
        label="Flip the sketches to read their description"
        front={<div style={sheet}><Photo src={sketch.src} alt={sketch.alt} label="Sketches" style={{ width: "100%", height: "auto", mixBlendMode: "multiply" }} /></div>}
        back={<BackNote text={sketch.alt} style={{ ...sheet, background: "#F7F4EA" }} />}
      />
      <Necklace3D {...neck} targetRef={wrapRef} />
    </div>
  );
}

function Closing({ isMobile }) {
  const [ref, seen] = useInView({ threshold: 0.5 });
  const c = CLOSING;
  const body = { margin: "0 0 20px", fontFamily: FONT.body, fontSize: isMobile ? 18 : 21, lineHeight: 1.6, color: INK, maxWidth: "62ch" };
  return (
    <section aria-label="Closing reflection" style={{ padding: isMobile ? "64px 20px 96px" : "120px 64px 160px", maxWidth: 1100, margin: "0 auto", overflowX: "clip" /* The necklace's wide drawing area never makes the page scroll sideways */ }}>
      <h2 ref={ref} style={{ margin: "0 0 36px", fontFamily: FONT.display, fontWeight: 400, fontSize: isMobile ? 30 : 48, lineHeight: 1.15, color: INK }}>
        {c.heading.before}
        <TypedWord word={c.heading.typed} start={seen} />
        {c.heading.after}
      </h2>
      {c.paragraphs.map((t, i) => <p key={i} style={body}>{t}</p>)}

      {/* A little desk of keepsakes: two polaroids and the sketch sheet */}
      <div
        style={{
          marginTop: isMobile ? 48 : 80,
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : "minmax(0, 1fr) minmax(0, 1.5fr)",
          gap: isMobile ? 36 : 40,
          alignItems: "center",
        }}
      >
        <div style={{ position: "relative", display: "flex", flexDirection: isMobile ? "column" : "column", alignItems: "center", gap: isMobile ? 28 : 0 }}>
          {c.photos[0] && <Polaroid photo={c.photos[0]} rotate={-3} width={isMobile ? 320 : 380} />}
          {c.photos[1] && <Polaroid photo={c.photos[1]} rotate={4} width={isMobile ? 220 : 230} style={isMobile ? null : { marginTop: -40, marginLeft: 140, position: "relative", zIndex: 1 }} />}
          {/* Kid Mars, tucked into the pile, overlapping the others a little */}
          {c.photos[2] && <Polaroid photo={c.photos[2]} rotate={-6} width={isMobile ? 280 : 300} style={isMobile ? null : { marginTop: -110, marginLeft: -150, position: "relative", zIndex: 2 }} />}
        </div>
        {c.sketches && <TornSketch sketch={c.sketches} isMobile={isMobile} />}
      </div>
      <p style={{ margin: "28px 0 0", textAlign: "center", fontFamily: FONT.mono, fontSize: 13, color: MUTED }}>Tap a photo or the sketches to flip them over, or give the necklace a wiggle</p>
    </section>
  );
}

// ---------------------------------------------------------------------------
// The whole section
// ---------------------------------------------------------------------------

export default function VerbStudio({ isMobile }) {
  const [ref, seen] = useInView({ threshold: 0.4 });
  return (
    <>
      <section ref={ref} aria-labelledby="ufk-verb" style={{ padding: isMobile ? "80px 20px 40px" : "140px 64px 64px", maxWidth: 1100, margin: "0 auto", textAlign: "center" }}>
        <h2 id="ufk-verb" style={{ margin: "0 0 40px", fontFamily: FONT.display, fontWeight: 400, fontSize: isMobile ? 32 : 56, lineHeight: 1.1, color: INK }}>
          {VERB.heading}
        </h2>
        <p style={{ margin: "0 0 8px", fontFamily: FONT.body, fontSize: 20, color: MUTED }}>{VERB.lead}</p>
        <p style={{ margin: "0 0 4px", fontFamily: FONT.display, fontWeight: 700, fontSize: isMobile ? 48 : 96, lineHeight: 1, color: INK, letterSpacing: "-0.02em" }}>
          {VERB.word}
        </p>
        {VERB.pronunciation && <p style={{ margin: "0 0 20px", fontFamily: FONT.mono, fontSize: 15, color: MUTED }}>{VERB.pronunciation}</p>}
        {VERB.definition ? (
          <Typewriter text={VERB.definition} start={seen} />
        ) : (
          <Placeholder height={90} style={{ margin: "20px auto 0", maxWidth: 640 }}>Dictionary definition<br />TODO(Mars): add VERB.definition in content.js</Placeholder>
        )}
        {VERB.source && <p style={{ margin: "12px 0 0", fontFamily: FONT.mono, fontSize: 12, color: MUTED }}>— {VERB.source}</p>}
      </section>

      {/* The question gets its own scrollytelling beat, photo on the right */}
      <Beat beat={{ id: "communication", text: VERB.question, widget: "photo", photo: VERB.questionPhoto }} isMobile={isMobile} />

      {STUDIOS.map((s) => <Studio key={s.id} studio={s} isMobile={isMobile} />)}

      <Closing isMobile={isMobile} />
    </>
  );
}

export const VERB_CSS = `
.ufk-caret { animation: ufk-caret 1s steps(1) infinite; color: ${INK}; }
@keyframes ufk-caret { 50% { opacity: 0; } }

/* "magic": shimmer the word and burst little stars on hover or focus */
.ufk-sparkle { position: relative; display: inline-block; font-weight: 700; cursor: default; outline-offset: 3px;
  background: linear-gradient(90deg, ${INK} 0%, #8B6CFF 40%, #FF8A5B 60%, ${INK} 100%); background-size: 300% 100%;
  -webkit-background-clip: text; background-clip: text; color: transparent; }
.ufk-sparkle:hover, .ufk-sparkle:focus-visible { animation: ufk-shimmer 1.2s linear infinite; }
@keyframes ufk-shimmer { to { background-position: -300% 0; } }
.ufk-star { position: absolute; left: 50%; top: 50%; font-size: 14px; color: #F2A93B; opacity: 0; pointer-events: none; -webkit-text-fill-color: #F2A93B; }
.ufk-sparkle:hover .ufk-star, .ufk-sparkle:focus-visible .ufk-star { animation: ufk-burst 900ms ease-out infinite; }
.ufk-star.s0 { --dx: -34px; --dy: -26px; } .ufk-star.s1 { --dx: 30px; --dy: -30px; animation-delay: .1s !important; }
.ufk-star.s2 { --dx: 44px; --dy: 6px; animation-delay: .2s !important; } .ufk-star.s3 { --dx: -42px; --dy: 10px; animation-delay: .15s !important; }
.ufk-star.s4 { --dx: 0px; --dy: -40px; animation-delay: .25s !important; color: #8B6CFF; -webkit-text-fill-color: #8B6CFF; }
@keyframes ufk-burst { 0% { opacity: 0; transform: translate(-50%, -50%) scale(.3); } 30% { opacity: 1; } 100% { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1) rotate(90deg); } }

/* Defined phrase: dotted underline says "there's more here"; the bubble sits above the phrase */
.ufk-define { position: relative; text-decoration: underline dotted ${INK}; text-decoration-thickness: 2px;
  text-underline-offset: 4px; cursor: help; outline-offset: 3px; }
.ufk-define-tip { position: absolute; left: 50%; bottom: calc(100% + 10px); transform: translate(-50%, 4px);
  width: max-content; max-width: min(300px, 80vw); padding: 10px 14px; border-radius: 10px;
  background: ${INK}; color: #fff; font-size: 15px; line-height: 1.4; font-weight: 400; text-align: left;
  opacity: 0; pointer-events: none; transition: opacity 150ms, transform 150ms; z-index: 5; }
.ufk-define:hover .ufk-define-tip, .ufk-define:focus .ufk-define-tip { opacity: 1; transform: translate(-50%, 0); }

.ufk-flip:focus-visible { outline: 3px solid ${INK}; outline-offset: 6px; }

.ufk-play { position: absolute; inset: 0; width: 100%; border: none; background: transparent; cursor: pointer;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
  font-family: 'DM Mono', monospace; font-size: 15px; letter-spacing: .08em; text-transform: uppercase; color: ${INK}; }
.ufk-play:hover span:first-child { transform: scale(1.12); }
.ufk-play span:first-child { transition: transform 150ms; }
.ufk-play:focus-visible { outline: 3px solid ${INK}; outline-offset: -8px; }

@media (prefers-reduced-motion: reduce) {
  .ufk-caret, .ufk-sparkle:hover, .ufk-sparkle:hover .ufk-star { animation: none !important; }
  .ufk-define-tip { transition: none; }
}
`;
