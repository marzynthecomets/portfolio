// Chart 1 — NYC Historical Vital Records: Index to Digitized Death
// Certificates (1862–1948). Ported from the Observable notebook
// d5fa0c6159728dd8. One dot per death certificate, by first name and year,
// filtered by county.

import { useEffect, useRef, useState } from "react"; // React hooks
import * as Plot from "@observablehq/plot"; // The same Plot library the notebook uses
import * as d3 from "d3"; // Only used here to read the CSV
import { useWidth, useData, DataStatus, ChartFrame, DataTable, INK, controlLabel } from "./shared.jsx";

// The five NYC counties, in the notebook's order (Kings = Brooklyn, Richmond = Staten Island).
const COUNTIES = ["Bronx", "Kings", "Manhattan", "Queens", "Richmond"];

// Replaces the notebook's `FileAttachment("11-29 - Sheet2 (3).csv").csv({typed: true})`.
// d3.autoType does what {typed: true} did: "1862" becomes the number 1862.
const loadData = () => d3.csv("/data/death-certificates.csv", d3.autoType);

export default function DeathCertificates() {
  const data = useData(loadData); // The 3,926 rows (or null while loading)
  const [county, setCounty] = useState("Kings"); // Replaces `viewof county = Inputs.radio(...)`
  const [boxRef, width] = useWidth(720); // Replaces the notebook's `width`; never narrower than 720px
  const chartRef = useRef(null); // The empty box the chart gets placed into

  useEffect(() => {
    // Wait until we have data (and it isn't an error) and know our width.
    if (!Array.isArray(data) || !width) return undefined;

    // Everything from here to `.plot({...})` is the notebook cell, unchanged
    // except that `width` and `county` now come from React instead of Observable.
    const chart = Plot.dot(
      data.filter((d) => d.county === county), // Only this county's certificates
      Plot.dodgeY({
        x: "year", // Horizontal position: year of death
        fy: "first", // One row ("facet") per first name
        anchor: "middle", // Stack dots up and down from the row's centre line
        r: 2.5, // Dot radius in px
        padding: 0.5, // Gap between neighbouring dots
        stroke: "#ffe2ad", // Pale gold outline
        // Hover tooltip: dark box, and only the fields we list below.
        tip: {
          fill: INK,
          fontSize: 12,
          lineHeight: 1.25,
          format: { "First Name": true, "Last Name": true, "Age": true, x: false, fy: false, stroke: false },
        },
        // Extra fields that only appear in the tooltip.
        channels: {
          "First Name": "first",
          "Last Name": "last",
          "Age": "age",
          "Year of Death": "year",
          "County": "county",
        },
      })
    ).plot({
      fy: { grid: true }, // A faint line through each name's row
      height: 1300, // Tall enough for 33 name rows
      width, // Fill the box we measured
      marginLeft: 60, // Room for the first names on the left
      style: { backgroundColor: INK, color: "#ffffff" }, // Dark chart, white text
      x: { type: "linear", tickFormat: "d", axis: "both" }, // Years as plain numbers, axis top and bottom
      y: { label: null }, // No y label (the stacks have no units)
      ariaLabel: `Death certificates in ${county} County, 1862–1948, by first name and year`,
    });

    // Plot shrinks charts to fit by default; on phones that makes the text
    // unreadable, so keep full size and let the frame scroll sideways.
    chart.style.maxWidth = "none";
    chart.style.margin = "0"; // Browsers give <figure> a 40px side margin by default; remove it
    // With legends, Plot wraps the chart in a <figure>, and the SVG inside
    // has its own shrink-to-fit rule — turn that off too.
    chart.querySelectorAll("svg").forEach((svg) => { svg.style.maxWidth = "none"; });
    // Plot labels its internal groups ("dot", "tip"), which screen readers
    // can't use and which breaks ARIA rules. Read the chart as one image
    // (its ariaLabel) and leave the details to the data table below.
    const mainSvg = chart.tagName === "svg" ? chart : chart.querySelector(":scope > svg"); // The chart itself, not a legend swatch
    mainSvg.setAttribute("role", "img");
    chart.querySelectorAll("g[aria-label]").forEach((g) => g.removeAttribute("aria-label"));

    chartRef.current.append(chart); // Put the finished SVG into our box
    return () => chart.remove(); // Remove it before drawing the next one
  }, [data, county, width]); // Redraw when the data arrives, the county changes or the width changes

  // The table version: this county's certificates, oldest first.
  const tableRows = Array.isArray(data)
    ? data.filter((d) => d.county === county).sort((a, b) => a.year - b.year || String(a.first).localeCompare(b.first))
    : [];

  return (
    <>
    <ChartFrame label="Death certificates by first name chart">
      {/* County picker — real radio buttons, so keyboards and screen readers work. */}
      <fieldset style={{ border: "none", margin: "0 0 12px", padding: 0, display: "flex", flexWrap: "wrap", gap: 16 }}>
        <legend style={{ ...controlLabel, marginBottom: 8 }}>County</legend>
        {COUNTIES.map((c) => (
          <label key={c} style={{ ...controlLabel, textTransform: "none", display: "inline-flex", gap: 6, alignItems: "center", cursor: "pointer" }}>
            <input
              type="radio"
              name="dc-county" // Same name = one group, only one can be picked
              value={c}
              checked={county === c}
              onChange={() => setCounty(c)} // Picking a county redraws the chart
            />
            {c}
          </label>
        ))}
      </fieldset>
      {/* The box we measure (for width) and the box the chart goes into. */}
      <div ref={boxRef}>
        {Array.isArray(data) ? <div ref={chartRef} /> : <DataStatus data={data} />}
      </div>
    </ChartFrame>
    {/* Same data as a table, for screen readers and keyboard users. */}
    {Array.isArray(data) && (
      <DataTable
        id="dc-table"
        caption={`Death certificates in ${county} County`}
        columns={[
          { key: "year", label: "Year of death", numeric: true },
          { key: "first", label: "First name" },
          { key: "last", label: "Last name" },
          { key: "age", label: "Age" },
        ]}
        rows={tableRows}
      />
    )}
    </>
  );
}
