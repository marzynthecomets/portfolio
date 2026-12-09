// Data viz page (#/data-viz). Preview only: not linked from the nav yet.
// Holds the three charts ported from Mars's Observable notebooks.

import SiteNav from "./SiteNav.jsx"; // Site-wide top nav
import { C, F, DM_SANS_OPSZ, useIsMobile } from "./tnsShared.jsx"; // Colours, fonts, phone check
import { tsSize, tsLead } from "./typeScale.js"; // The site's type scale
import DeathCertificates from "./dataViz/DeathCertificates.jsx";
import LeadingCauses from "./dataViz/LeadingCauses.jsx";
import PoetryNetwork from "./dataViz/PoetryNetwork.jsx";

// Each section: a heading, a short plain-text summary (also what screen-reader
// users get in place of the picture), a source line, and the chart.
const SECTIONS = [
  {
    id: "death-certificates",
    title: "NYC Historical Vital Records: Index to Digitized Death Certificates (1862–1948)",
    summary:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse.", // Placeholder: Mars writes this
    source: "NYC Historical Vital Records, Index to Digitized Death Certificates",
    Chart: DeathCertificates,
  },
  {
    id: "leading-causes",
    title: "NYC Leading Causes of Death",
    summary:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse.", // Placeholder: Mars writes this
    source: "NYC Open Data, New York City Leading Causes of Death",
    Chart: LeadingCauses,
  },
  {
    id: "poetry-network",
    title: "Poetry Foundation", // Notebook title; rename anytime
    summary:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse.", // Placeholder: Mars writes this
    source: "Poetry Foundation tags",
    Chart: PoetryNetwork,
  },
];

export default function DataViz() {
  const isMobile = useIsMobile(); // true under 900px
  return (
    <div style={{ background: C.sand50, minHeight: "100vh", color: C.navy }}>
      <SiteNav isMobile={isMobile} current="data-viz" />
      <main style={{ maxWidth: 1200, margin: "0 auto", padding: isMobile ? "32px 16px 80px" : "64px 40px 120px" }}>
        {/* Page title */}
        <h1 style={{ margin: "0 0 12px", fontFamily: F.sans, ...DM_SANS_OPSZ, fontWeight: 700, fontSize: tsSize("h1"), lineHeight: tsLead("h1") }}>
          Data Visualization
        </h1>
        <p style={{ margin: "0 0 56px", fontFamily: F.sans, fontSize: tsSize("body"), lineHeight: tsLead("body"), maxWidth: "62ch" }}>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. {/* Placeholder: Mars writes this */}
        </p>

        {SECTIONS.map(({ id, title, summary, source, Chart }) => (
          <section key={id} id={id} aria-labelledby={`${id}-h`} style={{ marginBottom: isMobile ? 64 : 96 }}>
            <h2 id={`${id}-h`} style={{ margin: "0 0 12px", fontFamily: F.sans, ...DM_SANS_OPSZ, fontWeight: 700, fontSize: tsSize("h2"), lineHeight: tsLead("h2"), maxWidth: "28ch" }}>
              {title}
            </h2>
            <p style={{ margin: "0 0 8px", fontFamily: F.sans, fontSize: tsSize("body"), lineHeight: tsLead("body"), maxWidth: "62ch" }}>
              {summary}
            </p>
            {/* Source line, in the eyebrow style */}
            <p style={{ margin: "0 0 20px", fontFamily: F.mono, fontSize: tsSize("small"), letterSpacing: "0.06em", textTransform: "uppercase", color: C.cardBorder }}>
              Source: {source}
            </p>
            <Chart />
          </section>
        ))}
      </main>
    </div>
  );
}
