// "Entering the Verb Studio": the typed-out dictionary definition, then one
// section per studio project with its playable prototype, then the closing.

import { useEffect, useState } from "react";
import { VERB, STUDIOS, CLOSING } from "./content.js";
import { Placeholder } from "./Bits.jsx";
import { Beat } from "./IntroBeats.jsx";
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
    <p style={{ margin: 0, fontFamily: FONT.mono, fontSize: "clamp(18px, 2.2vw, 26px)", lineHeight: 1.5, color: INK, maxWidth: "40ch" }}>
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
          {studio.paragraphs.map((parts, i) => (
            <p key={i} style={{ margin: "0 0 20px", fontFamily: FONT.body, fontSize: isMobile ? 18 : 21, lineHeight: 1.6, color: INK, maxWidth: "62ch" }}>
              <RichText parts={parts} />
            </p>
          ))}
        </div>
      )}

      <Embed embed={studio.embed} accent={accent} isMobile={isMobile} />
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
      <section ref={ref} aria-labelledby="ufk-verb" style={{ padding: isMobile ? "80px 20px 40px" : "140px 64px 64px", maxWidth: 1100, margin: "0 auto" }}>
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
          <Placeholder height={90} style={{ marginTop: 20, maxWidth: 640 }}>Dictionary definition<br />TODO(Mars): add VERB.definition in content.js</Placeholder>
        )}
        {VERB.source && <p style={{ margin: "12px 0 0", fontFamily: FONT.mono, fontSize: 12, color: MUTED }}>— {VERB.source}</p>}
      </section>

      {/* The question gets its own scrollytelling beat, photo on the right */}
      <Beat beat={{ id: "communication", text: VERB.question, widget: "photo", photo: VERB.questionPhoto }} isMobile={isMobile} />

      {STUDIOS.map((s) => <Studio key={s.id} studio={s} isMobile={isMobile} />)}

      {/* Closing: Mars's own take */}
      <section aria-label="Closing reflection" style={{ padding: isMobile ? "64px 20px 96px" : "120px 64px 160px", maxWidth: 900, margin: "0 auto" }}>
        {CLOSING.paragraphs.length === 0 ? (
          <Placeholder height={220}>Closing: your own take<br />TODO(Mars): write CLOSING in content.js</Placeholder>
        ) : (
          <>
            {CLOSING.heading && (
              <h2 style={{ margin: "0 0 28px", fontFamily: FONT.display, fontWeight: 400, fontSize: isMobile ? 30 : 48, lineHeight: 1.15, color: INK }}>{CLOSING.heading}</h2>
            )}
            {CLOSING.paragraphs.map((t, i) => (
              <p key={i} style={{ margin: "0 0 20px", fontFamily: FONT.body, fontSize: isMobile ? 18 : 21, lineHeight: 1.6, color: INK, maxWidth: "62ch" }}>{t}</p>
            ))}
          </>
        )}
      </section>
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
