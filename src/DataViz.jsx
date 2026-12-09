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
      "Each dot is one death certificate, placed by year of death and grouped by the person's first name. Pick a county to compare. Hover a dot for the name and age.",
    source: "NYC Historical Vital Records, Index to Digitized Death Certificates",
    Chart: DeathCertificates,
  },
  {
    id: "leading-causes",
    title: "NYC Leading Causes of Death",
    summary:
      "Age-adjusted death rates per 100,000 people by leading cause, race and ethnicity (colour) and sex (circle = female, plus = male), 2007–2021. Press Play to step through the years, or use Zoom to look closely at the smaller causes.",
    source: "NYC Open Data, New York City Leading Causes of Death",
    Chart: LeadingCauses,
  },
  {
    id: "poetry-network",
    title: "Poetry Foundation: Themes That Travel With Death",
    summary:
      "Each circle is a theme tag that appears on poems tagged Death; lines join themes that share poems. Bigger circles co-occur more. Living and Sorrow & Grieving sit closest to Death. Drag circles to rearrange; scroll or pinch to zoom.",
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
          Three studies of death and memory in public data, built with Observable Plot and D3.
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
