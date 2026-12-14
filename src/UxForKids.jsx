// UX for Kids Reflection (#/ux-for-kids), under Curiosity Corner in the nav.
// Mars's interactive reflection for UX Design for Kids (Pratt, Fall 2026).
//
// The page is assembled from pieces in src/uxForKids/:
//   content.js     every word on the page (edit copy there)
//   IntroBeats.jsx the opening scrollytelling and its toys
//   Stages.jsx     the developmental-stage timeline and detail view
//   VerbStudio.jsx "Communicate," the three studio projects, and the closing

import { useEffect } from "react"; // Runs page setup (the tab title)
import SiteNav from "./SiteNav.jsx"; // Site-wide top nav
import { useIsMobile } from "./tnsShared.jsx"; // True under 900px wide
import { PAGE } from "./uxForKids/content.js";
import IntroBeats, { INTRO_CSS } from "./uxForKids/IntroBeats.jsx";
import Stages, { STAGES_CSS } from "./uxForKids/Stages.jsx";
import VerbStudio, { VERB_CSS } from "./uxForKids/VerbStudio.jsx";
import { ICON_CSS } from "./uxForKids/Icons.jsx";
import { INK, MUTED, PAPER, FONT } from "./uxForKids/look.js";

export default function UxForKids() {
  const isMobile = useIsMobile();

  // Browser tab title while this page is open.
  useEffect(() => {
    const prev = document.title;
    document.title = `${PAGE.title} — Mars Nevada`;
    return () => { document.title = prev; }; // Put it back when leaving
  }, []);

  return (
    <main style={{ background: PAPER, color: INK, minHeight: "100vh", overflowX: "hidden" }}>
      {/* All of this page's CSS, gathered from each piece */}
      <style>{ICON_CSS + INTRO_CSS + STAGES_CSS + VERB_CSS}</style>
      <SiteNav isMobile={isMobile} current="ux-for-kids" />

      {/* Title block: small, so the story starts almost right away */}
      <header style={{ padding: isMobile ? "48px 20px 0" : "80px 64px 0", maxWidth: 1200, margin: "0 auto" }}>
        <p style={{ margin: "0 0 12px", fontFamily: FONT.mono, fontSize: 13, letterSpacing: "0.08em", textTransform: "uppercase", color: MUTED }}>
          {PAGE.eyebrow}
        </p>
        <h1 style={{ margin: 0, fontFamily: FONT.display, fontWeight: 400, fontSize: isMobile ? 40 : 72, lineHeight: 1.05, color: INK }}>
          {/* Break after the question mark: "Designing for Kids?" / "Not Child's Play" */}
          {PAGE.title.split(/(?<=\?) /).map((part, i) => (
            <span key={i} style={{ display: "block" }}>{part}</span>
          ))}
        </h1>
        <p aria-hidden="true" style={{ margin: "32px 0 0", fontFamily: FONT.mono, fontSize: 13, color: MUTED }}>Scroll ↓</p>
      </header>

      <IntroBeats isMobile={isMobile} />
      <Stages isMobile={isMobile} />
      <VerbStudio isMobile={isMobile} />
    </main>
  );
}
