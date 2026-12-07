import React from "react";
import SiteNav from "./SiteNav.jsx";
import BeforeAfterReel from "./BeforeAfterReel.jsx";
import { C, F, useIsMobile } from "./tnsShared.jsx";
import { FRAMES, REELS } from "./franksroomsReels.js";

// Unlinked preview page for the FranksRooms before/after reels, so they can be
// reviewed before the case study page itself is built. Route: #/franksrooms-reels
const HEADINGS = [
  "So we made some design changes...",
  "Which led us to these design changes...",
  "Finally, we made these design changes...",
];

export default function FranksroomsReelsPreview() {
  const isMobile = useIsMobile();
  return (
    <div style={{ background: C.navy, minHeight: "100vh" }}>
      <SiteNav isMobile={isMobile} />
      <main style={{ maxWidth: 880, margin: "0 auto", padding: isMobile ? "32px 20px 80px" : "64px 0 120px", boxSizing: "border-box" }}>
        {REELS.map((reel, n) => (
          <section key={reel.id} style={{ marginBottom: isMobile ? 64 : 120 }}>
            <p style={{ margin: "0 0 8px", fontFamily: F.mono, fontSize: 13, letterSpacing: "0.08em", textTransform: "uppercase", color: C.lime100 }}>
              Finding {n + 1}
            </p>
            <h2 style={{ margin: "0 0 24px", fontFamily: F.sans, fontWeight: 700, fontSize: isMobile ? 24 : 32, color: "#FFFFFF" }}>
              {HEADINGS[n]}
            </h2>
            <BeforeAfterReel reel={reel} frames={FRAMES} isMobile={isMobile} />
          </section>
        ))}
      </main>
    </div>
  );
}
