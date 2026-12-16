// The information architecture stepper on the Nutrition Source case study.
// Same pattern as "The Process" on FranksRooms: labels over circles, then a card
// with the clip, its text, and the previous / pause / next buttons. Each step plays one short silent clip.
import { useEffect, useRef, useState } from "react";
import { C, F, DM_SANS_OPSZ, usePrefersReducedMotion } from "./tnsShared.jsx";
import { tsSize, tsLead } from "./typeScale.js";

const LIME50 = "#F8FFB7"; // pale lime for the circles you're not on (same as FranksRooms)
const MILK = "#FFFDFA"; // card background (same as FranksRooms)
const BTN = "/franksrooms/process"; // the lime button artwork both steppers share
const CLIPS = "/tns/v2/ia"; // folder holding step-1.mp4 … step-6.mp4, plus a .jpg of each last frame

// One entry per step: [label over the circle, text under the clip].
// To change the copy, edit the second string. The order here matches the clip numbers.
const STEPS = [
  ["Where we were", // step-1
    "The header had just four links, so most of the site’s content was out of sight. Everything else lived in a long, flat menu you only reached by scrolling or clicking deeper."],
  ["How we got there", // step-2
    "Participants sorted page titles into groups, which gave us six clusters. A pilot with 3 people and an official study with 6 then tested whether people could find things."],
  ["What moved", // step-3
    "Added Sugar moved in with food, and Water with drinks. Sleep, stress and aging joined the health conditions, and Sustainability got its own section. General diet guidance now comes before disease topics."],
  ["What we renamed", // step-4
    "Broad labels that could fit anywhere were the hardest to use, so we made the category names more specific and rewrote many of the page titles."],
  ["What we consolidated", // step-5
    "After testing, we had seven sections. We put three of them in one menu, Explore More, and recommended moving the food trivia into What Should I Eat? We also renamed the diet section."],
  ["Where we landed", // step-6
    "We went from four header links and a buried menu to six main links."],
];

// True while at least 35% of the element is on screen.
function useOnScreen(ref) {
  const [on, setOn] = useState(false); // starts false, so nothing plays before you scroll to it
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.intersectionRatio >= 0.35), { threshold: [0, 0.35] }); // watch the 35% line
    io.observe(ref.current); // start watching
    return () => io.disconnect(); // stop watching when the page closes
  }, [ref]);
  return on;
}

export default function IaStepper({ isMobile }) {
  const [step, setStep] = useState(0); // which step is open (0–5)
  const [playing, setPlaying] = useState(false); // is the clip moving right now?
  const [ended, setEnded] = useState(false); // has the clip reached its last frame?
  const held = useRef(false); // true after someone presses pause, so scrolling doesn't restart it
  const videoRef = useRef(null); // the <video> on screen
  const cardRef = useRef(null); // the card, used to tell if it's on screen
  const onScreen = useOnScreen(cardRef); // play only while visible
  const reduced = usePrefersReducedMotion(); // true if the visitor's device asks for less motion
  const last = STEPS.length - 1; // index of the final step

  // Open step k, staying between the first and last step.
  const go = (k) => {
    const next = Math.max(0, Math.min(last, k)); // clamp to 0–5
    if (next === step) return; // already there
    held.current = false; // a new step is allowed to play
    setPlaying(false); // the new clip hasn't started yet
    setEnded(false); // and hasn't finished either
    setStep(next); // swap the clip and the text
  };

  // Play the open step when it's on screen; pause it when it scrolls away.
  useEffect(() => {
    const v = videoRef.current; // the current clip
    if (!onScreen) v.pause(); // off screen: stop
    else if (!reduced && !held.current && !v.ended) v.play().catch(() => {}); // on screen: play (ignore browsers that block it)
  }, [step, onScreen, reduced]);

  // The middle button: pause, play, or replay from the start.
  const toggle = () => {
    const v = videoRef.current;
    if (!v.paused) { held.current = true; v.pause(); return; } // it was moving, so pause
    held.current = false; // the visitor asked for motion
    v.play().catch(() => {}); // plays on, or starts over if it had finished
  };

  // Full screen, so phone visitors can read the small text in the clip.
  const fullScreen = () => {
    const v = videoRef.current;
    if (v.requestFullscreen) v.requestFullscreen().catch(() => {}); // most browsers
    else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); // iPhone Safari
  };

  const dot = isMobile ? 36 : 57; // circle size, as on FranksRooms
  const mono = { margin: 0, fontFamily: F.mono, fontWeight: 400, color: C.navy, textTransform: "uppercase" }; // label style
  const bare = { all: "unset", boxSizing: "border-box", cursor: "pointer" }; // removes the browser's button look

  // A round lime button: art = which drawing, flip = mirror it, off = disabled.
  const round = (label, art, onClick, { off = false, flip = false } = {}) => (
    <button type="button" className="ia-btn" aria-label={label} disabled={off} onClick={onClick}
      style={{ ...bare, cursor: off ? "default" : "pointer", opacity: off ? 0.35 : 1, width: 50, height: 50, borderRadius: "50%", transition: "opacity 200ms ease" }}>
      <img src={`${BTN}/${art}.svg`} alt="" width={50} height={50} style={{ display: "block", transform: flip ? "scaleX(-1)" : "none" }} />
    </button>
  );

  return (
    <div role="group" aria-label="How the navigation changed, in six steps" style={{ display: "flex", flexDirection: "column", gap: isMobile ? 24 : 32, width: "100%" }}>
      {/* "all: unset" also removes the keyboard focus ring, so put one back */}
      <style>{`.ia-btn:focus-visible { outline: 3px solid ${C.navy} !important; outline-offset: 4px; }`}</style>

      {/* Stepper: labels over circles, joined by one line. Every column is a button. */}
      <div style={{ position: "relative" }}>
        {/* The line runs from the middle of the first circle to the middle of the last (each column is 1/6 wide) */}
        <div aria-hidden="true" style={{ position: "absolute", left: `${50 / STEPS.length}%`, right: `${50 / STEPS.length}%`, bottom: dot / 2, height: 1, background: C.navy }} />
        <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", alignItems: "flex-end", position: "relative" }}>
          {STEPS.map(([label], k) => {
            const on = k === step; // is this the open step?
            return (
              <li key={label} style={{ flex: "1 1 0", minWidth: 0 }}>
                <button type="button" className="ia-btn" onClick={() => go(k)}
                  aria-label={`Step ${k + 1}: ${label}`} // what a screen reader says
                  aria-current={on ? "step" : undefined} // marks the open step
                  aria-controls="ia-panel" // points to the card below
                  style={{ ...bare, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                  {/* Phones have no room for six labels, so they show numbers, and the open label sits in the card */}
                  <span style={{ ...mono, textAlign: "center", fontSize: isMobile ? 14 : 18, lineHeight: 1.25, maxWidth: 150 }}>{isMobile ? k + 1 : label}</span>
                  {/* Lime when open, pale lime otherwise; the thick right border is the offset shadow */}
                  <span style={{ width: dot, height: dot, borderRadius: "50%", boxSizing: "border-box", background: on ? C.lime100 : LIME50, border: `0.5px solid ${C.navy}`, borderRightWidth: 3, transition: "background 200ms ease" }} />
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* The card: clip on top, text underneath */}
      <div id="ia-panel" ref={cardRef} style={{ background: MILK, border: `0.5px solid ${C.navy}`, borderRadius: 18, overflow: "hidden" }}>
        {/* key={step} loads a fresh clip for every step. It stops on its last frame, so there's time to read. */}
        <video
          key={step}
          ref={videoRef}
          src={`${CLIPS}/step-${step + 1}.mp4`}
          poster={reduced ? `${CLIPS}/step-${step + 1}.jpg` : undefined} // less motion: show the finished frame instead
          muted
          playsInline // stops iPhones from jumping to full screen
          preload="auto"
          onPlay={() => { setPlaying(true); setEnded(false); }} // keeps the button in sync
          onPause={() => setPlaying(false)}
          onEnded={() => { setPlaying(false); setEnded(true); }} // shows the replay button
          aria-label={`Animation, step ${step + 1}: ${STEPS[step][0]}`}
          style={{ display: "block", width: "100%", aspectRatio: "16 / 9", background: C.sand50 }}
        />
        {/* Bottom strip of the card: text on the left, controls on the right (stacked on phones) */}
        <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: "center", gap: isMobile ? 20 : 48, borderTop: `0.5px solid ${C.navy}`, padding: isMobile ? "20px" : "28px 48px 28px 60px" }}>
          {/* All six texts share one grid cell, so the card keeps one height and nothing jumps.
              aria-live reads the new text out when the step changes. */}
          <div aria-live="polite" style={{ display: "grid", flex: isMobile ? "none" : "1 1 0", minWidth: 0 }}>
            {STEPS.map(([label, copy], k) => (
              <div key={label} aria-hidden={k !== step} style={{ gridArea: "1 / 1", visibility: k === step ? "visible" : "hidden", display: "flex", flexDirection: "column", gap: 10 }}>
                {/* Phones only: on desktop the title already shows over the circle and in the clip */}
                {isMobile && <h3 style={{ ...mono, fontSize: tsSize("h3"), lineHeight: tsLead("h3"), letterSpacing: "0.1em" }}>{k + 1}. {label}</h3>}
                <p style={{ margin: 0, fontFamily: F.sans, color: C.navy, fontSize: tsSize(isMobile ? "medium" : "body"), lineHeight: 1.4, maxWidth: "44.5rem", textWrap: "pretty", ...DM_SANS_OPSZ }}>{copy}</p>
              </div>
            ))}
          </div>
          {/* Previous, play / pause / replay, next. The ends are dimmed and switched off.
              flex: "none" keeps them full size, so the text takes whatever room is left. */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, flex: "none" }}>
            <div style={{ display: "flex", gap: 22.5 }}>
              {round("Previous step", "arrow-prev", () => go(step - 1), { off: step === 0 })}
              {round(playing ? "Pause" : ended ? "Replay" : "Play", `btn-${playing ? "pause" : ended ? "replay" : "play"}`, toggle)}
              {/* the "next" artwork is the "prev" one mirrored, so flip it back */}
              {round("Next step", "arrow-next", () => go(step + 1), { off: step === last, flip: true })}
            </div>
            <button type="button" className="ia-btn" onClick={fullScreen} style={{ ...bare, ...mono, fontSize: 14, letterSpacing: "0.1em", textDecoration: "underline", textUnderlineOffset: 4, padding: "6px 4px" }}>
              View full screen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
