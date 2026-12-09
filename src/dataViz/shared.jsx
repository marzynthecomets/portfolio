// Shared pieces for the data viz page: a width-measuring hook, the chart
// "frame" that holds each chart, and the dark colour the notebooks used.

import { useEffect, useRef, useState } from "react"; // React hooks we need
import { C, F } from "../tnsShared.jsx"; // Site colours and fonts

// The dark background from the Observable notebooks (#201E17).
export const INK = "#201E17";

// Observable notebooks give every cell a live `width` variable that follows
// the page. Websites don't have that, so this hook rebuilds it: it watches a
// box on the page and reports how wide it is, re-reporting when it resizes.
// `min` stops charts from squeezing below a readable width on phones —
// the frame scrolls sideways instead.
export function useWidth(min = 0) {
  const ref = useRef(null); // Handle on the box we measure
  const [width, setWidth] = useState(0); // 0 until the first measurement

  useEffect(() => {
    const el = ref.current; // The real DOM element
    if (!el) return undefined; // Nothing rendered yet: nothing to watch
    // ResizeObserver calls us back whenever the element's size changes
    // (window resize, phone rotation, sidebar opening, etc.).
    const ro = new ResizeObserver(([entry]) => {
      // Round down so tiny sub-pixel changes don't redraw the chart.
      setWidth(Math.max(min, Math.floor(entry.contentRect.width)));
    });
    ro.observe(el); // Start watching
    return () => ro.disconnect(); // Stop watching when the chart leaves the page
  }, [min]);

  return [ref, width]; // Attach `ref` to a div, read `width` for the chart
}

// Fetches a data file from /public/data once, and hands back the parsed rows.
// `load` is a function like () => d3.csv(url, d3.autoType).
// Returns null while loading, the data when done, or an Error if it failed.
export function useData(load) {
  const [data, setData] = useState(null); // null means "still loading"
  useEffect(() => {
    let alive = true; // Guards against setting state after leaving the page
    load()
      .then((rows) => alive && setData(rows)) // Success: store the rows
      .catch((err) => alive && setData(err)); // Failure: store the error
    return () => { alive = false; }; // Cleanup when the component unmounts
    // `load` is defined once per chart file, so we only fetch on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return data;
}

// A small status line shown while data loads or if it fails.
export function DataStatus({ data }) {
  if (data instanceof Error) {
    return <p style={statusStyle}>Couldn't load this chart's data.</p>;
  }
  return <p style={statusStyle} aria-live="polite">Loading data…</p>;
}
const statusStyle = { color: C.sand100, fontFamily: F.mono, fontSize: 14, padding: 24, margin: 0 };

// The dark rounded box each chart sits in. If the chart is wider than the
// screen (phones), the box scrolls sideways rather than crushing the chart.
// `outlined` adds a hairline white border, for charts with no edges of their own.
export function ChartFrame({ children, label, outlined = false }) {
  return (
    <div
      // A labelled region lets screen-reader users jump to / skip each chart.
      role="region"
      aria-label={label}
      // tabIndex lets keyboard users focus the box to scroll it sideways.
      tabIndex={0}
      style={{
        background: INK, // Notebook background colour
        color: "#FFFFFF", // Axis text colour
        borderRadius: 8, // Soft corners to match the site's cards
        border: outlined ? "0.5px solid #FFFFFF" : "none", // Hairline frame when asked for
        overflowX: "auto", // Sideways scroll if the chart is wider than the box
        padding: "16px 12px",
      }}
    >
      {children}
    </div>
  );
}

// The look shared by the chart controls (radios, slider, play button):
// DM Mono caps, like the site's eyebrows.
export const controlLabel = {
  fontFamily: F.mono,
  fontSize: 13,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: C.sand100,
};
