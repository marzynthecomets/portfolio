// Small animated line icons for the stage detail view.
// Each icon is a 48×48 SVG drawn in navy with one accent color.
// The accent comes from the CSS variable --accent, set per stage, so the same
// icon picks up coral, green or violet depending on which stage it's in.
//
// Animations are plain CSS keyframes (in ICON_CSS below). Each icon gives one
// part the class "a-<name>", and that part moves. Movement is off when the
// visitor's system asks for reduced motion (the @media rule at the bottom).

const S = "#10094C"; // Navy stroke, shared with the rest of the site
const A = "var(--accent)"; // Stage accent color

// Shared stroke settings so every icon has the same line weight.
const line = { fill: "none", stroke: S, strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" };

// ---------------------------------------------------------------------------
// Icon drawings. Keep each one simple: 2–5 shapes, one animated part.
// ---------------------------------------------------------------------------
const DRAW = {
  // A speaker with sound waves that pulse outward.
  speaker: (
    <>
      <path d="M8 19h7l9-7v24l-9-7H8z" {...line} fill={A} />
      <path className="a-wave" d="M30 18c3 3 3 9 0 12M35 14c5 5 5 15 0 20" {...line} />
    </>
  ),
  // A fingertip tapping, with a ring that pops on each tap.
  tap: (
    <>
      <circle className="a-ring" cx="24" cy="16" r="6" fill="none" stroke={A} strokeWidth="2.5" />
      <path className="a-press" d="M20 40V18a4 4 0 0 1 8 0v10l6 2a4 4 0 0 1 3 4v6" {...line} />
    </>
  ),
  // Two kids side by side, each bobbing on their own beat.
  parallel: (
    <>
      <g className="a-bob"><circle cx="15" cy="16" r="5" {...line} fill={A} /><path d="M8 40c0-8 3-14 7-14s7 6 7 14" {...line} /></g>
      <g className="a-bob2"><circle cx="33" cy="16" r="5" {...line} /><path d="M26 40c0-8 3-14 7-14s7 6 7 14" {...line} /></g>
    </>
  ),
  // A star turning into a picture card: one thing standing for another.
  symbol: (
    <>
      <rect x="6" y="10" width="20" height="28" rx="3" {...line} />
      <path className="a-spin" d="M37 14l2.5 5 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.5-.8z" {...line} fill={A} style={{ transformOrigin: "37px 22px" }} />
      <path d="M11 30l5-6 5 6" {...line} />
    </>
  ),
  // A tiny box that only holds a few dots: small working memory.
  memory: (
    <>
      <rect x="10" y="12" width="28" height="24" rx="4" {...line} />
      <circle className="a-blink" cx="18" cy="24" r="3" fill={A} />
      <circle className="a-blink2" cx="24" cy="24" r="3" fill={A} />
      <circle className="a-blink3" cx="30" cy="24" r="3" fill={S} />
    </>
  ),
  // Ripples spreading from a tap point: immediate feedback.
  ripple: (
    <>
      <circle cx="24" cy="24" r="4" fill={A} />
      <circle className="a-ripple" cx="24" cy="24" r="10" fill="none" stroke={S} strokeWidth="2.5" />
      <circle className="a-ripple2" cx="24" cy="24" r="10" fill="none" stroke={S} strokeWidth="2.5" />
    </>
  ),
  // A compass with a wandering needle: discovery.
  compass: (
    <>
      <circle cx="24" cy="24" r="16" {...line} />
      <path className="a-wander" d="M24 12l4 12-4 12-4-12z" fill={A} stroke={S} strokeWidth="2" strokeLinejoin="round" style={{ transformOrigin: "24px 24px" }} />
    </>
  ),
  // A circular "undo" arrow that rewinds.
  undo: (
    <>
      <g className="a-rewind" style={{ transformOrigin: "24px 26px" }}>
        <path d="M14 18h14a9 9 0 0 1 0 18H18" {...line} />
        <path d="M19 12l-6 6 6 6" {...line} stroke={A} />
      </g>
    </>
  ),
  // A big fingertip pressing a big button.
  fingertip: (
    <>
      <rect x="8" y="28" width="32" height="12" rx="6" {...line} fill={A} />
      <path className="a-press" d="M24 26V10" {...line} strokeWidth="7" />
    </>
  ),
  // A stack of blocks that wobbles: clumsy but upright.
  wobble: (
    <g className="a-wobble" style={{ transformOrigin: "24px 42px" }}>
      <rect x="14" y="30" width="20" height="10" rx="2" {...line} />
      <rect x="17" y="20" width="14" height="10" rx="2" {...line} fill={A} />
      <rect x="20" y="10" width="8" height="10" rx="2" {...line} />
    </g>
  ),
  // A target with a dot that drifts around the bullseye.
  target: (
    <>
      <circle cx="24" cy="24" r="16" {...line} />
      <circle cx="24" cy="24" r="8" {...line} />
      <circle className="a-drift" cx="24" cy="24" r="3.5" fill={A} stroke={S} strokeWidth="2" />
    </>
  ),
  // A short drag: a dot sliding a short distance and back.
  swipe: (
    <>
      <path d="M10 30h28" {...line} strokeDasharray="2 5" />
      <circle className="a-slide" cx="14" cy="30" r="6" fill={A} stroke={S} strokeWidth="2.5" />
      <path d="M30 18l6 4-6 4" {...line} />
    </>
  ),
  // A tablet with hands on the sides and the button safely up top.
  grip: (
    <>
      <rect x="10" y="8" width="28" height="34" rx="4" {...line} />
      <rect className="a-blink" x="20" y="12" width="8" height="4" rx="2" fill={A} />
      <path d="M6 24v10M42 24v10" {...line} strokeWidth="5" />
    </>
  ),
  // A turtle walking: slow is fine.
  turtle: (
    <g className="a-walk">
      <path d="M10 30a14 12 0 0 1 28 0z" {...line} fill={A} />
      <circle cx="41" cy="27" r="3.5" {...line} />
      <path d="M14 30v5M32 30v5" {...line} />
    </g>
  ),
  // Shapes dropping into matching bins: sorting.
  sort: (
    <>
      <path d="M6 32h16v8H6zM26 32h16v8H26z" {...line} />
      <circle className="a-drop" cx="14" cy="14" r="5" fill={A} stroke={S} strokeWidth="2.5" />
      <rect className="a-drop2" x="29" y="9" width="10" height="10" {...line} />
    </>
  ),
  // A keyboard with one key being pressed.
  keyboard: (
    <>
      <rect x="6" y="16" width="36" height="20" rx="3" {...line} />
      <path d="M12 23h2M18 23h2M24 23h2M30 23h2M36 23h0M14 30h20" {...line} />
      <rect className="a-key" x="29" y="20" width="5" height="5" rx="1" fill={A} />
    </>
  ),
  // A beating heart.
  heart: (
    <path className="a-beat" d="M24 40S8 30 8 19a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 11-16 21-16 21z" {...line} fill={A} style={{ transformOrigin: "24px 26px" }} />
  ),
  // Two gears turning in opposite directions: logic.
  gears: (
    <>
      <g className="a-spin" style={{ transformOrigin: "18px 20px" }}>
        <circle cx="18" cy="20" r="7" {...line} fill={A} />
        <path d="M18 9v4M18 27v4M7 20h4M25 20h4M10 12l3 3M23 25l3 3M10 28l3-3M23 15l3-3" {...line} />
      </g>
      <g className="a-spinr" style={{ transformOrigin: "33px 33px" }}>
        <circle cx="33" cy="33" r="5" {...line} />
        <path d="M33 25v3M33 38v3M25 33h3M38 33h3" {...line} />
      </g>
    </>
  ),
  // A staircase with a dot hopping up: sequence and steps.
  steps: (
    <>
      <path d="M6 40h10v-9h10v-9h10v-9h6" {...line} />
      <circle className="a-hop" cx="11" cy="35" r="3.5" fill={A} stroke={S} strokeWidth="2" />
    </>
  ),
  // Dominoes tipping over: cause and effect.
  domino: (
    <>
      <rect className="a-tip" x="8" y="14" width="7" height="24" rx="1.5" {...line} fill={A} style={{ transformOrigin: "15px 38px" }} />
      <rect className="a-tip2" x="20" y="14" width="7" height="24" rx="1.5" {...line} style={{ transformOrigin: "27px 38px" }} />
      <rect className="a-tip3" x="32" y="14" width="7" height="24" rx="1.5" {...line} style={{ transformOrigin: "39px 38px" }} />
    </>
  ),
  // Balance scales tipping gently back and forth: fairness, judging.
  scales: (
    <>
      <path d="M24 8v32M16 40h16" {...line} />
      <g className="a-tilt" style={{ transformOrigin: "24px 12px" }}>
        <path d="M10 12h28" {...line} />
        <path d="M10 12l-5 12h10zM38 12l-5 12h10z" {...line} fill={A} />
      </g>
    </>
  ),
  // Two speech bubbles taking turns: perspectives, conversation.
  bubbles: (
    <>
      <path className="a-bob" d="M6 10h22v14H14l-6 5v-5H6z" {...line} fill={A} />
      <path className="a-bob2" d="M20 24h22v12h-2v5l-6-5H20z" {...line} />
    </>
  ),
  // A paint palette with a dab that changes color: expression.
  palette: (
    <>
      <path d="M24 8a16 16 0 1 0 0 32c3 0 3-4 1-6s0-6 4-6h5a6 6 0 0 0 6-6c0-8-7-14-16-14z" {...line} />
      <circle className="a-hue" cx="16" cy="20" r="3" fill={A} />
      <circle cx="24" cy="15" r="3" fill={S} />
      <circle cx="17" cy="29" r="3" fill={S} />
    </>
  ),
  // A crowd where one head pops up and down: peer pressure, popularity.
  crowd: (
    <>
      <circle cx="12" cy="28" r="5" {...line} />
      <circle cx="36" cy="28" r="5" {...line} />
      <circle className="a-hop" cx="24" cy="22" r="5" {...line} fill={A} />
      <path d="M4 42c1-5 4-8 8-8M44 42c-1-5-4-8-8-8M16 42c1-6 4-10 8-10s7 4 8 10" {...line} />
    </>
  ),
  // A phone with a notification bubble bouncing.
  phone: (
    <>
      <rect x="14" y="6" width="20" height="36" rx="4" {...line} />
      <path d="M21 37h6" {...line} />
      <circle className="a-hop" cx="34" cy="10" r="5" fill={A} stroke={S} strokeWidth="2" />
    </>
  ),
  // An eye that blinks: being watched.
  eye: (
    <g className="a-lid" style={{ transformOrigin: "24px 24px" }}>
      <path d="M4 24s8-12 20-12 20 12 20 12-8 12-20 12S4 24 4 24z" {...line} />
      <circle cx="24" cy="24" r="6" fill={A} stroke={S} strokeWidth="2.5" />
    </g>
  ),
  // A thought cloud drifting: abstract ideas.
  cloud: (
    <g className="a-float">
      <path d="M14 34a8 8 0 0 1 0-16 10 10 0 0 1 19-3 8 8 0 0 1 3 19z" {...line} fill={A} />
      <circle cx="12" cy="40" r="2" {...line} />
    </g>
  ),
  // A path splitting in two, with a dot choosing: "what if?"
  branch: (
    <>
      <path d="M8 38h10l8-8h14" {...line} />
      <path d="M18 38c6 0 8-20 22-20" {...line} strokeDasharray="3 4" />
      <circle className="a-hop" cx="40" cy="18" r="4" fill={A} stroke={S} strokeWidth="2" />
    </>
  ),
  // A face looking at its reflection: metacognition.
  mirror: (
    <>
      <rect x="22" y="6" width="18" height="34" rx="9" {...line} />
      <circle cx="12" cy="22" r="6" {...line} fill={A} />
      <circle className="a-blink" cx="31" cy="22" r="5" fill="none" stroke={A} strokeWidth="2.5" />
    </>
  ),
  // A brain with a little spark: still developing.
  brain: (
    <>
      <path d="M24 10c-4-4-12-2-12 5-5 1-6 9-2 12-2 6 4 11 9 9 2 3 5 3 5 3V10zM24 10c4-4 12-2 12 5 5 1 6 9 2 12 2 6-4 11-9 9-2 3-5 3-5 3" {...line} />
      <path className="a-blink" d="M30 18l-3 6h5l-3 6" {...line} stroke={A} />
    </>
  ),
  // A shield with a check: safety by design.
  shield: (
    <>
      <path d="M24 6l15 6v10c0 10-7 17-15 20-8-3-15-10-15-20V12z" {...line} fill={A} />
      <path className="a-draw" d="M17 24l5 5 9-10" {...line} />
    </>
  ),
  // --- Added Dec 13 for the new stage cards. Each reuses an animation class
  // that already exists in ICON_CSS, so no new keyframes were needed. ---

  // A crescent moon with a twinkling star: sleep.
  moon: (
    <>
      <path className="a-float" d="M30 8a15 15 0 1 0 10 26A13 13 0 0 1 30 8z" {...line} fill={A} />
      <path className="a-blink" d="M12 12v6M9 15h6" {...line} />
    </>
  ),
  // Headphones with a sound wave pulsing out of one ear: listening volume.
  headphones: (
    <>
      <path d="M10 30v-6a14 14 0 0 1 28 0v6" {...line} />
      <rect x="7" y="28" width="7" height="12" rx="3" {...line} fill={A} />
      <rect x="34" y="28" width="7" height="12" rx="3" {...line} fill={A} />
      <path className="a-wave" d="M44 30c2 2 2 6 0 8" {...line} />
    </>
  ),
  // A sun with turning rays: time outdoors.
  sun: (
    <>
      <circle cx="24" cy="24" r="8" {...line} fill={A} />
      <path className="a-spin" d="M24 6v5M24 37v5M6 24h5M37 24h5M11 11l3.5 3.5M33.5 33.5L37 37M11 37l3.5-3.5M33.5 14.5L37 11" {...line} style={{ transformOrigin: "24px 24px" }} />
    </>
  ),
  // A ball bouncing on a line: active, physical play.
  ball: (
    <>
      <path d="M8 42h32" {...line} />
      <circle className="a-hop" cx="24" cy="22" r="8" {...line} fill={A} />
    </>
  ),
  // A little storm cloud with a wobbling bolt: getting overwhelmed.
  storm: (
    <>
      <path d="M14 28a7 7 0 0 1 0-14 9 9 0 0 1 17-3 7 7 0 0 1 3 17z" {...line} />
      <path className="a-wobble" d="M24 28l-4 7h6l-4 8" {...line} stroke={A} />
    </>
  ),
  // Sparkles blinking out of step: too much flash at once.
  sparkle: (
    <>
      <path className="a-blink" d="M16 8v12M10 14h12" {...line} stroke={A} />
      <path className="a-blink2" d="M33 18v10M28 23h10" {...line} />
      <path className="a-blink3" d="M18 30v10M13 35h10" {...line} />
    </>
  ),
  // --- Mars's picks from the static sketches (Dec 13, "Icon options" artboard). ---

  // Three friends joined by dotted arcs that light up in turn: playing together.
  friends: (
    <>
      <path className="a-blink" d="M18 13Q9 15 9 22" {...line} strokeDasharray="2 3.5" />
      <path className="a-blink2" d="M30 13Q39 15 39 22" {...line} strokeDasharray="2 3.5" />
      <path className="a-blink3" d="M17 38Q24 43 31 38" {...line} strokeDasharray="2 3.5" />
      <circle cx="24" cy="7" r="4" {...line} fill={A} /><path d="M18 18a6 6 0 0 1 12 0" {...line} />
      <circle cx="9" cy="29" r="4" {...line} /><path d="M3 40a6 6 0 0 1 12 0" {...line} />
      <circle cx="39" cy="29" r="4" {...line} /><path d="M33 40a6 6 0 0 1 12 0" {...line} />
    </>
  ),
  // A small figure beside its taller, dashed future self, which fades in and out: a changing body.
  grow: (
    <>
      <circle cx="14" cy="22" r="4.5" {...line} />
      <path d="M7 43v-8a7 7 0 0 1 14 0v8" {...line} />
      <g className="a-blink">
        <circle cx="34" cy="14" r="5" {...line} stroke={A} strokeDasharray="2 3" />
        <path d="M27 43V31a7 7 0 0 1 14 0v12" {...line} stroke={A} strokeDasharray="2 3" />
      </g>
    </>
  ),
  // A decision diamond that pulses above two outcomes: planning and strategy.
  flowchart: (
    <>
      <path className="a-beat" d="M24 5l8 8-8 8-8-8z" {...line} fill={A} style={{ transformOrigin: "24px 13px" }} />
      <path d="M24 21v5M12 26h24M12 26v5M36 26v5" {...line} />
      <rect x="5" y="31" width="14" height="10" rx="2" {...line} />
      <rect x="29" y="31" width="14" height="10" rx="2" {...line} />
    </>
  ),
  // A head whose floating thought bubble holds a tiny version of itself: metacognition.
  selfthought: (
    <>
      <path d="M8 44v-7c-3-3-4-6-4-10a12 12 0 0 1 24 0l3 6h-3v4a4 4 0 0 1-4 4h-4v3" {...line} />
      <g className="a-float">
        <circle cx="36" cy="12" r="9" {...line} fill={A} />
        <circle cx="36" cy="10" r="2.6" {...line} fill="#fff" />
        <path d="M32 17a4 4 0 0 1 8 0" {...line} />
      </g>
      <circle className="a-blink" cx="28" cy="24" r="1.6" fill={S} />
    </>
  ),
  // A thought cloud with a hopping question mark: abstract ideas are still puzzling.
  wonder: (
    <>
      <path d="M7 33a7 7 0 0 1 1-14 9 9 0 0 1 17-2 7 7 0 0 1 2 16z" {...line} fill={A} />
      <g className="a-hop">
        <path d="M36 16a5 5 0 1 1 7 4.5c-2 1-3 2-3 4.5" {...line} />
        <circle cx="40" cy="31" r="1.6" fill={S} />
      </g>
    </>
  ),
  // A kid whose thought bubble is just their own face: egocentrism.
  myself: (
    <>
      <circle cx="14" cy="29" r="6" {...line} fill={A} />
      <path d="M5 46a9 9 0 0 1 18 0" {...line} />
      <g className="a-float">
        <circle cx="34" cy="14" r="9.5" {...line} />
        <circle cx="34" cy="14" r="4.5" {...line} fill={A} />
      </g>
      <circle className="a-blink" cx="23.5" cy="22.5" r="1.6" fill={S} />
      <circle className="a-blink2" cx="26.5" cy="19.5" r="1.1" fill={S} />
    </>
  ),
  // A sock puppet that nods: pretend play.
  puppet: (
    <g className="a-nod" style={{ transformOrigin: "24px 40px" }}>
      <path d="M14 42V20a10 10 0 0 1 20 0v22" {...line} fill={A} />
      <circle cx="21" cy="18" r="2" fill={S} />
      <path d="M18 26h12" {...line} />
    </g>
  ),

  // ---- Studio paragraph icons (picked from the "Studio paragraph icons" canvas board) ----
  // 1B: three alphabet blocks; the top "A" block wobbles.
  blocks: (
    <>
      <rect x="5" y="25" width="17" height="17" rx="2" {...line} />
      <rect x="26" y="25" width="17" height="17" rx="2" {...line} />
      <circle cx="13.5" cy="33.5" r="3.5" {...line} />
      <path d="M31 30l7 7M38 30l-7 7" {...line} />
      <g className="a-wobble" style={{ transformOrigin: "24px 24px" }}>
        <rect x="15.5" y="7" width="17" height="17" rx="2" {...line} fill={A} />
        <path d="M19.5 20l4.5-10 4.5 10M21.2 16.5h5.6" {...line} />
      </g>
    </>
  ),
  // 2A: two overlapping speech bubbles, one per language; the second one bobs.
  twolang: (
    <>
      <path d="M8 6h18a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H14l-6 5v-5a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z" {...line} fill="#fff" />
      <path d="M9 13h12M9 17h7" {...line} />
      <g className="a-float">
        <path d="M22 20h18a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-1v5l-6-5H22a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z" {...line} fill={A} />
        <path d="M23 27h15M23 31h9" {...line} />
      </g>
    </>
  ),
  // 3A: a magnifying glass searching around, a star inside it.
  magnify: (
    <g className="a-drift">
      <circle cx="20" cy="20" r="13" {...line} fill="#fff" />
      <path d="M20 13l2 4.3 4.7.5-3.5 3.2 1 4.6L20 23.2l-4.2 2.4 1-4.6-3.5-3.2 4.7-.5z" {...line} strokeWidth="2" fill={A} />
      <path d="M29.5 29.5L43 43" {...line} />
    </g>
  ),
  // 4A: a friendship bracelet; the heart charm beats.
  bracelet: (
    <>
      {[0, 1, 2, 3, 4, 6, 7, 8, 9].map((i) => {
        const t = (i * 2 * Math.PI) / 10 - Math.PI / 2;
        return <circle key={i} cx={24 + 13 * Math.cos(t)} cy={20 + 13 * Math.sin(t)} r="3.4" {...line} fill="#fff" />;
      })}
      <path d="M24 33v3" {...line} />
      <path className="a-beat" style={{ transformOrigin: "24px 40px" }} d="M24 43c-4.8-3-5.4-6.1-3.7-7.8 1.7-1.7 3.4-.7 3.7 1 .3-1.7 2-2.7 3.7-1 1.7 1.7 1.1 4.8-3.7 7.8z" {...line} strokeWidth="2" fill={A} />
    </>
  ),
  // 5C: a message scroll; the heart on it beats.
  scroll: (
    <>
      <rect x="12" y="10" width="24" height="28" {...line} />
      <rect x="8" y="5" width="32" height="7" rx="3.5" {...line} fill="#fff" />
      <rect x="8" y="36" width="32" height="7" rx="3.5" {...line} fill="#fff" />
      <path className="a-beat" style={{ transformOrigin: "24px 25px" }} d="M24 29c-5.9-3.8-6.7-7.6-4.6-9.7 2.1-2.1 4.2-.8 4.6 1.3.4-2.1 2.5-3.4 4.6-1.3 2.1 2.1 1.3 5.9-4.6 9.7z" {...line} strokeWidth="2" fill={A} />
    </>
  ),
  // 6A: a gem with two players closing in from each side.
  gemrace: (
    <>
      <g className="a-hop">
        <path d="M16 13h16l7 9-15 17L9 22z" {...line} fill={A} />
        <path d="M9 22h30M20 13l-2 9 6 17 6-17-2-9" {...line} />
      </g>
      <path className="a-blink" d="M1 36h6M4 33l3 3-3 3" {...line} />
      <path className="a-blink2" d="M47 36h-6M44 33l-3 3 3 3" {...line} />
    </>
  ),
  // 7A: a gavel that taps its block.
  gavel: (
    <>
      <g className="a-tip" style={{ transformOrigin: "40px 37px" }}>
        <g transform="rotate(-40 22 16)">
          <rect x="11" y="10" width="22" height="11" rx="2.5" {...line} fill={A} />
          <path d="M15 10v11M29 10v11" {...line} />
        </g>
        <path d="M25 22l15 15" {...line} />
      </g>
      <rect x="6" y="37" width="22" height="6" rx="1.5" {...line} />
    </>
  ),
  // 8B: three overlapping swatches in real skin tones (the one icon that isn't stage-colored).
  skintones: (
    <g className="a-spin" style={{ transformOrigin: "24px 25px", animationDuration: "14s" }}>
      <circle cx="16" cy="18" r="10" {...line} fill="#F1C27D" />
      <circle cx="32" cy="18" r="10" {...line} fill="#C68642" />
      <circle cx="24" cy="32" r="10" {...line} fill="#8D5524" />
    </g>
  ),
  // 9: a thought bubble with "…" dots blinking in turn: thinking of a take on the spot.
  thought: (
    <>
      <path d="M13 31a8 8 0 0 1-2-15.7A10 10 0 0 1 28 9a9 9 0 0 1 14 9.5A7 7 0 0 1 37 31z" {...line} fill={A} />
      <circle className="a-blink" cx="17" cy="21" r="2" fill={S} />
      <circle className="a-blink2" cx="24" cy="21" r="2" fill={S} />
      <circle className="a-blink3" cx="31" cy="21" r="2" fill={S} />
      <circle cx="12" cy="37" r="3" {...line} fill="#fff" />
      <circle cx="6.5" cy="43" r="1.8" {...line} fill="#fff" />
    </>
  ),
};

// One reusable component: <Icon name="heart" size={56} />
export function Icon({ name, size = 48, label }) {
  const art = DRAW[name] || DRAW.symbol; // Unknown names fall back to a star card
  return (
    <svg
      className="ufk-icon" // Hook for the hover/in-view animation trigger
      viewBox="0 0 48 48"
      width={size}
      height={size}
      role={label ? "img" : undefined} // Only announced if it has a label
      aria-label={label}
      aria-hidden={label ? undefined : true} // Decorative icons stay silent for screen readers
      style={{ overflow: "visible", flex: "0 0 auto" }}
    >
      {art}
    </svg>
  );
}

// The keyframes. Every animation loops gently; they run only while the parent
// has the class "is-live" (set when the row is on screen or hovered), so a
// page full of icons doesn't wiggle all at once.
export const ICON_CSS = `
.ufk-icon * { transform-box: view-box; }
.is-live .a-wave    { animation: ufk-wave 1.4s ease-out infinite; }
.is-live .a-ring    { animation: ufk-ring 1.2s ease-out infinite; transform-origin: 24px 16px; }
.is-live .a-press   { animation: ufk-press 1.2s ease-in-out infinite; }
.is-live .a-bob     { animation: ufk-bob 1.6s ease-in-out infinite; }
.is-live .a-bob2    { animation: ufk-bob 1.6s ease-in-out .5s infinite; }
.is-live .a-spin    { animation: ufk-spin 6s linear infinite; }
.is-live .a-spinr   { animation: ufk-spin 4s linear infinite reverse; }
.is-live .a-blink   { animation: ufk-blink 1.8s ease-in-out infinite; }
.is-live .a-blink2  { animation: ufk-blink 1.8s ease-in-out .3s infinite; }
.is-live .a-blink3  { animation: ufk-blink 1.8s ease-in-out .6s infinite; }
.is-live .a-ripple  { animation: ufk-ripple 1.6s ease-out infinite; transform-origin: 24px 24px; }
.is-live .a-ripple2 { animation: ufk-ripple 1.6s ease-out .8s infinite; transform-origin: 24px 24px; }
.is-live .a-wander  { animation: ufk-wander 3s ease-in-out infinite; }
.is-live .a-rewind  { animation: ufk-rewind 2.2s ease-in-out infinite; }
.is-live .a-wobble  { animation: ufk-wobble 1.4s ease-in-out infinite; }
.is-live .a-drift   { animation: ufk-drift 2.4s ease-in-out infinite; }
.is-live .a-slide   { animation: ufk-slide 1.8s ease-in-out infinite; }
.is-live .a-walk    { animation: ufk-walk 2.6s ease-in-out infinite; }
.is-live .a-drop    { animation: ufk-drop 1.8s ease-in infinite; }
.is-live .a-drop2   { animation: ufk-drop 1.8s ease-in .9s infinite; }
.is-live .a-key     { animation: ufk-blink 0.9s steps(2) infinite; }
.is-live .a-beat    { animation: ufk-beat 1.1s ease-in-out infinite; }
.is-live .a-hop     { animation: ufk-hop 1.2s ease-in-out infinite; }
.is-live .a-tip     { animation: ufk-tip 2.4s ease-in infinite; }
.is-live .a-tip2    { animation: ufk-tip 2.4s ease-in .25s infinite; }
.is-live .a-tip3    { animation: ufk-tip 2.4s ease-in .5s infinite; }
.is-live .a-tilt    { animation: ufk-tilt 2.4s ease-in-out infinite; }
.is-live .a-hue     { animation: ufk-hue 2.4s linear infinite; }
.is-live .a-lid     { animation: ufk-lid 3s ease-in-out infinite; }
.is-live .a-float   { animation: ufk-bob 2.6s ease-in-out infinite; }
.is-live .a-draw    { stroke-dasharray: 30; animation: ufk-draw 1.8s ease-out infinite; }
.is-live .a-nod     { animation: ufk-tilt 1.6s ease-in-out infinite; }

@keyframes ufk-wave   { 0% { opacity: .2; transform: translateX(-2px); } 50% { opacity: 1; } 100% { opacity: .2; transform: translateX(2px); } }
@keyframes ufk-ring   { 0% { transform: scale(.4); opacity: 1; } 100% { transform: scale(1.6); opacity: 0; } }
@keyframes ufk-press  { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(3px); } }
@keyframes ufk-bob    { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
@keyframes ufk-spin   { to { transform: rotate(360deg); } }
@keyframes ufk-blink  { 0%, 100% { opacity: 1; } 50% { opacity: .25; } }
@keyframes ufk-ripple { 0% { transform: scale(.4); opacity: 1; } 100% { transform: scale(2); opacity: 0; } }
@keyframes ufk-wander { 0%, 100% { transform: rotate(-35deg); } 40% { transform: rotate(50deg); } 70% { transform: rotate(10deg); } }
@keyframes ufk-rewind { 0%, 20% { transform: rotate(0); } 60%, 100% { transform: rotate(-360deg); } }
@keyframes ufk-wobble { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
@keyframes ufk-drift  { 0%, 100% { transform: translate(0, 0); } 25% { transform: translate(5px, -4px); } 50% { transform: translate(-4px, 3px); } 75% { transform: translate(3px, 5px); } }
@keyframes ufk-slide  { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(16px); } }
@keyframes ufk-walk   { 0%, 100% { transform: translateX(-3px); } 50% { transform: translateX(3px); } }
@keyframes ufk-drop   { 0% { transform: translateY(-6px); opacity: 0; } 30% { opacity: 1; } 70%, 100% { transform: translateY(18px); opacity: 1; } }
@keyframes ufk-beat   { 0%, 100% { transform: scale(1); } 20% { transform: scale(1.12); } 40% { transform: scale(1); } 60% { transform: scale(1.08); } }
@keyframes ufk-hop    { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
@keyframes ufk-tip    { 0%, 40% { transform: rotate(0); } 60%, 85% { transform: rotate(28deg); } 100% { transform: rotate(0); } }
@keyframes ufk-tilt   { 0%, 100% { transform: rotate(-7deg); } 50% { transform: rotate(7deg); } }
@keyframes ufk-hue    { to { filter: hue-rotate(360deg); } }
@keyframes ufk-lid    { 0%, 44%, 52%, 100% { transform: scaleY(1); } 48% { transform: scaleY(.1); } }
@keyframes ufk-draw   { 0% { stroke-dashoffset: 30; } 60%, 100% { stroke-dashoffset: 0; } }

/* Visitors who ask their system for less motion get still icons. */
@media (prefers-reduced-motion: reduce) {
  .is-live .ufk-icon * { animation: none !important; }
}
`;
