// The developmental-stage timeline and the detail view each stage opens into.
//
// Timeline: a slider (or click a stage name) picks a stage. The card shows a
// photo of kid Mars with three little annotations and an EXPLORE button.
// Detail: photo + stage name + ages on the left; on the right, pill tabs for
// Cognitive / Physical / Socioemotional, each listing "what kids are like →
// what that means for design," with an animated icon per point.

import { useEffect, useRef, useState } from "react";
import { STAGES, TABS, STAGES_LEAD } from "./content.js";
import { Icon } from "./Icons.jsx";
import { Photo, Placeholder } from "./Bits.jsx";
import { useInView, useReducedMotion } from "./hooks.js";
import { INK, MUTED, RULE, ACCENT, FONT, PAPER } from "./look.js";

// ---------------------------------------------------------------------------
// Timeline
// ---------------------------------------------------------------------------

export default function Stages({ isMobile }) {
  const [index, setIndex] = useState(0); // Which stage the slider is on
  const [openId, setOpenId] = useState(null); // Which stage's detail view is open, if any
  const stage = STAGES[index];
  const [ref, seen] = useInView({ threshold: 0.25 });
  const exploreRefs = useRef({}); // So focus can go back to the right EXPLORE button on close

  return (
    <section
      ref={ref}
      aria-labelledby="ufk-stages-lead"
      style={{ padding: isMobile ? "64px 20px" : "96px 64px", maxWidth: 1200, margin: "0 auto" }}
    >
      <h2
        id="ufk-stages-lead"
        style={{
          margin: "0 auto 48px", // Centered block
          fontFamily: FONT.display,
          fontWeight: 400,
          fontSize: isMobile ? 28 : 36,
          lineHeight: 1.2,
          color: INK,
          maxWidth: "24ch",
          textAlign: "center",
          opacity: seen ? 1 : 0,
          transition: "opacity 700ms ease",
        }}
      >
        {STAGES_LEAD}
      </h2>

      {isMobile ? (
        // ---- Phones: a vertical timeline. All three stages stacked on a line,
        //      so stage names can be big instead of squeezed into one row. ----
        <ol style={{ listStyle: "none", margin: 0, padding: 0, position: "relative" }}>
          {/* The vertical line the stops sit on */}
          <span aria-hidden="true" style={{ position: "absolute", left: 11, top: 8, bottom: 8, width: 4, borderRadius: 2, background: INK }} />
          {STAGES.map((s) => (
            <li key={s.id} style={{ "--accent": ACCENT[s.id], position: "relative", paddingLeft: 44, marginBottom: 64 }}>
              {/* The stop: a dot in the stage color */}
              <span aria-hidden="true" style={{ position: "absolute", left: 0, top: 6, width: 26, height: 26, borderRadius: 999, background: ACCENT[s.id], border: `3px solid ${INK}`, boxSizing: "border-box" }} />
              <StageCard
                stage={s}
                isMobile
                onExplore={() => setOpenId(s.id)}
                buttonRef={(el) => { exploreRefs.current[s.id] = el; }}
              />
            </li>
          ))}
        </ol>
      ) : (
        <>
          {/* ---- Desktop: three stops on a line, with a real range slider on top ---- */}
          <div style={{ position: "relative", margin: "0 auto 40px", maxWidth: 820 }}>
            {/* Stage names above the stops. Clicking one jumps the slider there. */}
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${STAGES.length}, 1fr)`, marginTop: 8 }}>
              {STAGES.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-pressed={i === index}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "8px 4px",
                    textAlign: i === 0 ? "left" : i === STAGES.length - 1 ? "right" : "center",
                    fontFamily: FONT.mono,
                    fontSize: 13,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: i === index ? INK : MUTED,
                    fontWeight: i === index ? 500 : 400,
                  }}
                >
                  {s.name}
                  <br />
                  <span style={{ textTransform: "none", letterSpacing: 0 }}>{s.ages}</span>
                </button>
              ))}
            </div>
            {/* The slider itself. Styled in STAGES_CSS so the thumb takes the stage color.
                Empty circles mark the other stops; clicks pass through them to the slider. */}
            <div style={{ position: "relative", marginTop: 8 }}>
            {STAGES.map((s, i) => i !== index && (
              <span
                key={s.id}
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: "50%",
                  left: `calc(14px + (100% - 28px) * ${i / (STAGES.length - 1)})`, // Same spot the thumb sits on for this stop
                  width: 28, // Same size as the slider thumb
                  height: 28,
                  transform: "translate(-50%, -50%)",
                  borderRadius: "50%",
                  background: "#FFFFFF",
                  border: `3px solid ${INK}`,
                  boxSizing: "border-box",
                  pointerEvents: "none",
                  zIndex: 1,
                }}
              />
            ))}
            <input
              className="ufk-slider"
              type="range"
              min={0}
              max={STAGES.length - 1}
              step={1}
              value={index}
              onChange={(e) => setIndex(Number(e.target.value))}
              aria-label="Developmental stage"
              aria-valuetext={`${stage.name}, ${stage.ages}`} // Screen readers hear the name, not "1"
              style={{ "--accent": ACCENT[stage.id], width: "100%", display: "block", margin: 0, position: "relative" }}
            />
            </div>
          </div>

          {/* ---- The card for the chosen stage ---- */}
          <StageCard
            key={stage.id} // Remount on change so the entrance animation replays
            stage={stage}
            isMobile={false}
            onExplore={() => setOpenId(stage.id)}
            buttonRef={(el) => { exploreRefs.current[stage.id] = el; }}
          />
        </>
      )}

      {openId && (
        <StageDetail
          stage={STAGES.find((s) => s.id === openId)}
          isMobile={isMobile}
          onClose={() => {
            const id = openId;
            setOpenId(null);
            // Put keyboard focus back where it was before the detail opened.
            requestAnimationFrame(() => exploreRefs.current[id]?.focus());
          }}
        />
      )}
    </section>
  );
}

// A photo in a white polaroid frame with a strip of stage-colored tape.
// Used on the timeline cards and in the stage detail view.
function Polaroid({ stage, width, height, tilt = -2 }) {
  return (
    <div style={{ position: "relative", padding: 12, paddingBottom: 40, background: "#fff", boxShadow: "0 10px 30px rgba(16,9,76,.14)", transform: `rotate(${tilt}deg)`, width: "fit-content" }}>
      {/* The tape: a translucent strip of the stage color across the top edge */}
      <span aria-hidden="true" style={{ position: "absolute", top: -10, left: "38%", width: 80, height: 22, background: ACCENT[stage.id], opacity: 0.55, transform: "rotate(4deg)" }} />
      <Photo src={stage.photo.src} alt={stage.photo.alt} position={stage.photo.position} label={`Kid me · ${stage.name}`} style={{ width, height, maxWidth: "100%" }} />
    </div>
  );
}

// The photo, the stage name and ages, and EXPLORE.
function StageCard({ stage, isMobile, onExplore, buttonRef }) {
  const accent = ACCENT[stage.id];
  return (
    <div
      className="is-live ufk-card-in" // is-live = icons animate; ufk-card-in = slide-in entrance
      style={{
        "--accent": accent,
        display: "grid",
        gridTemplateColumns: isMobile ? "1fr" : "minmax(0, 360px) 1fr",
        gap: isMobile ? 20 : 48,
        alignItems: "center",
        maxWidth: 900,
        margin: "0 auto",
      }}
    >
      {/* On phones the name comes first, big, right beside its dot on the line */}
      {isMobile && <StageName stage={stage} isMobile />}

      <div style={{ justifySelf: isMobile ? "start" : "center" }}>
        <Polaroid stage={stage} width={isMobile ? 240 : 320} height={isMobile ? 280 : 360} />
      </div>

      <div>
        {!isMobile && <StageName stage={stage} />}
        {/* Photo annotations, only if any are written in content.js */}
        {stage.notes.length > 0 && (
          <ul style={{ listStyle: "none", margin: "0 0 28px", padding: 0, display: "grid", gap: 16 }}>
            {stage.notes.map((n) => (
              <li key={n.text} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT.hand, fontSize: isMobile ? 26 : 30, lineHeight: 1.05, color: INK }}>
                <Icon name={n.icon} size={40} />
                {n.text}
              </li>
            ))}
          </ul>
        )}
        <button
          ref={buttonRef}
          type="button"
          onClick={onExplore}
          className="ufk-explore"
          style={{ "--accent": accent }}
          aria-label={`Explore ${stage.name}`} // Several EXPLORE buttons on phones; say which one
        >
          Explore
        </button>
      </div>
    </div>
  );
}

// Stage name + ages heading on the cards.
function StageName({ stage, isMobile }) {
  return (
    <div style={{ marginBottom: isMobile ? 0 : 24 }}>
      <h3 style={{ margin: 0, fontFamily: FONT.display, fontWeight: 500, fontSize: isMobile ? 32 : 40, lineHeight: 1.1, color: INK }}>{stage.name}</h3>
      <p style={{ margin: "6px 0 0", fontFamily: FONT.mono, fontSize: isMobile ? 18 : 16, color: MUTED }}>{stage.ages}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Detail view (a full-screen dialog)
// ---------------------------------------------------------------------------

function StageDetail({ stage, isMobile, onClose }) {
  const [tab, setTab] = useState("cognitive"); // Cognitive is the default tab
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const accent = ACCENT[stage.id];
  const pairs = stage.tabs[tab] || [];

  // On open: focus the close button, lock page scroll, and close on Escape.
  useEffect(() => {
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // The page behind shouldn't scroll
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      // Keep Tab inside the dialog (a simple focus trap).
      if (e.key === "Tab" && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll("button, [href], [tabindex]:not([tabindex='-1'])");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  // Arrow keys move between tabs, the way tab lists are expected to behave.
  const onTabKey = (e) => {
    const i = TABS.findIndex((t) => t.id === tab);
    let next = null;
    if (e.key === "ArrowRight") next = TABS[(i + 1) % TABS.length];
    if (e.key === "ArrowLeft") next = TABS[(i - 1 + TABS.length) % TABS.length];
    if (next) {
      e.preventDefault();
      setTab(next.id);
      document.getElementById(`ufk-tab-${next.id}`)?.focus();
    }
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ufk-detail-title"
      className="ufk-detail-in"
      style={{
        "--accent": accent,
        position: "fixed",
        inset: 0,
        zIndex: 100,
        background: PAPER,
        overflowY: "auto", // The dialog itself scrolls; the grid lives in the inner div
      }}
    >
      {/* Close / back. Top-right, big target. */}
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close and go back to the timeline"
        style={{
          position: "fixed",
          top: 16,
          right: 16,
          zIndex: 2,
          width: 48,
          height: 48,
          borderRadius: 999,
          border: `2px solid ${INK}`,
          background: "#fff",
          fontSize: 22,
          lineHeight: 1,
          cursor: "pointer",
          color: INK,
        }}
      >
        ×
      </button>

      {/* Inner layout. Kept separate from the scrolling box so the grid rows
          grow with their content instead of being squeezed to screen height. */}
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "minmax(280px, 38%) 1fr", minHeight: "100%" }}>
      {/* ---- Left: photo, stage name, ages ---- */}
      <aside
        style={{
          background: `color-mix(in srgb, ${accent} 16%, white)`, // A wash of the stage color
          padding: isMobile ? "72px 20px 32px" : "96px 48px",
          display: "flex",
          flexDirection: "column",
          gap: 24,
          alignItems: isMobile ? "center" : "flex-start",
          position: isMobile ? "static" : "sticky",
          top: 0,
          alignSelf: "start",
          minHeight: isMobile ? 0 : "100vh",
        }}
      >
        {/* Same taped polaroid as the timeline card */}
        <Polaroid stage={stage} width={isMobile ? 220 : 320} height={isMobile ? 250 : 360} tilt={-3} />
        <div>
          <h2 id="ufk-detail-title" style={{ margin: 0, fontFamily: FONT.display, fontWeight: 500, fontSize: isMobile ? 32 : 44, lineHeight: 1.1, color: INK }}>
            {stage.name}
          </h2>
          <p style={{ margin: "8px 0 0", fontFamily: FONT.mono, fontSize: 16, color: MUTED }}>{stage.ages}</p>
        </div>
      </aside>

      {/* ---- Right: tabs and the paired points ---- */}
      <div style={{ padding: isMobile ? "24px 20px 64px" : "96px 64px 96px 48px" }}>
        <div role="tablist" aria-label="Kinds of development" onKeyDown={onTabKey} style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 32 }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              id={`ufk-tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={t.id === tab}
              aria-controls="ufk-tabpanel"
              tabIndex={t.id === tab ? 0 : -1} // Only the active tab is in the Tab order; arrows move between them
              onClick={() => setTab(t.id)}
              className="ufk-pill"
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* One-line hint so people know the cards turn over */}
        {pairs.length > 0 && (
          <p style={{ margin: "0 0 16px", fontFamily: FONT.mono, fontSize: 13, color: MUTED }}>Tap a card to flip it ↻</p>
        )}

        <div id="ufk-tabpanel" role="tabpanel" aria-labelledby={`ufk-tab-${tab}`}>
          {pairs.length === 0 ? (
            <Placeholder height={240}>
              {stage.name} · {TABS.find((t) => t.id === tab).label}
              <br />
              TODO(Mars): fill this tab in content.js
            </Placeholder>
          ) : (
            // A grid of flip cards: one column on phones, two on wider screens.
            <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>
              {pairs.map((p, i) => (
                <FlipCard key={`${tab}-${i}`} pair={p} index={i} tabLabel={TABS.find((t) => t.id === tab).label} />
              ))}
            </ol>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}

// One flip card. Front: big animated icon + the developmental consideration.
// Back (tap, click, Enter or Space): the matching design consideration.
// Front and back sit in the same grid cell, so the card is always as tall as
// its longer side and never jumps in size when it turns over.
function FlipCard({ pair, index, tabLabel }) {
  const [flipped, setFlipped] = useState(false); // Which side is showing
  const reduced = useReducedMotion();
  const delay = reduced ? 0 : index * 80; // Cards cascade in, one after another
  const designs = pair.design == null ? [] : [].concat(pair.design); // [].concat turns one string into a one-item list

  // Shared look for both faces.
  const face = {
    gridArea: "1 / 1", // Both faces stack in the same cell
    backfaceVisibility: "hidden", // Hide whichever face is turned away
    WebkitBackfaceVisibility: "hidden",
    borderRadius: 18,
    padding: 24,
    display: "flex",
    flexDirection: "column",
    gap: 16,
    minHeight: 280,
    boxSizing: "border-box",
  };

  return (
    <li className="is-live ufk-row-in" style={{ animationDelay: `${delay}ms`, perspective: 1200, display: "grid" /* lets the card fill the row's height */ }}>
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped} // Screen readers hear "pressed" when the design side is showing
        aria-label={flipped ? undefined : `${pair.term ? pair.term + ": " : ""}${pair.kid}. Flip to see the design consideration.`}
        className={`ufk-flip${flipped ? " is-flipped" : ""}`}
        style={{ display: "grid", width: "100%", height: "100%", padding: 0, border: "none", background: "none", textAlign: "left", cursor: "pointer", font: "inherit", color: INK }}
      >
        {/* ---- Front: what kids at this stage are like ---- */}
        <span aria-hidden={flipped} style={{ ...face, background: "#fff", border: `2px solid ${INK}`, boxShadow: `0 4px 0 ${INK}` }}>
          <Icon name={pair.icon} size={88} />
          <span style={{ fontFamily: FONT.body, fontSize: 19, lineHeight: 1.45 }}>
            {/* Optional bold term in front, e.g. "Abstract reasoning" */}
            {pair.term && <strong style={{ display: "block", fontFamily: FONT.display, fontWeight: 500, fontSize: 24, lineHeight: 1.2, marginBottom: 6 }}>{pair.term}</strong>}
            {pair.kid}
          </span>
          <span aria-hidden="true" style={{ marginTop: "auto", alignSelf: "flex-end", fontSize: 22, color: MUTED }}>↻</span>
        </span>

        {/* ---- Back: the design consideration, in the stage color ---- */}
        <span
          aria-hidden={!flipped}
          style={{ ...face, transform: "rotateY(180deg)", background: "color-mix(in srgb, var(--accent) 16%, white)" /* Pastel stage wash, like the Explore buttons */, border: `2px solid ${INK}`, boxShadow: `0 4px 0 ${INK}`, justifyContent: "center" }}
        >
          <span style={{ fontFamily: FONT.mono, fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase" }}>{tabLabel} Consideration in Design</span>
          {designs.length === 0 ? (
            <Placeholder height={120} style={{ background: "rgba(255,255,255,.6)" }}>TODO(Mars): design line</Placeholder>
          ) : (
            designs.map((line) => (
              <span key={line} style={{ display: "flex", gap: 12, alignItems: "baseline", fontFamily: FONT.body, fontSize: 21, lineHeight: 1.4, fontWeight: 500 }}>
                <span aria-hidden="true" className="ufk-spark">✦</span>
                <span>{line}</span>
              </span>
            ))
          )}
          <span aria-hidden="true" style={{ marginTop: "auto", alignSelf: "flex-end", fontSize: 22 }}>↻</span>
        </span>
      </button>
    </li>
  );
}

// Styles for the slider, pills, buttons and entrance animations.
export const STAGES_CSS = `
.ufk-slider { -webkit-appearance: none; appearance: none; height: 28px; background: transparent; cursor: pointer; }
.ufk-slider::-webkit-slider-runnable-track { height: 4px; background: ${INK}; border-radius: 2px; }
.ufk-slider::-moz-range-track { height: 4px; background: ${INK}; border-radius: 2px; }
.ufk-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 28px; height: 28px; margin-top: -12px; border-radius: 50%; background: var(--accent); border: 3px solid ${INK}; transition: background 300ms; }
.ufk-slider::-moz-range-thumb { width: 22px; height: 22px; box-sizing: content-box; border-radius: 50%; background: var(--accent); border: 3px solid ${INK}; }
.ufk-slider:focus-visible { outline: 3px solid var(--accent); outline-offset: 6px; border-radius: 4px; }

.ufk-explore {
  font-family: 'DM Mono', monospace; font-size: 15px; letter-spacing: .08em; text-transform: uppercase;
  color: ${INK}; background: color-mix(in srgb, var(--accent) 16%, white); /* Same pastel wash as behind the stage photo */
  border: 2px solid ${INK}; border-radius: 999px;
  padding: 14px 24px; cursor: pointer; box-shadow: 0 4px 0 ${INK}; transition: transform 120ms, box-shadow 120ms;
}
.ufk-explore:hover { transform: translateY(-2px); box-shadow: 0 6px 0 ${INK}; }
.ufk-explore:active { transform: translateY(3px); box-shadow: 0 1px 0 ${INK}; }

.ufk-pill {
  font-family: 'DM Sans', sans-serif; font-size: 16px; font-weight: 500; color: ${INK};
  background: #fff; border: 2px solid ${INK}; border-radius: 999px; padding: 10px 20px; cursor: pointer;
  transition: background 150ms;
}
/* Selected tab: the stage's pastel wash, plus bold text and a raised navy edge so it doesn't rely on color alone */
.ufk-pill[aria-selected="true"] { background: color-mix(in srgb, var(--accent) 16%, white); font-weight: 700; box-shadow: 0 3px 0 ${INK}; }
.ufk-pill:focus-visible, .ufk-explore:focus-visible { outline: 3px solid ${INK}; outline-offset: 3px; }

.ufk-card-in { animation: ufk-card 500ms ease-out; }
@keyframes ufk-card { from { opacity: 0; transform: translateX(24px); } }
.ufk-detail-in { animation: ufk-detail 320ms ease-out; }
@keyframes ufk-detail { from { opacity: 0; transform: scale(.98); } }
.ufk-row-in { animation: ufk-row 450ms ease-out both; }
@keyframes ufk-row { from { opacity: 0; transform: translateX(-16px); } }
/* Flip cards: the button turns over in 3D; its faces hide their backs. */
.ufk-flip { transform-style: preserve-3d; transition: transform 600ms cubic-bezier(.3,1.3,.5,1); }
.ufk-flip.is-flipped { transform: rotateY(180deg); }
.ufk-flip:hover:not(.is-flipped) { transform: rotateY(-8deg); } /* A little peek on hover */
.ufk-flip:focus-visible { outline: 3px solid ${INK}; outline-offset: 4px; border-radius: 18px; }
.ufk-spark { color: ${INK}; font-size: 20px; display: inline-block; }
.is-live:hover .ufk-spark { animation: ufk-twinkle 900ms ease-in-out infinite; }
@keyframes ufk-twinkle { 50% { transform: rotate(45deg) scale(1.3); } }

@media (prefers-reduced-motion: reduce) {
  .ufk-card-in, .ufk-detail-in, .ufk-row-in, .is-live:hover .ufk-spark { animation: none !important; }
  /* No spinning: the card just swaps sides instantly */
  .ufk-flip { transition: none; }
  .ufk-flip:hover:not(.is-flipped) { transform: none; }
}
`;
