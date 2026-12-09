// Chart 2 — NYC Leading Causes of Death: disparities by sex, race and
// ethnicity, in age-adjusted rates. Ported from the Observable notebook
// 62dbeda8633b06da. A year player (replaces Scrubber) and a zoom slider
// (replaces Inputs.range) control the chart.

import { useEffect, useRef, useState } from "react"; // React hooks
import * as Plot from "@observablehq/plot"; // Same library as the notebook
import * as d3 from "d3"; // Only used to read the CSV
import { usePrefersReducedMotion, useIsMobile } from "../tnsShared.jsx"; // Reduced-motion and phone checks
import { useWidth, useData, DataStatus, ChartFrame, DataTable, INK, controlLabel } from "./shared.jsx";

// The years the player steps through: 2007 to 2021.
const YEARS = d3.range(2007, 2022);

// Same as the notebook's `raceRename`: long dataset names → short axis labels.
// Its keys also decide which groups are shown (Unknown and Other are left out).
const raceRename = {
  "White Non-Hispanic": "White",
  "Black Non-Hispanic": "Black",
  "Hispanic": "Hispanic",
  "Asian and Pacific Islander": "AAPI",
};

// Reads the CSV. autoType turns "2021" into 2021 and "414.59" into 414.59;
// empty rate cells become null.
const loadData = () => d3.csv("/data/leading-causes.csv", d3.autoType);

export default function LeadingCauses() {
  const data = useData(loadData); // All 2,102 rows (or null while loading)
  const [year, setYear] = useState(YEARS[0]); // Replaces `viewof byYear = Scrubber(...)`
  const [playing, setPlaying] = useState(false); // Scrubber's play/pause state
  const [xMax, setXMax] = useState(400); // Replaces `viewof xMax = Inputs.range(...)`
  const isMobile = useIsMobile(); // true under 900px
  // Replaces `width`. Desktop needs 760px for the cause names on the right;
  // on phones the names move above each panel, so the chart can fit the screen.
  const [boxRef, width] = useWidth(isMobile ? 320 : 760);
  const chartRef = useRef(null); // Where the chart goes
  const reduceMotion = usePrefersReducedMotion(); // Respect the OS "reduce motion" setting

  // The player: while playing, move to the next year every second,
  // looping back to 2007 after 2021 (Scrubber's default behaviour).
  useEffect(() => {
    if (!playing) return undefined; // Paused: do nothing
    const id = setInterval(() => {
      setYear((y) => (y === YEARS[YEARS.length - 1] ? YEARS[0] : y + 1)); // Next year, or loop
    }, 1000); // `delay: 1000` in the notebook
    return () => clearInterval(id); // Stop the timer when paused or unmounted
  }, [playing]);

  // If someone has "reduce motion" on, don't leave the chart auto-playing.
  useEffect(() => { if (reduceMotion) setPlaying(false); }, [reduceMotion]);

  useEffect(() => {
    if (!Array.isArray(data) || !width) return undefined; // Wait for data + width

    // Same as the notebook's `yearData`, but keeping only the four groups
    // listed in raceRename. (The notebook's "Other Race/Ethnicity" filter
    // missed the dataset's spelling "Other Race/ Ethnicity"; this avoids that.)
    const yearData = data.filter((d) => d.Year === year && d["Race Ethnicity"] in raceRename);

    // From here down is the notebook cell, unchanged apart from where
    // `width`, `xMax` and `yearData` come from.
    const chart = Plot.plot({
      height: isMobile ? 1650 : 1100, // Phones: extra height for the names above each panel
      width, // Fill the measured box
      marginRight: isMobile ? 12 : 220, // Desktop: room for cause names on the right
      marginLeft: isMobile ? 66 : 80, // Room for race/ethnicity labels on the left
      marginTop: isMobile ? 36 : undefined, // Phones: room for the first cause name
      fy: isMobile ? { padding: 0.5 } : undefined, // Phones: gaps between panels, tall enough for 3-line names
      grid: true,
      x: { domain: [0, xMax], nice: false, axis: isMobile ? "bottom" : "both", // Phones: bottom only, so the top axis doesn't collide with the first cause name
         label: "Age Adjusted Death Rate" }, // Zoom sets the max
      y: { inset: 5, tickFormat: (d) => raceRename[d] ?? d, domain: Object.keys(raceRename) }, // Short labels
      symbol: { legend: true }, // Circle = Female, plus = Male legend
      color: {
        domain: Object.keys(raceRename),
        range: ["#FF7500", "#FFFF00", "#FFB5DE", "#26AF64"], // Orange, yellow, pink, green
        legend: true,
      },
      style: { backgroundColor: INK, color: "#ffffff" },
      ariaLabel: `Age-adjusted death rates in New York City, ${year}, by leading cause, race and ethnicity, and sex`,
      marks: [
        // Cause names. Desktop: wrapped labels on the right (the notebook's axis).
        // Phones: no side axis; instead each name is written just above its panel.
        isMobile
          ? Plot.text(
              [...new Set(yearData.map((d) => d["Leading Cause"]))], // One label per cause shown this year
              {
                fy: (d) => d, // Put each label in its cause's panel…
                text: (d) => d,
                frameAnchor: "top-left", // …at the panel's top-left corner…
                lineAnchor: "bottom", // …sitting on top of it,
                dy: -6, // with a small gap above the outline
                fill: "#ffffff",
                fontSize: 11,
                // Wrap to the panel's width (lineWidth is in ems, i.e. multiples of the 11px font size).
                lineWidth: Math.floor((width - 66 - 12) / 11),
              }
            )
          : Plot.axisFy({ lineWidth: 15, lineHeight: 1.5, fontSize: 12 }),
        isMobile ? Plot.axisFy({ label: null, ticks: [] }) : null, // Hide the default side axis on phones
        Plot.frame(), // Outline around each cause's panel
        Plot.dot(yearData, {
          x: "Age Adjusted Death Rate",
          y: "Race Ethnicity",
          fy: "Leading Cause", // One panel per cause
          stroke: "Race Ethnicity", // Colour by group
          symbol: "Sex", // Circle vs plus
          // Tooltip. Desktop: the notebook's settings. Phones: narrower and smaller, and
          // Plot picks the side that fits, so it never spills off the screen edge.
          // Short labels on phones, so the box is narrow enough to fit beside any dot
          // without Plot cutting values off with "…". The cause is left out because
          // it's already written above each panel.
          tip: isMobile
            ? {
                fill: INK, lineHeight: 1.4, fontSize: 11,
                format: { x: false, y: false, fy: false, stroke: false, symbol: false, Group: true, Rate: true, Sex: true },
              }
            : { fill: INK, lineWidth: 20, lineHeight: 1.5, fontSize: 12, preferredAnchor: "top-left" },
          clip: true, // Hide dots past the zoom limit instead of drawing outside
          sort: { fy: "x", reduce: "max", reverse: true }, // Deadliest causes on top
          // Extra tooltip-only fields used by the phone tooltip above.
          channels: isMobile
            ? { Group: (d) => raceRename[d["Race Ethnicity"]], Rate: "Age Adjusted Death Rate", Sex: "Sex" }
            : undefined,
        }),
      ],
    });

    // Plot's legends come back on a white-ish figure; make their text readable on dark.
    chart.style.color = "#ffffff";
    chart.style.background = INK;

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

    chartRef.current.append(chart); // Show it
    return () => chart.remove(); // Clear before the next draw
  }, [data, year, xMax, width, isMobile]);

  // The table version: the year on screen, deadliest rates first.
  const tableRows = Array.isArray(data)
    ? data
        .filter((d) => d.Year === year && d["Race Ethnicity"] in raceRename)
        .sort((a, b) => (b["Age Adjusted Death Rate"] ?? -1) - (a["Age Adjusted Death Rate"] ?? -1))
        .map((d) => ({ ...d, group: raceRename[d["Race Ethnicity"]] })) // Short group names, like the chart
    : [];

  return (
    <>
    <ChartFrame label="Leading causes of death chart">
      {/* Controls row: play button and year slider. */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 28px", alignItems: "center", marginBottom: 12 }}>
        {/* Play / pause — a real button, with its state announced. */}
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={playing}
          style={{ ...controlLabel, background: "transparent", border: "1px solid currentColor", borderRadius: 6, padding: "6px 14px", cursor: "pointer" }}
        >
          {playing ? "Pause" : "Play"}
        </button>
        {/* Year slider — the Scrubber's bar. Dragging it also pauses playback. */}
        <label style={{ ...controlLabel, display: "inline-flex", alignItems: "center", gap: 10 }}>
          Year
          <input
            type="range"
            min={YEARS[0]}
            max={YEARS[YEARS.length - 1]}
            step={1}
            value={year}
            onChange={(e) => { setPlaying(false); setYear(+e.target.value); }}
          />
          {/* aria-live reads the new year aloud as it changes. */}
          <output aria-live="polite" style={{ minWidth: 40 }}>{year}</output>
        </label>
      </div>
      <div ref={boxRef}>
        {Array.isArray(data) ? <div ref={chartRef} /> : <DataStatus data={data} />}
      </div>
      {/* Zoom sits below the chart. */}
      <div style={{ marginTop: 12 }}>
          {/* Zoom — the notebook's Inputs.range([10, 400], {step: 10}). */}
          <label style={{ ...controlLabel, display: "inline-flex", alignItems: "center", gap: 10 }}>
            Zoom
            <input type="range" min={10} max={400} step={10} value={xMax} onChange={(e) => setXMax(+e.target.value)} />
            <output style={{ minWidth: 32 }}>{xMax}</output>
          </label>
      </div>
    </ChartFrame>
    {/* Same data as a table; follows the year slider. */}
    {Array.isArray(data) && (
      <DataTable
        id="cod-table"
        caption={`Age-adjusted death rates per 100,000, New York City, ${year}`}
        columns={[
          { key: "Leading Cause", label: "Cause" },
          { key: "group", label: "Group" }, // Race/ethnicity; short so the table fits phones
          { key: "Sex", label: "Sex" },
          { key: "Age Adjusted Death Rate", label: "Rate", numeric: true },
        ]}
        rows={tableRows}
      />
    )}
    </>
  );
}
