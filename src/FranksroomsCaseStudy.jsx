import React, { useEffect, useRef, useState } from "react";
import SiteNav from "./SiteNav.jsx";
import BeforeAfterReel from "./BeforeAfterReel.jsx";
import { C, F, DM_SANS_OPSZ, useIsMobile, usePrefersReducedMotion, useMotionPaused, setMotionPaused } from "./tnsShared.jsx";
import { FRAMES, SEARCH_REEL, LOCATION_REEL, WELCOME_REEL } from "./franksroomsReels.js";

// FranksRooms usability case study.
// Source: Figma file "frankies", frame 5:2022. Gray boxes in that frame are
// image placeholders; they render here as dashed placeholders until art lands.

const NAVY = C.navy;
const LIME = C.lime100; // #E4F262
const LIME50 = "#F8FFB7";
const MILK = "#FFFDFA";
const SAND = "#F4EEE3";
const CREAM = "#FFFCF7";
const QUOTE_BORDER = "#1B0C9D";
const STUDY = "/franksrooms/study";

/* ---------- Layout ---------- */
// The Figma frame is 1280 wide with content in an 880 column, 280 from the
// left (the "On this page" rail sits in that left gutter).
function useWide() {
  const [w, setW] = useState(typeof window !== "undefined" && window.innerWidth >= 1180);
  useEffect(() => {
    const on = () => setW(window.innerWidth >= 1180);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return w;
}

function Band({ id, bg, children, wide, isMobile, pad = [64, 80], gap = 40, style, design }) {
  return (
    <section
      id={id}
      data-dark={bg === NAVY ? "" : undefined}
      data-design={design ? "" : undefined}
      style={{ background: bg, scrollMarginTop: 0, ...style }}
    >
      <div
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          boxSizing: "border-box",
          padding: isMobile ? `${pad[0] * 0.6}px 20px ${pad[1] * 0.6}px` : wide ? `${pad[0]}px 120px ${pad[1]}px 280px` : `${pad[0]}px 48px ${pad[1]}px`,
          display: "flex",
          flexDirection: "column",
          gap: isMobile ? Math.round(gap * 0.7) : gap,
        }}
      >
        {children}
      </div>
    </section>
  );
}

/* ---------- Type ---------- */
const sans = (size, extra = {}) => ({ margin: 0, fontFamily: F.sans, fontWeight: 400, fontSize: size, color: NAVY, ...DM_SANS_OPSZ, ...extra });
const mono = (size, extra = {}) => ({ margin: 0, fontFamily: F.mono, fontWeight: 400, fontSize: size, color: NAVY, textTransform: "uppercase", ...extra });

function H2({ children, center, color = NAVY, isMobile, id }) {
  return (
    <h2 id={id} style={sans(isMobile ? 30 : 40, { lineHeight: 1.25, letterSpacing: "1.23px", textAlign: center ? "center" : "left", color, textWrap: "balance" })}>
      {children}
    </h2>
  );
}
function Lead({ children, center, isMobile }) {
  return <p style={sans(isMobile ? 17 : 18, { lineHeight: "24.48px", textAlign: center ? "center" : "left", textWrap: "pretty" })}>{children}</p>;
}
const eyebrow = (size = 18) => mono(size, { fontWeight: 500, letterSpacing: "1.82px", lineHeight: 1.1 });

/* ---------- Pieces ---------- */
function Placeholder({ h, round, style }) {
  return (
    <div
      aria-hidden="true"
      style={{
        width: round ? h : "100%",
        height: h,
        flex: "none",
        borderRadius: round ? "50%" : 9,
        background: "repeating-linear-gradient(135deg, rgba(16,9,76,0.06) 0 10px, rgba(16,9,76,0.02) 10px 20px)",
        border: "1px dashed rgba(16,9,76,0.35)",
        boxSizing: "border-box",
        ...style,
      }}
    />
  );
}

function Card({ children, bg = MILK, style, pad = 40, isMobile }) {
  return (
    <div
      style={{
        background: bg,
        border: `0.5px solid ${NAVY}`,
        borderRadius: 12,
        padding: isMobile ? 20 : pad,
        boxSizing: "border-box",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Quote({ children, isMobile }) {
  return (
    <blockquote
      style={{
        margin: 0,
        // Hand-drawn brush outline from Figma, 9-sliced so it fits any length.
        // The lime fill is baked into the image (the "fill" slice).
        borderStyle: "solid",
        borderWidth: 24,
        borderColor: QUOTE_BORDER,
        borderImage: "url(/franksrooms/quote-brush.png) 48 fill / 24px stretch",
        padding: isMobile ? "0 2px" : "0 18px",
        fontFamily: "'Covered By Your Grace', cursive",
        fontSize: isMobile ? 21 : 24,
        lineHeight: isMobile ? "28px" : "32px",
        letterSpacing: "0.48px",
        color: NAVY,
        textAlign: "center",
        textWrap: "balance",
      }}
    >
      {children}
    </blockquote>
  );
}

function Stat({ n, children, source, isMobile, style }) {
  return (
    <div
      style={{
        background: MILK,
        border: `0.468px solid ${NAVY}`,
        borderRadius: 11.2,
        padding: 18.7,
        display: "flex",
        flexDirection: "column",
        gap: 6,
        boxSizing: "border-box",
        ...style,
      }}
    >
      <p style={sans(isMobile ? 38 : 44, { lineHeight: "48.4px", letterSpacing: "0.44px" })}>{n}</p>
      <p style={sans(16, { lineHeight: 1.3 })}>{children}</p>
      {source && <p style={mono(12, { marginTop: 4 })}>- {source}</p>}
    </div>
  );
}
function StatRow({ children, isMobile }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: isMobile ? 14 : 33.5 }}>
      {children}
    </div>
  );
}

// An evidence panel: an all-caps headline, a paragraph, optional quotes, and a
// still or video from the study (top corners rounded, flush with the bottom).
function Evidence({ title, children, quotes = [], quoteFirst, media, isMobile }) {
  const quoteEls = quotes.map((q) => <Quote key={q} isMobile={isMobile}>{q}</Quote>);
  return (
    <Card isMobile={isMobile} style={{ paddingBottom: media && !media.inset ? 0 : isMobile ? 20 : 40, display: "flex", flexDirection: "column", gap: isMobile ? 16 : 20 }}>
      <h4 style={mono(isMobile ? 18 : 24, { fontWeight: 500, letterSpacing: "1.82px", lineHeight: isMobile ? "24px" : "30px", textAlign: "center", textWrap: "balance" })}>{title}</h4>
      {quoteFirst && quoteEls}
      {children && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {(Array.isArray(children) ? children : [children]).map((c, k) => (
            <p key={k} style={sans(isMobile ? 17 : 20, { lineHeight: "26px", letterSpacing: "0.6px", textAlign: "center", textWrap: "pretty" })}>{c}</p>
          ))}
        </div>
      )}
      {!quoteFirst && quoteEls}
      {media && <Media {...media} isMobile={isMobile} />}
    </Card>
  );
}

// Drawings that animate once when scrolled into view and replay each time you
// come back. Each one is an SVG that animates itself from the moment it loads,
// so we only give it a src while it's on screen, and clear it once it has fully
// left. With reduced motion we show the finished frame (the "-static" file).
//   base: path without ".svg", e.g. "/franksrooms/brief/brief"
//   w, h: the drawing's size; it scales to fit the width, up to maxWidth
//   active, delay (optional): let a parent decide when to play instead of the
//     drawing watching the scroll itself. Plays `delay` ms after active turns
//     true; resets when it turns false. Used by the scenario cards so each
//     drawing starts as its card slides in.
//   version (optional): any value that changes whenever the parent wants a
//     brand-new copy (the Process stepper bumps it on every step change).
//   loop (optional, ms, outside-control mode): while active, start a fresh
//     play every `loop` ms, so the drawing keeps re-telling its little story.
function ReplayArt({ base, w, h, maxWidth = w, active, delay = 0, version, loop }) {
  const ref = useRef(null);                       // the wrapper we watch
  const reduced = usePrefersReducedMotion();      // user's motion setting
  const [play, setPlay] = useState(0);            // 0 = not showing; 1, 2, 3… = which viewing this is
  const plays = useRef(0);                        // total plays so far (outside-control mode)
  const controlled = active !== undefined;        // is a parent driving this one?
  // Outside-control mode: follow `active`.
  useEffect(() => {
    if (!controlled || reduced) return undefined;
    if (!active) { setPlay(0); return undefined; }           // parent says hidden: reset
    const replay = () => { plays.current += 1; setPlay(plays.current); };
    let every;
    const id = setTimeout(() => {
      replay();                                                 // first play after `delay`
      let n = 1;                                                // then again every `loop` ms, 3 plays max
      if (loop) every = setInterval(() => { replay(); n += 1; if (n >= 3) clearInterval(every); }, loop);
    }, delay);
    return () => { clearTimeout(id); clearInterval(every); };   // hidden (or unmounted): stop
  }, [controlled, active, delay, reduced, loop]);
  // Self-watching mode: play when 40% on screen, reset when fully off screen.
  useEffect(() => {
    if (controlled) return undefined;
    const el = ref.current;
    // No observer support: just play once right away.
    if (!el || reduced || typeof IntersectionObserver === "undefined") { setPlay(1); return undefined; }
    let showing = false;                          // is an animation currently on screen?
    let count = 0;                                // total plays so far; never goes back down
    const io = new IntersectionObserver(([e]) => {
      if (!showing && e.intersectionRatio >= 0.4) {        // 40% visible: start a fresh play
        showing = true; count += 1; setPlay(count);
      } else if (showing && !e.isIntersecting) {           // completely off screen: reset
        showing = false; setPlay(0);
      }
    }, { threshold: [0, 0.4] });                  // get told at "just left" and "40% in"
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, controlled]);
  // How a new play starts, without flashing:
  //  1. The SVG's text is fetched once and kept in memory (svgText cache below).
  //  2. Each play gets its own blob: URL made from that text, which the browser
  //     treats as a brand-new image, so its animation starts from the top. No
  //     network request, so it appears instantly.
  //  3. If a finished drawing is on screen, it fades out first (OUT ms), and
  //     only then is the fresh copy swapped in (its first frame is near-empty).
  const [shownSrc, setShownSrc] = useState(null);   // what the <img> is showing
  const [fading, setFading] = useState(false);      // current copy is fading out
  const current = useRef(null);                     // the blob: URL on screen (to free it later)
  useEffect(() => {
    if (reduced) { setShownSrc(`${base}-static.svg`); return undefined; }
    if (!play) {                                    // hidden: clear right away (it's off screen)
      setShownSrc(null); setFading(false);
      if (current.current) { URL.revokeObjectURL(current.current); current.current = null; }
      return undefined;
    }
    let cancelled = false, timer;
    svgText(`${base}.svg`).then((text) => {
      if (cancelled) return;
      const swap = () => {
        const url = text ? URL.createObjectURL(new Blob([text], { type: "image/svg+xml" })) : `${base}.svg?play=${play}${version != null ? `&v=${version}` : ""}`;
        if (current.current) URL.revokeObjectURL(current.current);
        current.current = text ? url : null;
        setShownSrc(url); setFading(false);
      };
      if (current.current || shownSrc) { setFading(true); timer = setTimeout(swap, OUT); }   // fade the old one out first
      else swap();                                                                    // nothing showing yet: start now
    });
    return () => { cancelled = true; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, version, base, reduced]);
  useEffect(() => () => { if (current.current) URL.revokeObjectURL(current.current); }, []);   // free on unmount
  return (
    // aspectRatio holds the space open while there's no image, so nothing jumps.
    <div ref={ref} style={{ width: "100%", maxWidth, aspectRatio: `${w} / ${h}`, margin: "0 auto" }}>
      {shownSrc && <img key={shownSrc} src={shownSrc} alt="" width={w} height={h}
        style={{ width: "100%", height: "auto", display: "block", opacity: fading ? 0 : 1, transition: fading ? `opacity ${OUT}ms ease` : "none" }} />}
    </div>
  );
}

// Fade-out time before a drawing restarts, and a cache of each SVG's text
// (fetched once per file; null if the fetch fails, which falls back to a URL).
const OUT = 350;
const SVG_CACHE = new Map();
function svgText(url) {
  if (!SVG_CACHE.has(url)) SVG_CACHE.set(url, fetch(url).then((r) => (r.ok ? r.text() : null)).catch(() => null));
  return SVG_CACHE.get(url);
}

// Annie's portrait: a short looping video cropped to a circle. Plays muted
// while on screen and pauses when it leaves. With reduced motion it's just
// the still first frame.
function AnnieVideo({ size }) {
  const ref = useRef(null);
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    const v = ref.current;
    if (!v || reduced || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});      // on screen: play
      else v.pause();                                      // off screen: pause
    }, { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, [reduced]);
  const circle = { width: size, height: size, flex: "none", borderRadius: "50%", objectFit: "cover", display: "block", border: `0.5px solid ${NAVY}`, boxSizing: "border-box" };
  if (reduced) return <img src="/franksrooms/annie/annie-poster.webp" alt="Illustration of Annie waving" width={size} height={size} style={circle} />;
  return (
    <video ref={ref} src="/franksrooms/annie/annie.mp4" poster="/franksrooms/annie/annie-poster.webp"
      muted loop playsInline preload="metadata" aria-label="Illustration of Annie waving" style={circle} />
  );
}

// A drawing that plays once as soon as its card scrolls into view, then rests
// on its finished frame (TL;DR + deliverable cards). It replays only if you
// scroll away and come back. Reduced motion: the finished frame.
//
// Why it works this way (it used to read as a glitch):
//  - It used to wait until the card was 40% on screen, then 300 ms more, then
//    download the drawing, so the box sat empty for a beat.
//  - It also restarted every 7 s, and each restart faded the drawing to blank
//    first, which looked like it was flickering.
// Now the drawing is downloaded as soon as the page loads, it starts the moment
// a sliver of the card shows, and it doesn't loop.
function LoopArt({ base, w, h }) {
  const ref = useRef(null);
  const shown = useInView(ref, 0.15);                     // start when 15% of the drawing is on screen
  useEffect(() => { svgText(`${base}.svg`); }, [base]);   // fetch the file now, so the first play is instant
  return <div ref={ref}><ReplayArt base={base} w={w} h={h} maxWidth="100%" active={shown} /></div>;   // no delay, no loop
}

// Study videos play muted on a loop while on screen. With reduced motion they
// stay on the still frame and get standard controls instead.
function StudyVideo({ src, poster, alt }) {
  const ref = useRef(null);
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    const v = ref.current;
    if (v && reduced) v.pause();                  // reduced motion or "Pause animations": stop it now
    if (!v || reduced || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, [reduced]);
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      controls={reduced}
      aria-label={alt}
      style={{ width: "100%", height: "auto", display: "block" }}
    />
  );
}

function Media({ src, video, alt, w, h, inset, isMobile }) {
  const frame = {
    width: "100%",
    maxWidth: w,
    alignSelf: "center",
    marginTop: isMobile ? 4 : 10,
    border: inset ? "none" : `1px solid ${NAVY}`,
    borderBottom: inset ? "none" : 0,
    borderRadius: inset ? 0 : "20px 20px 0 0",
    overflow: "hidden",
    display: "block",
    lineHeight: 0,
  };
  return (
    <figure style={{ margin: 0, ...frame }}>
      {video ? (
        <StudyVideo src={video} poster={src} alt={alt} />
      ) : (
        <img src={src} alt={alt} width={w} height={h} loading="lazy" style={{ width: "100%", height: "auto", display: "block" }} />
      )}
    </figure>
  );
}

/* ---------- Design sections (finding → redesign, research on demand) ---------- */
// Each finding leads with its redesign: the story intro + the before/after reel.
// The research behind it (issue, stats, evidence) stays folded away under an
// "Expand to see research" button, with a "Close research" button inside it.
//   dark: navy band (true) or lime-50 band (false); researchBg: research band color
function DesignSection({ n, id, researchBg, title, intro, issue, insight, img, imgAlt, reel, children, isMobile, wide }) {
  const [open, setOpen] = useState(false);
  const reduced = usePrefersReducedMotion();
  const openBtn = useRef(null);                    // the "Expand" button (focus returns here on close)
  const research = useRef(null);                   // the research block
  const [inResearch, setInResearch] = useState(false);  // is the reader in the middle of it?
  const panelId = `research-${n}`;
  const behavior = reduced ? "auto" : "smooth";
  // Show the floating close button only while the research fills the middle of the screen.
  useEffect(() => {
    const el = research.current;
    if (!open || !el || typeof IntersectionObserver === "undefined") { setInResearch(false); return undefined; }
    const io = new IntersectionObserver(([e]) => setInResearch(e.isIntersecting), { rootMargin: "-45% 0px -45% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [open]);
  const show = () => {
    setOpen(true);
    // after it renders, glide down to the start of the research
    requestAnimationFrame(() => research.current?.scrollIntoView({ behavior, block: "start" }));
  };
  const hide = () => {
    setOpen(false);
    // bring the reader back to where they opened it, and put focus there
    requestAnimationFrame(() => { openBtn.current?.scrollIntoView({ behavior, block: "center" }); openBtn.current?.focus({ preventScroll: true }); });
  };
  const pill = (onDark) => ({
    all: "unset", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 10,
    padding: "13px 22px", borderRadius: 999, boxSizing: "border-box",
    background: onDark ? LIME : NAVY, color: onDark ? NAVY : LIME,
    fontFamily: F.mono, fontSize: 14, letterSpacing: "1.6px", textTransform: "uppercase", fontWeight: 500,
  });
  const chev = (up) => (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" style={{ transform: up ? "rotate(180deg)" : "none", transition: "transform 200ms ease" }}>
      <path d="M2.5 5l4.5 4.5L11.5 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  return (
    <>
      <Band id={id} bg={NAVY} design isMobile={isMobile} wide={wide} gap={40}>
        <FindingIntro title={title} issue={issue} img={img} imgAlt={imgAlt} isMobile={isMobile}>{intro}</FindingIntro>
        {/* The insight, set as the reel's header + subhead: what the redesign below sets out to do. */}
        {insight && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center", textAlign: "center", marginTop: isMobile ? 8 : 24 }}>
            <h3 style={mono(isMobile ? 16 : 18, { letterSpacing: "1.8px", fontWeight: 500, color: LIME })}>The insight</h3>
            <p style={sans(isMobile ? 18 : 20, { lineHeight: "28px", color: "#FFFFFF", width: "100%", textWrap: "balance" })}>{insight}</p>   {/* same size as Annie's story */}
          </div>
        )}
        <BeforeAfterReel reel={reel} frames={FRAMES} isMobile={isMobile} dark />
        <div style={{ display: "flex", justifyContent: "center" }}>
          <button ref={openBtn} type="button" aria-expanded={open} aria-controls={panelId} onClick={open ? hide : show} style={pill(true)}>
            {open ? "Hide research" : "Expand to see research"} {chev(open)}
          </button>
        </div>
      </Band>
      {open && (
        <Band bg={researchBg} isMobile={isMobile} wide={wide} gap={30}>
          <div ref={research} id={panelId} style={{ display: "flex", flexDirection: "column", gap: 30, scrollMarginTop: 24 }}>
            <p style={mono(isMobile ? 16 : 18, { letterSpacing: "1.8px", fontWeight: 500 })}>The research behind this fix</p>
            {children}
          </div>
          {/* Floating close: pinned to the right edge (bottom centre on phones) while
              you're reading this research; fades away once you're out of it. */}
          {/* Short label so it fits in the right-hand margin beside the cards. */}
          <button type="button" onClick={hide} aria-controls={panelId} aria-label="Close research" tabIndex={inResearch ? 0 : -1} aria-hidden={!inResearch}
            style={{ ...pill(false), padding: "12px 16px", position: "fixed", zIndex: 20, boxShadow: "0 6px 20px rgba(16,9,76,.25)",
                     ...(isMobile ? { bottom: 16, left: "50%", transform: `translateX(-50%) translateY(${inResearch ? 0 : 12}px)` }
                                  : { right: 24, top: "50%", transform: `translateY(-50%) translateX(${inResearch ? 0 : 12}px)` }),
                     opacity: inResearch ? 1 : 0, pointerEvents: inResearch ? "auto" : "none",
                     transition: reduced ? "none" : "opacity 250ms ease, transform 250ms ease" }}>
            Close {chev(true)}
          </button>
        </Band>
      )}
    </>
  );
}

// Top of a design section: Annie's picture, a "Fixing: …" header, her story,
// and the issue it addresses. Colors are for the navy band it sits on.
function FindingIntro({ title, children, issue, img, imgAlt, isMobile, id }) {
  return (
    <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "flex-start" : "center", gap: isMobile ? 20 : 70 }}>
      {/* Annie in this moment (a circle), or a placeholder until her picture is ready */}
      {img
        ? <img src={img} alt={imgAlt || ""} width={260} height={260} style={{ width: isMobile ? 140 : 260, height: isMobile ? 140 : 260, flex: "none", borderRadius: "50%", objectFit: "cover", display: "block" }} />
        : <Placeholder h={isMobile ? 140 : 260} round />}
      <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
        <h2 id={id} style={mono(isMobile ? 24 : 30, { letterSpacing: "2px", lineHeight: 1.25, color: LIME, textWrap: "balance" })}>{title}</h2>
        <p style={sans(isMobile ? 18 : 20, { lineHeight: "28px", textWrap: "pretty", color: "#FFFFFF" })}>{children}</p>
        {/* "The issue" and "The insight": small labelled blocks with a lime bar on the left */}
        {[["The issue", issue]].filter(([, txt]) => txt).map(([label, txt]) => (
          <div key={label} style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 6, paddingLeft: 16, borderLeft: `2px solid ${LIME}` }}>
            <h3 style={mono(isMobile ? 16 : 18, { letterSpacing: "1.8px", fontWeight: 500, color: LIME })}>{label}</h3>   {/* same as "The insight" */}
            <p style={sans(isMobile ? 16 : 18, { lineHeight: "26px", textWrap: "pretty", color: "#FFFFFF" })}>{txt}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Issue({ children, aside, isMobile }) {
  return (
    <Card isMobile={isMobile} style={{ display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: "center", gap: isMobile ? 20 : 42 }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12, textAlign: aside ? "left" : "center" }}>
        <h3 style={mono(isMobile ? 20 : 24, { fontWeight: 500, letterSpacing: "1.82px", lineHeight: 1.2 })}>The issue</h3>
        {(Array.isArray(children) ? children : [children]).map((c, k) => (
          <p key={k} style={sans(isMobile ? 17 : 20, { lineHeight: "26px", letterSpacing: "0.6px", textWrap: "pretty" })}>{c}</p>
        ))}
      </div>
      {aside}
    </Card>
  );
}


/* ---------- Methods accordion ---------- */
const METHOD_ART = "/franksrooms/methods";
const METHODS = [
  {
    art: "01-what-users-do",
    alt: "A cursor keeps returning to the search bar to change filters, and each listing it opens gets marked as a mismatch.",
    q: "What do users do?",
    a: "We invited ten study participants to our usability testing lab at Pratt to learn how they used the platform to accomplish tasks along a user journey. We gave them a set of testing tasks and recorded what they did and how they did it to understand how the platform helps or hinders the search and what we can do to help.",
  },
  {
    art: "02-what-users-see",
    alt: "Gaze fixations hop around a results page, staying on the left side and never reaching the map toggle on the right.",
    q: "What do users see?",
    a: "We used Tobii eye-tracking software during our tests to detect what users specifically looked at, what they saw, but more importantly, what they looked for and missed.",
  },
  {
    art: "03-what-users-say",
    alt: "Interview speech bubbles appear, followed by a five-point usability rating scale.",
    q: "What do users say?",
    a: "After testing, we interviewed users about their experience searching for sublets, their experiences on other platforms, and what signals they look out for when deciding who to live with. We also had users complete a SUS (System Usability Scale) survey to set a baseline for the overall experience on the site.",
  },
  {
    art: "04-what-the-site-data-says",
    alt: "Visitor dots split: some go through the search bar, others skip it and land straight on a listing.",
    q: "What does the site data say?",
    a: "We analyzed the past year of site visitor data using Google Analytics to understand historical patterns of usage that no one individual tester could have taught us.",
  },
];

function PlusMinus({ open }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: 30, height: 30, flex: "none", borderRadius: "50%", background: LIME, border: `0.5px solid ${NAVY}`, display: "grid", placeItems: "center" }}
    >
      <svg width="18" height="18" viewBox="0 0 18 18" stroke={NAVY} strokeWidth="1.2" strokeLinecap="round">
        <line x1="1" y1="9" x2="17" y2="9" />
        {!open && <line x1="9" y1="1" x2="9" y2="17" />}
      </svg>
    </span>
  );
}

// The art beside the accordion follows the open item (or the last one opened).
function MethodArt({ index, isMobile }) {
  return (
    <div style={{ position: "relative", flex: 1, minHeight: isMobile ? 280 : 446, background: CREAM }}>
      {METHODS.map((m, k) => (
        <img
          key={m.art}
          src={`${METHOD_ART}/${m.art}.svg`}
          alt={k === index ? m.alt : ""}
          aria-hidden={k === index ? undefined : true}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            opacity: k === index ? 1 : 0,
            transition: "opacity 300ms ease",
          }}
        />
      ))}
    </div>
  );
}

function Methods({ isMobile, open, setOpen }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", width: isMobile ? "100%" : 390, flex: "none" }}>
      {METHODS.map((m, k) => {
        const isOpen = open === k;
        return (
          <div key={m.q} style={{ borderTop: k === 0 ? `0.5px solid ${NAVY}` : "none", borderBottom: `0.5px solid ${NAVY}` }}>
            <h3 style={{ margin: 0 }}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`method-${k}`}
                id={`method-btn-${k}`}
                onClick={() => setOpen(isOpen ? -1 : k)}
                style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "20px 0", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}
              >
                <span style={mono(isMobile ? 16 : 18, { letterSpacing: "2px", lineHeight: "24.8px" })}>{m.q}</span>
                <PlusMinus open={isOpen} />
              </button>
            </h3>
            <div id={`method-${k}`} role="region" aria-labelledby={`method-btn-${k}`} hidden={!isOpen} style={{ paddingBottom: 20, marginTop: -9 }}>
              <p style={sans(16, { lineHeight: "21.76px" })}>{m.a}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- The study: scenarios → tasks ---------- */
const SCENARIOS = [
  ["Annie is unfamiliar with NYC and doesn't know where she wants to live, but she does know her budget and her internship start and end dates.", "Search for listings within time and budget parameters."],
  ["Annie learns the magazine office where she'll be interning is in Williamsburg. She wants to live fairly close since her days will be early and long.", "Narrow your search and find a listing in or near Williamsburg."],
  ["Annie realizes she'd prefer to live with other young women and that she'd like queer-friendly roommates since she identifies as queer.", "Find a listing that is LGBTQIA+ friendly. Then evaluate the quality of the listing and reach out to the lister if the listing meets your criteria."],
];
const LINE = "rgba(153,122,89,0.29)";

// True once an element is `showAt` (0–1) on screen; flips back to false only
// after it has completely left, so entrance animations replay on return.
// Always true with reduced motion, so nothing is ever hidden.
function useInView(ref, showAt = 0.25) {
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (reduced || !el || typeof IntersectionObserver === "undefined") { setShown(true); return undefined; }
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= showAt) setShown(true);      // far enough in: show
      else if (!e.isIntersecting) setShown(false);            // completely gone: reset
    }, { threshold: [0, showAt] });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, showAt, reduced]);
  return reduced ? true : shown;
}

// Style for a card that fades + rises into place `step` beats after `shown`.
// When hiding, there's no transition, so it resets instantly while off screen.
const STEP = 380;                                 // ms between each card in the sequence
const rise = (shown, step) => ({
  opacity: shown ? 1 : 0,
  transform: shown ? "none" : "translateY(18px)",
  transition: shown ? `opacity 500ms ease ${step * STEP}ms, transform 600ms cubic-bezier(.2,.7,.3,1) ${step * STEP}ms` : "none",
});

// The three scenario cards, stacked vertically as wide cards: drawing on the
// left, header + story on the right. A numbered rail runs down the left side.
const SCEN_ART = ["/franksrooms/scenarios/s1", "/franksrooms/scenarios/s2", "/franksrooms/scenarios/s3"];
const SCEN_TITLES = ["The search", "The neighborhood", "The fit"];   // card headers (shown uppercase)
// The usability issue each scenario ran into (shown as a flag inside its card).
const SCEN_ISSUES = [
  "Not being able to confidently use the search and filter tools, and not being able to trust the results.",
  "Not finding the location information she cares about easily.",
  "Not knowing if the lister or future potential roommates are a good fit for her, her lifestyle, and her values.",
];

function Tasks({ isMobile }) {
  return (
    <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" }}>
      {SCENARIOS.map(([s], k) => <ScenarioRow key={k} k={k} s={s} isMobile={isMobile} last={k === SCENARIOS.length - 1} />)}
    </ol>
  );
}

// One row = rail piece + card. Each row watches the scroll on its own, so
// cards rise in one by one as you scroll down to them (and replay on return).
function ScenarioRow({ k, s, isMobile, last }) {
  const ref = useRef(null);
  const shown = useInView(ref, 0.3);
  const ART_W = isMobile ? 217 : 380;            // drawing width; height follows its 217:117 shape
  const card = (
    <div style={{ flex: 1, minWidth: 0, background: LIME50, border: `0.5px solid ${NAVY}`, borderRadius: 16, padding: isMobile ? 18.7 : 28,
                  display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "stretch" : "center", gap: isMobile ? 18 : 40, boxSizing: "border-box", ...rise(shown, 0) }}>
      <div style={{ width: isMobile ? "100%" : ART_W, flex: "none" }}>
        {/* Starts once the card has settled, then replays every 7s while on screen,
            so it's still moving when you look up from reading. */}
        <ReplayArt base={SCEN_ART[k]} w={217} h={117} maxWidth="100%" active={shown} delay={700} loop={7000} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: isMobile ? 8 : 14 }}>
        <h3 style={mono(isMobile ? 16 : 24, { letterSpacing: isMobile ? "2px" : "3px", lineHeight: 1.2, textTransform: "uppercase", fontWeight: 500 })}>{SCEN_TITLES[k]}</h3>
        <p style={sans(isMobile ? 15 : 20, { fontStyle: "italic", lineHeight: isMobile ? "20.35px" : "29px", textWrap: "pretty" })}>{s}</p>
        {/* The usability issue, flagged: a white tab with a little flag icon. */}
        <div style={{ marginTop: 4, background: "#FFFFFF", border: `0.5px solid ${NAVY}`, borderRadius: 10, padding: isMobile ? "10px 12px" : "12px 16px", display: "flex", flexDirection: "column", gap: 6 }}>
          <p style={mono(isMobile ? 12 : 13, { letterSpacing: "1.6px", fontWeight: 500, display: "flex", alignItems: "center", gap: 8, color: "#2514BA" })}>  {/* accent blue */}
            <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true" style={{ flex: "none" }}>
              <path d="M2 15V1.5" stroke={NAVY} strokeWidth="1.8" strokeLinecap="round" />
              <path d="M2.6 2h9l-2.2 3.2 2.2 3.3h-9z" fill={LIME} stroke={NAVY} strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
            The usability issue
          </p>
          <p style={sans(isMobile ? 15 : 17, { lineHeight: isMobile ? "21px" : "24px", textWrap: "pretty" })}>{SCEN_ISSUES[k]}</p>
        </div>
      </div>
    </div>
  );
  if (isMobile) return <li ref={ref} style={{ paddingBottom: last ? 0 : 20 }}>{card}</li>;
  // Desktop: a 40px rail column. The line runs the full height of each row (so the
  // rows join into one line), stopping at the first badge's top and the last badge's bottom.
  return (
    <li ref={ref} style={{ display: "flex", gap: 24, alignItems: "stretch" }}>
      <div aria-hidden="true" style={{ width: 40, flex: "none", display: "flex", flexDirection: "column", alignItems: "center" }}>
        {/* line above the badge (hidden on the first row); grows downward when the row arrives */}
        <div style={{ flex: 1, width: 1.9, background: k === 0 ? "transparent" : LINE, transformOrigin: "top", transform: shown ? "scaleY(1)" : "scaleY(0)", transition: shown ? "transform 400ms ease" : "none" }} />
        <span style={{ width: 28, height: 28, borderRadius: "50%", background: NAVY, color: LIME, display: "grid", placeItems: "center", fontFamily: F.sans, fontWeight: 700, fontSize: 14, flex: "none",
                       opacity: shown ? 1 : 0, transform: shown ? "scale(1)" : "scale(.6)", transition: shown ? "opacity 300ms ease 300ms, transform 400ms cubic-bezier(.3,1.6,.5,1) 300ms" : "none" }}>
          {k + 1}
        </span>
        {/* line below the badge (hidden on the last row) */}
        <div style={{ flex: 1, width: 1.9, background: last ? "transparent" : LINE, transformOrigin: "top", transform: shown ? "scaleY(1)" : "scaleY(0)", transition: shown ? "transform 400ms ease 500ms" : "none" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0, padding: "14px 0", display: "flex" }}>{card}</div>
    </li>
  );
}

/* ---------- The process: 5-step clickable stepper ---------- */
// Content for each step: title, the tags shown under it, and the copy.
const PROCESS = [
  ["Frame the problem", ["Founder interview", "Business goals", "Google Analytics"],
    "We met with the founder to learn FranksRooms' goals, the intended user journey, and what current users were saying. Google Analytics showed us how people actually land on, use, and leave the site."],
  ["Plan the study", ["Task design", "Interview guide", "Screener", "10 participants"],
    <>We wrote tasks and interview questions around one question: how do people find a sublet that fits? <b>We recruited 10 NYC renters, 4 male, 6 female, in their 20s to 30s, who had searched for housing before.</b></>],
  ["Test the site", ["Eye-tracking", "Retrospective think-aloud", "Interviews", "SUS"],
    "In Pratt's Usability Lab, participants worked through the tasks silently while Tobii tracked their gaze. Then we played back their recordings so they could walk us through what they were thinking, followed by an interview and a SUS survey."],
  ["Make sense of the data", ["Affinity mapping", "Gaze analysis", "Triangulation"],
    "We pulled pain points and patterns from the recordings and gaze data, affinity-mapped them into themes, and checked them against Google Analytics to see whether what we saw in the lab matched real site behavior."],
  ["Design & deliver", ["Team recommendations", "Synthesis", "Redesign"],
    "Each teammate mocked up fixes for our findings. Many touched the same pages, so I reviewed every recommendation and synthesized them into one coherent redesign."],
];
// Label widths from the Figma frame, so each label wraps onto two lines the same way.
const PROCESS_LABEL_W = [116, 107, 101, 158, 105];

function Process({ isMobile }) {
  const [step, setStep] = useState(0);                       // which step is open (0–4)
  const [visit, setVisit] = useState(0);                     // bumps on every change, so the icon replays
  const panelRef = useRef(null);
  const inView = useInView(panelRef, 0.35);                  // only animate while the card is on screen
  const last = PROCESS.length - 1;
  const go = (k) => {                                        // clamp to the first/last step
    const next = Math.max(0, Math.min(last, k));
    if (next !== step) { setStep(next); setVisit((v) => v + 1); }
  };
  const dot = isMobile ? 36 : 57;                            // circle size
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      {/* Stepper: labels over circles, joined by one line. Every column is a button. */}
      <div style={{ position: "relative" }}>
        {/* The line sits at the circles' center height, running first circle to last. */}
        <div aria-hidden="true" style={{ position: "absolute", left: isMobile ? "10%" : 58, right: isMobile ? "10%" : 53, bottom: dot / 2, height: 1, background: NAVY }} />
        <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", justifyContent: "space-between", alignItems: "flex-end", position: "relative" }}>
          {PROCESS.map(([label], k) => {
            const on = k === step;
            return (
              <li key={k} style={{ flex: isMobile ? "1 1 0" : "none" }}>
                <button
                  type="button"
                  onClick={() => go(k)}
                  aria-current={on ? "step" : undefined}           // screen readers announce the current step
                  aria-controls="process-panel"
                  style={{ all: "unset", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: isMobile ? 6 : 8, width: isMobile ? "100%" : PROCESS_LABEL_W[k] }}
                >
                  <span style={mono(isMobile ? 10 : 20.95, { textTransform: "uppercase", textAlign: "center", lineHeight: isMobile ? "13px" : "25.7px", letterSpacing: isMobile ? "0.5px" : 0 })}>{label}</span>
                  {/* Circle: lime when current, pale lime otherwise; the thick right border is the offset shadow. */}
                  <span style={{ width: dot, height: dot, borderRadius: "50%", boxSizing: "border-box", background: on ? LIME : LIME50, border: `0.5px solid ${NAVY}`, borderRightWidth: 3, transition: "background 200ms ease" }} />
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* The open step. aria-live reads the new step out when it changes. */}
      <div id="process-panel" ref={panelRef} aria-live="polite" style={{ background: MILK, border: `0.5px solid ${NAVY}`, borderRadius: 18, padding: isMobile ? "24px 20px" : "32px 48px", display: "flex", flexDirection: isMobile ? "column-reverse" : "row", alignItems: "center", justifyContent: "space-between", gap: isMobile ? 20 : 32 }}>
        {/* All five steps' text sits stacked in the same grid cell, with only the
            current one visible. The cell is as tall as the longest step, so the
            card keeps one height and nothing below it jumps when you switch. */}
        <div style={{ width: isMobile ? "100%" : "auto", flex: isMobile ? "none" : "1 1 0", minWidth: 0, display: "grid" }}>   {/* fills all the room the icon leaves */}
          {PROCESS.map(([t, tg, c], k) => (
            <div key={k} aria-hidden={k !== step} style={{ gridArea: "1 / 1", display: "flex", flexDirection: "column", gap: 10, visibility: k === step ? "visible" : "hidden" }}>
              <h3 style={mono(isMobile ? 22 : 28, { letterSpacing: "2px", lineHeight: isMobile ? "28px" : "34px", textTransform: "uppercase", fontWeight: 400, textWrap: "balance" })}>{k + 1}. {t}</h3>
              <p style={mono(12, { textTransform: "uppercase", lineHeight: "21.76px", textWrap: "balance" })}>{tg.join("\u00a0/ ")}</p>
              {/* "pretty" stops a single word from ending up alone on the last line. */}
              <p style={sans(16, { lineHeight: "21.76px", textWrap: "pretty" })}>{c}</p>
            </div>
          ))}
        </div>
        {/* The step's icon (scripts/franksrooms_process.py). key={step} swaps in a new
            one per step; it plays when the card is on screen and again on every change. */}
        <div style={{ width: isMobile ? "100%" : 306, flex: "none" }}>
          <ReplayArt key={step} base={`/franksrooms/process/p${step + 1}`} w={306} h={194} maxWidth="100%" active={inView} version={visit} />
        </div>
      </div>

      {/* Prev / next. Dimmed and disabled at either end. */}
      <div style={{ display: "flex", justifyContent: "center", gap: 22.5 }}>
        {[["Previous step", -1, "arrow-prev"], ["Next step", 1, "arrow-next"]].map(([lbl, d, art]) => {
          const off = step + d < 0 || step + d > last;
          return (
            <button key={lbl} type="button" aria-label={lbl} disabled={off} onClick={() => go(step + d)}
              style={{ all: "unset", cursor: off ? "default" : "pointer", opacity: off ? 0.35 : 1, width: 50, height: 50, borderRadius: "50%", transition: "opacity 200ms ease" }}>
              {/* The "next" artwork is the "prev" one mirrored in Figma, so flip it back here. */}
              <img src={`/franksrooms/process/${art}.svg`} alt="" width={50} height={50} style={{ display: "block", transform: d > 0 ? "scaleX(-1)" : "none" }} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- On this page ---------- */
const TOC = [
  ["tldr", "TL;DR"],
  ["brief", "The Brief"],
  ["methods", "Methods"],
  ["process", "The Process"],
  ["study", "Findings"],
  ["results", "Design Recommendations"],
  ["conclusion", "Conclusion"],
];

// Which section is current.
function useActive(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      let cur = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 160) cur = id;
      }
      setActive(cur);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, [ids]);
  return active;
}

// For each line of the rail, whether it is over a navy band right now, so
// each line switches color as it crosses the edge of a band.
function useOverDark(ref, count) {
  const [dark, setDark] = useState(() => Array(count).fill(false));
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const nav = ref.current;
      if (!nav) return;
      const bands = [...document.querySelectorAll("[data-dark]")].map((el) => el.getBoundingClientRect());
      const next = [...nav.children].map((c) => {
        const r = c.getBoundingClientRect();
        const mid = r.top + r.height / 2;
        return bands.some((b) => b.top <= mid && b.bottom >= mid);
      });
      setDark((prev) => (prev.length === next.length && prev.every((v, k) => v === next[k]) ? prev : next));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [ref, count]);
  return dark;
}

// "Pause animations" switch: stops every looping drawing, video and reel on
// the page (they show their still frame instead). Lives in the side menu, and
// at the top of the TL;DR on phones.
function PauseToggle({ dark }) {
  const paused = useMotionPaused();
  const ink = dark ? "#FFFFFF" : NAVY;
  return (
    <button type="button" aria-pressed={paused} onClick={() => setMotionPaused(!paused)}
      style={{ all: "unset", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 12px", border: `1px solid ${ink}`, borderRadius: 999,
               fontFamily: F.mono, fontSize: 12, letterSpacing: "1.4px", textTransform: "uppercase", color: ink, transition: "color 200ms ease, border-color 200ms ease" }}>
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        {paused ? <path d="M3 1.5 L10.5 6 L3 10.5 Z" fill="currentColor" /> : <><rect x="2" y="1.5" width="3" height="9" rx="1" fill="currentColor" /><rect x="7" y="1.5" width="3" height="9" rx="1" fill="currentColor" /></>}
      </svg>
      {paused ? "Play animations" : "Pause animations"}
    </button>
  );
}

function Rail({ active, onJump }) {
  const ref = useRef(null);
  const dark = useOverDark(ref, TOC.length + 1);
  // Over navy bands: white text, lime pill with navy text for the current item.
  const ink = (k) => (dark[k] ? "#FFFFFF" : NAVY);
  const fade = "color 200ms ease, background-color 200ms ease";
  return (
    <nav ref={ref} aria-label="On this page" style={{ display: "flex", flexDirection: "column", width: 180 }}>
      <p style={mono(14, { letterSpacing: "1.82px", lineHeight: "18.2px", margin: "0 0 12px", color: ink(0), transition: fade })}>On this page</p>
      {TOC.map(([id, label], i) => {
        const on = active === id;
        const d = dark[i + 1];
        const pill = d ? LIME : NAVY;
        const pillInk = d ? NAVY : LIME;
        return (
          <a
            key={id}
            href={`#${id}`}
            onClick={(e) => { e.preventDefault(); onJump(id); }}
            aria-current={on ? "location" : undefined}
            style={{ ...sans(16, { lineHeight: "21px", fontWeight: on ? 500 : 400, color: on ? pillInk : ink(i + 1) }), background: on ? pill : "transparent", padding: "8px 12px", textDecoration: "none", display: "block", marginBottom: 4, transition: fade }}
          >
            {label}
          </a>
        );
      })}
      <div style={{ marginTop: 16 }}><PauseToggle dark={dark[TOC.length]} /></div>
    </nav>
  );
}

/* ---------- Page ---------- */
export default function FranksroomsCaseStudy() {
  const isMobile = useIsMobile();
  const wide = useWide() && !isMobile;
  const reduced = usePrefersReducedMotion();
  const [ids] = useState(() => TOC.map(([id]) => id));
  const active = useActive(ids);
  const [methodOpen, setMethodOpen] = useState(0);
  const [methodArt, setMethodArt] = useState(0);
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });

  const p = { isMobile, wide };
  return (
    <main style={{ background: CREAM, width: "100%", overflowX: "clip", minHeight: "100vh" }}>
      {/* A lime line between navy design sections that sit back to back. */}
      <style>{`section[data-design] + section[data-design] { border-top: 1px solid ${LIME}; }
        /* Keyboard focus ring: lime ring with a navy halo, visible on light and navy bands alike. */
        main button:focus-visible, main a:focus-visible { outline: 3px solid ${LIME} !important; outline-offset: 2px !important; box-shadow: 0 0 0 7px ${NAVY} !important; border-radius: 999px; }`}</style>
      <SiteNav isMobile={isMobile} current="franksrooms" />

      {/* Hero */}
      <header style={{ background: NAVY, padding: isMobile ? "36px 20px" : "47px 132px", display: "flex", flexDirection: "column", gap: 14, textAlign: "center" }}>
        <h1 style={sans(isMobile ? 32 : 49, { color: "#fff", lineHeight: 1.14, letterSpacing: isMobile ? "0.6px" : "1.47px", textWrap: "balance", maxWidth: 1016, margin: "0 auto" })}>
          Like what you see? Using eye-tracking to optimize FranksRooms, a sublet platform.
        </h1>
        <p style={mono(isMobile ? 14 : 18, { color: LIME, letterSpacing: isMobile ? "1.6px" : "2.34px", lineHeight: "23.4px" })}>
          Helping current and future New Yorkers find sublets that fit their needs.
        </p>
      </header>
      {/* Band color matches the video's own background, so wide screens show no seam. */}
      <div style={{ background: "#10094C", lineHeight: 0 }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", aspectRatio: "1280 / 410" }}>
          <StudyVideo
            src="/franksrooms/header.mp4"
            poster="/franksrooms/header-poster.webp"
            alt="A FranksRooms listing card for a Bushwick room pops up in front of a row of Brooklyn brownstones."
          />
        </div>
      </div>
      <div style={{ background: LIME }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: isMobile ? "36px 20px" : "60px 120px", display: "flex", flexDirection: isMobile ? "column" : "row", gap: isMobile ? 28 : 130, boxSizing: "border-box" }}>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
            <p style={mono(18, { fontWeight: 500, lineHeight: 1 })}>The team</p>
            <p style={mono(20, { fontWeight: 300, lineHeight: "28px" })}>Mars Nevada / Arcadia Calimano / Kirsten Segeren / Marianne Benyamin</p>
            <p style={sans(18, { lineHeight: "24px" })}>All team members contributed to both research and design.</p>
          </div>
          <div style={{ width: isMobile ? "auto" : 409, display: "flex", flexDirection: "column", gap: 10 }}>
            <p style={mono(18, { fontWeight: 500, lineHeight: 1 })}>My role</p>
            <p style={mono(20, { fontWeight: 300, lineHeight: "29px", letterSpacing: "0.4px" })}>
              Study design / Test moderation / Interviews / Data analysis / Recommendation synthesis &amp; design
            </p>
          </div>
        </div>
      </div>

      <div style={{ position: "relative" }}>
        {wide && (
          <div style={{ position: "absolute", top: 80, bottom: 0, left: "max(60px, calc(50% - 580px))", zIndex: 5, pointerEvents: "none" }}>
            <div style={{ position: "sticky", top: 24, pointerEvents: "auto" }}>
              <Rail active={active} onJump={jump} />
            </div>
          </div>
        )}

        {/* TL;DR */}
        <Band id="tldr" bg={CREAM} {...p} pad={[80, 80]}>
          <div style={{ border: `0.5px solid ${NAVY}`, borderRadius: 24, padding: isMobile ? "24px 18px" : "32px 44px 44px", display: "flex", flexDirection: "column", gap: 20 }}>
            {isMobile && <div><PauseToggle /></div>}   {/* the side menu (and its toggle) is hidden on phones */}
            <h2 style={sans(isMobile ? 32 : 40, { fontWeight: 700, letterSpacing: "1.23px", lineHeight: "50px" })}>
              TL;DR <span style={{ fontWeight: 400 }}>:)</span>
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 20 }}>
              {[
                ["Who: the client", "01-who", "", <><b>FranksRooms</b> is a platform for users to post and find sublet listings.</>],
                ["What", "02-what", "", <>A usability study to learn how users search for sublets and evaluate listings <b>and</b> listers.</>],
                ["Why", "03-why", "", <>To help FranksRooms users find:<ul style={{ margin: "0", paddingLeft: 22 }}><li><b>Sublets</b> that meet their needs</li><li><b>Roommates</b> they share values with and feel safe living with.</li></ul></>],
                ["How", "04-how", "", <>Moderated in-person lab testing of the site with eye-tracking and interviews. Additional analysis of Google Analytics data.</>],
              ].map(([k, art, , v]) => (
                <div key={k} style={{ background: MILK, border: `0.5px solid ${NAVY}`, borderRadius: 12, padding: 20, display: "flex", flexDirection: "column", gap: 24 }}>
                  <LoopArt base={`/franksrooms/tldr/${art}`} w={344} h={154} />
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <h3 style={eyebrow()}>{k}</h3>
                    <div style={sans(16, { lineHeight: "22px" })}>{v}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ background: LIME50, borderRadius: 12, padding: isMobile ? "24px 20px" : "33px 32px", display: "flex", flexDirection: "column", gap: 20, marginTop: 20 }}>
              <h3 style={{ ...eyebrow(), textAlign: "center" }}>The project</h3>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(3, auto)", justifyContent: "space-around", gap: isMobile ? 20 : 0, textAlign: "center" }}>
                {[
                  ["15", "week sprint"],
                  ["10", "testers & interviews"],
                  ["3", "pages redesigned"],
                ].map(([n, t], k) => (
                  <li key={n} style={{ display: "flex", gap: isMobile ? 0 : 34, alignItems: "stretch" }}>
                    {!isMobile && k > 0 && <span aria-hidden="true" style={{ width: 1, background: NAVY, opacity: 0.6, flex: "none" }} />}
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, width: isMobile ? "auto" : 180, alignItems: "center" }}>
                      <p style={mono(32, { fontWeight: 500, textTransform: "none" })}>{n}</p>
                      <p style={mono(14, { letterSpacing: "1.6px", lineHeight: 1.35 })}>{t}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 20 }}>
              <h3 style={{ ...eyebrow(), textAlign: "center", marginBottom: 6 }}>What we delivered</h3>
              {/* Three cards, each with a looping icon (scripts/franksrooms_tldr.py) */}
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: 20 }}>
                {[
                  ["d1-report", "A report breaking down our findings and our research-backed design recommendations."],
                  ["d2-annotated", "Annotated design files with implementation considerations."],
                  ["d3-metrics", "Success metric planning for future A/B testing."],
                ].map(([art, t]) => (
                  <li key={art} style={{ background: MILK, border: `0.5px solid ${NAVY}`, borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
                    <LoopArt base={`/franksrooms/tldr/${art}`} w={344} h={154} />
                    <p style={sans(16, { lineHeight: "22px", textWrap: "pretty" })}>{t}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Band>

        {/* The Brief */}
        <Band id="brief" bg={SAND} {...p} pad={[80, 80]}>
          <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: isMobile ? 28 : 70, alignItems: "flex-start" }}>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
              <H2 isMobile={isMobile}>The Brief</H2>
              <Lead isMobile={isMobile}><b>FranksRooms</b> connects people looking for sublets they can afford, with people they actually like.</Lead>
              <Lead isMobile={isMobile}>Our team was tasked with understanding the journey users take to find sublets, analyzing how they navigate the platform, and eliminating friction along the way.</Lead>
              <Lead isMobile={isMobile}><b>Our goal?</b></Lead>
              <Lead isMobile={isMobile}>Connect more seekers with listings that fit their needs and turn empty rooms and apartments into homes.</Lead>
            </div>
            <div style={{ flex: 1, width: "100%" }}><ReplayArt base="/franksrooms/brief/brief" w={405} h={372} /></div>
          </div>
        </Band>

        {/* The Methods */}
        <Band id="methods" bg={CREAM} {...p} gap={28}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <H2 isMobile={isMobile}>The Methods</H2>
            <Lead isMobile={isMobile}>We wanted to understand the full picture of how users experience FranksRooms. For this project, we chose methods that answered our questions.</Lead>
          </div>
          <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: isMobile ? 24 : 70, alignItems: "stretch" }}>
            <Methods isMobile={isMobile} open={methodOpen} setOpen={(k) => { setMethodOpen(k); if (k >= 0) setMethodArt(k); }} />
            <MethodArt index={methodArt} isMobile={isMobile} />
          </div>
        </Band>

        {/* The Process (replaces the old Analysis & Synthesis cards) */}
        <Band id="process" bg={SAND} {...p} gap={32}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <H2 center isMobile={isMobile}>The Process</H2>
            <p style={sans(18, { fontWeight: 700, lineHeight: "24.48px", textAlign: "center" })}>Click below to learn more about our process.</p>
          </div>
          <Process isMobile={isMobile} />
        </Band>

        {/* The Study */}
        <Band id="study" bg={CREAM} {...p} gap={64}>
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <H2 center isMobile={isMobile}>What We Learned</H2>
              <Lead center isMobile={isMobile}>From our research, we better understood what a user journey and mindset might look like for a sublet&#8209;seeker on FranksRooms.</Lead>
            </div>
            <div style={{ background: LIME50, border: `0.5px solid ${NAVY}`, borderRadius: 18, padding: isMobile ? "24px 20px" : "32px 48px", display: "flex", flexDirection: isMobile ? "column-reverse" : "row", alignItems: "center", gap: isMobile ? 20 : 70 }}>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                  <h3 style={mono(isMobile ? 24 : 28, { letterSpacing: "2px", lineHeight: 1 })}>Meet Annie*</h3>
                  <p style={sans(16, { lineHeight: "21.76px" })}>Annie is a college student at Ohio State. She just got a summer internship in New York City and needs to find a short-term sublet for the summer.</p>
                  <p style={sans(16, { lineHeight: "21.76px" })}>It’ll be her first time having roommates outside of her college dorm and she’s nervous she won’t like who she ends up with.</p>
                </div>
                <p style={sans(12, { fontStyle: "italic", color: "#595859" })}>*Annie is a persona for storytelling purposes.</p>
              </div>
              <AnnieVideo size={isMobile ? 180 : 286} />
            </div>
          </div>
          <Tasks isMobile={isMobile} />
        </Band>

        {/* Finding 1: redesign up front, research tucked underneath */}
        <DesignSection n={1} id="results" researchBg={SAND} reel={SEARCH_REEL} {...p}
          title="Fixing: The search"
          img="/franksrooms/annie/annie-search.webp"
          imgAlt="Annie frowning at her laptop, chin in hand."
          issue={"Participants kept getting results that didn't match their search criteria, resulting in frustration and distrust. They spent more time trying to double-check if a listing met their criteria than actually reviewing the listing itself. The small type on the search page and lack of highly visible filters also meant search criteria got lost visually during the search."}
          insight={"It's not enough to debug faulty search and filter, we have to guide the user's eyes through the site and help them with cues to quickly establish if a listing fits their needs."}
          intro={<>Annie searches for sublets in NYC, within budget and just for the summer. When she hits search, she's confused. This isn't what she's looking for…</>}
        >
            <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
              <Quote isMobile={isMobile}>“Once I see things that don’t match up to what I was searching, I’m like damn I can’t trust the filter system.” — P9</Quote>
              <StatRow isMobile={isMobile}>
                <Stat n="9/10" isMobile={isMobile}>participants encountered difficulty in search and filtering.</Stat>
                <Stat n="6x" isMobile={isMobile}>Average number of returns to search inputs before a user could complete one task.</Stat>
                <Stat n="25%" source="Google Analytics site data" isMobile={isMobile}>of all site sessions that started on the results page went straight back to the homepage.</Stat>
              </StatRow>
              <Evidence
                title="A lack of filter visibility compounds the issue"
                isMobile={isMobile}
                media={{ src: `${STUDY}/gaze-filters.webp`, video: `${STUDY}/gaze-filters.mp4`, w: 707, h: 399, alt: "Gaze path replay of participant P9 on the FranksRooms homepage, from first entering search criteria to first noticing the location and date fields were empty." }}
              >
                {[
                  <>Even when filters worked, participants were losing them on the page because the <b>filters are small and would scroll away as they scrolled.</b></>,
                  <>Here’s a gaze path replay. It took <b>1 minute and 33 seconds</b> before P9 realized their search criteria wasn’t active.</>,
                ]}
              </Evidence>
            </div>
        </DesignSection>

        {/* Finding 2: redesign up front, research tucked underneath */}
        <DesignSection n={2} id="redesign-2" researchBg={CREAM} reel={LOCATION_REEL} {...p}
          title="Fixing: The neighborhood confusion"
          img="/franksrooms/annie/annie-neighborhood.webp"
          imgAlt="Annie looking up, unsure, imagining a map with a location pin."
          issue={"Location fit is a priority for seekers, but buried map tools, unclear listing titles, small location tags, and a lack of transit information discouraged participants in their search."}
          insight={<>We have to provide critical location information that users expect <b>where</b> they expect it.</>}
          intro={<>Annie looks for sublets near her internship’s office in Williamsburg, but it's hard to quickly check which listings are in which neighborhood…</>}
        >
            <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
              <StatRow isMobile={isMobile}>
                <Stat n="8/10" isMobile={isMobile}>participants struggled with location and map issues</Stat>
                <Stat n="7/10" isMobile={isMobile}>found neighborhood labels unclear or incorrect</Stat>
                <Stat n="47%" source="Google Analytics site data" isMobile={isMobile}>of visitors land directly on listings, bypassing the initial location search.</Stat>
              </StatRow>
              <Evidence
                title="Users are looking at titles for location, but not all titles have it."
                quotes={["“So I like the title like ‘in Bushwick’... but some of these are just ‘I have a studio apartment’ like I didn’t go to that one cause I don’t know where that is.” — P9"]}
                quoteFirst
                isMobile={isMobile}
                media={{ src: `${STUDY}/titles.webp`, w: 799, h: 357, inset: true, alt: "Two listing cards side by side. Left: the listing title has location information. Right: the listing title does not have location information." }}
              />
              <Evidence
                title="There are location tags, but they’re going unseen"
                isMobile={isMobile}
                media={{ src: `${STUDY}/tag-skipping.webp`, video: `${STUDY}/tag-skipping.mp4`, w: 707, h: 397, alt: "Gaze replay of a participant scanning search results and skipping over the location tags at the top left of each card." }}
              >
                In an analysis of gaze data, location tags on the cards in the top left of the cards were usually skipped over since they are far from the main grouping of information on the card. They’re also often incomplete or incorrect.
              </Evidence>
              <Evidence
                title="The map tool is also going undiscovered"
                quotes={["“I didn't even notice they had a map here. I guess this would be helpful.” — P8"]}
                isMobile={isMobile}
                media={{ src: `${STUDY}/left-fixations.webp`, video: `${STUDY}/left-fixations.mp4`, w: 707, h: 400, alt: "Opacity map of where testers looked on the results page: bright areas cluster on the left, away from the map view toggle on the right." }}
              >
                Opacity maps show us where testers are actually looking (see the bright spots), primarily to the left of the page, missing the map view toggle.
              </Evidence>
              <Evidence
                title="Lack of transit information slows users down"
                quotes={[
                  "On Streeteasy, “I love how it shows you what subways you're near.” — P4",
                  "“I want like, you know, it to be close to transportation.” — P9",
                  "Wanted “information on like how close each apartment is to certain things like the train.” — P7",
                ]}
                isMobile={isMobile}
              >
                Users in NYC heavily value information about proximity to transit for their daily commute but the listings do not include that information.
              </Evidence>
            </div>
        </DesignSection>

        {/* Finding 3: redesign up front, research tucked underneath */}
        <DesignSection n={3} id="redesign-3" researchBg={SAND} reel={WELCOME_REEL} {...p}
          title="Fixing: The fit question"
          img="/franksrooms/annie/annie-fit.webp"
          imgAlt="Annie smiling nervously, holding a small pride flag."
          issue={<>While the platform does have compatibility information, it’s often on the profile page of the lister, not the listing itself. <b>And very few profile pages are being seen.</b></>}
          insight={"We have to stop making the user work for the information and bring it to them."}
          intro={<>Living in a new city can be scary, and Annie wants to live with other young queer-friendly women who share her values, don’t mind she’s a bit of an introvert and a little messy. But it's hard to tell which listings and potential future roommates will be a fit for her...</>}
        >
            <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
              <Stat n="65%" source="Google Analytics site data" isMobile={isMobile}>Of user profiles were viewed by two or fewer people.</Stat>
              <StatRow isMobile={isMobile}>
                <Stat n="7/10" isMobile={isMobile}>participants struggled to find information about whom listings were “suitable for,” aka, <b>who was welcome.</b></Stat>
                <Stat n="7/10" isMobile={isMobile}>found lifestyle and values labels were vague and unclear in their meaning or just not specific enough.</Stat>
                <Stat n="30s" source="Google Analytics site data" isMobile={isMobile}>Average time spent on a profile, not enough for reading, just glancing.</Stat>
              </StatRow>
              <Evidence
                title="Listers can have strong preferences on who they live with but that’s buried on the listings"
                quotes={["“I don't want to be shown units that are looking for specifically people who identify as female, because then it's just wasting my time. Why am I having to click in to find that out.” — P3, male"]}
                quoteFirst
                isMobile={isMobile}
                media={{ src: `${STUDY}/suitable-for.webp`, w: 707, h: 155, alt: "Listing page crop showing the “Suitable for” section partway down the page." }}
              >
                Many of the FranksRooms audience are female, and prefer to live with other women but the “Suitable For” section is more than halfway down the listing page.
              </Evidence>
              <Evidence
                title="Lifestyle & values are on the profile, but few are even getting to the profile page"
                isMobile={isMobile}
                media={{ src: `${STUDY}/profile-link.webp`, w: 707, h: 399, alt: "Listing page with the small lister avatar highlighted and a note: users must click here to get to the profile page." }}
              >
                On listing pages, the profile for the lister is small and not obviously clickable compared to other elements on the page.
              </Evidence>
              <Evidence
                title="Lifestyle & values information is buried on the profile & difficult to scan quickly"
                isMobile={isMobile}
                media={{ src: `${STUDY}/lifestyle-gaze.webp`, video: `${STUDY}/lifestyle-gaze.mp4`, w: 680, h: 484, inset: true, alt: "Gaze replay over the profile's Lifestyle section, where each answer tag sits far from its label." }}
              >
                Even when participants got to the profile page, the lifestyle information about listers is at the very bottom, and the gap between the label and the input means users are either not looking at them or are working too hard to read them.
              </Evidence>
              <Evidence
                title="Profiles tell you about the lister, but not the other roommates"
                quotes={[
                  "”But then again, yeah, how would I know if they're LGBTQ-friendly if these profiles only show the people leaving [moving out]?” — P8",
                  "“It looks like it has a roommate with it, so I would want to know a little bit more about the roommate… [While evaluating a listing]” — P10",
                ]}
                isMobile={isMobile}
              >
                Participants noted that details on who the other roommates would be is often missing from both the listing and profiles pages.
              </Evidence>
            </div>
        </DesignSection>

        {/* Conclusion */}
        <Band id="conclusion" bg={CREAM} {...p} gap={36}>
          <H2 isMobile={isMobile}>Conclusion</H2>
          {[
            ["What We Shared", ["We presented these findings and design recommendations to the founder who was really interested in what we had done and surprised by the depth of the research we had completed. He was excited to see if any of the changes would result in improved outcomes. We focused on keeping our recommendations medium-to-easy to implement and shared annotated design files for easier development."]],
            ["What We’d Love to Do Next", ["In the future, it would be interesting to compare the performance of implemented changes against the baseline data from our tests and to perform A/B testing to identify which changes are most successful and the learnings we could leverage across the site. We did ask testers about community features and monetization, but our scope was focused on usability of the main search process. It would be great to be able to design a study to focus on peer-to-peer interactions on the site, especially in terms of improving trust and safety."]],
            ["What I Learned", [
              "I really enjoyed getting to work in a lab setting with eye-tracking software. Gaze data reveals what humans forget to say, or don’t know how to verbalize. I also enjoyed getting to synthesize design recommendations from such a diverse group of thinkers, getting to understand their rationale and how to cohere choices into a unified design.",
              "From FranksRooms, I got to learn the importance of following the user journey and diving deep into every interaction, no matter how small, because the little things add up to something as big as how someone finds a home and future friends.",
            ]],
          ].map(([head, paras]) => (
            <div key={head} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <h3 style={mono(isMobile ? 20 : 24, { letterSpacing: "2px", lineHeight: 1.25 })}>{head}</h3>
              {paras.map((t, k) => <p key={k} style={sans(isMobile ? 17 : 18, { lineHeight: "27px", textWrap: "pretty", maxWidth: 820 })}>{t}</p>)}
            </div>
          ))}
        </Band>
      </div>
    </main>
  );
}
