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

// Watches a scrollable box and reports whether there's more to see.
// Used to show "scroll" prompts only when they're actually needed.
//   moreRight — content continues past the right edge
//   moreDown  — content continues past the bottom edge
//   scrolled  — the person has already scrolled (so the prompt can go away)
// `active` re-attaches the watcher when the box appears (e.g. a table opening).
export function useScrollState(active = true) {
  const ref = useRef(null); // The scrollable box
  const [state, setState] = useState({ moreRight: false, moreDown: false, scrolled: false });

  useEffect(() => {
    const el = ref.current;
    if (!active || !el) return undefined;
    // Re-check sizes: is the content bigger than the box, and where are we?
    const update = () => {
      setState((prev) => {
        const next = {
          moreRight: el.scrollLeft + el.clientWidth < el.scrollWidth - 2, // 2px slack for rounding
          moreDown: el.scrollTop + el.clientHeight < el.scrollHeight - 2,
          scrolled: prev.scrolled || el.scrollLeft > 24 || el.scrollTop > 24, // Stays true once scrolled
        };
        // Only update if something changed, to avoid extra redraws.
        return next.moreRight === prev.moreRight && next.moreDown === prev.moreDown && next.scrolled === prev.scrolled ? prev : next;
      });
    };
    update(); // Check once now
    el.addEventListener("scroll", update, { passive: true }); // …on every scroll
    const ro = new ResizeObserver(update); // …when the box resizes
    ro.observe(el);
    // …and when the chart inside it is drawn or redrawn (it arrives after first render).
    const mo = new MutationObserver(update);
    mo.observe(el, { childList: true, subtree: true });
    return () => { el.removeEventListener("scroll", update); ro.disconnect(); mo.disconnect(); };
  }, [active]);

  return [ref, state];
}

// Light scrollbars for the dark boxes. Without these, browsers draw a black
// scrollbar on the near-black background, so people can't see it.
// Rendered once on the page (see DataViz.jsx).
export function ScrollbarStyles() {
  return (
    <style>{`
      .dv-scroll { scrollbar-color: rgba(255,252,247,0.55) transparent; scrollbar-width: thin; color-scheme: dark; }
      .dv-scroll::-webkit-scrollbar { height: 8px; width: 8px; }
      .dv-scroll::-webkit-scrollbar-track { background: transparent; }
      .dv-scroll::-webkit-scrollbar-thumb { background: rgba(255,252,247,0.55); border-radius: 4px; }
    `}</style>
  );
}

// Small prompt, e.g. "Scroll sideways →". aria-hidden because screen-reader
// users don't scroll visually; they get the data table instead.
export function ScrollHint({ children }) {
  return (
    <p aria-hidden="true" style={{ ...controlLabel, margin: "0 0 8px", opacity: 0.8 }}>
      {children}
    </p>
  );
}

// The dark rounded box each chart sits in. If the chart is wider than the
// screen (phones), the box scrolls sideways rather than crushing the chart,
// shows a "Scroll sideways" prompt until the person scrolls, and fades out
// the right edge so it's clear there's more.
// `outlined` adds a hairline white border, for charts with no edges of their own.
export function ChartFrame({ children, label, outlined = false }) {
  const [scrollRef, { moreRight, scrolled }] = useScrollState();
  return (
    <div>
      {/* The prompt sits above the box and only appears when the chart is cut off. */}
      {moreRight && !scrolled && <ScrollHint>Scroll sideways →</ScrollHint>}
      {/* position: relative so the fade can sit on top of the box's right edge */}
      <div style={{ position: "relative" }}>
        <div
          ref={scrollRef}
          className="dv-scroll" // Light scrollbar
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
        {/* Right-edge fade: a hint that the chart continues. Gone at the end. */}
        {moreRight && (
          <div
            aria-hidden="true"
            style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: 40, pointerEvents: "none", borderRadius: "0 8px 8px 0", background: `linear-gradient(to right, transparent, ${INK})` }}
          />
        )}
      </div>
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

// ---------------------------------------------------------------------------
// "Show data table" toggle, placed under a chart.
// Screen readers and keyboards can't explore a chart's dots, but they handle
// tables well. This shows the same data the chart is showing right now.
//
// Props:
//   caption — what the table is (read aloud first by screen readers)
//   columns — [{ key, label, numeric? }]; numeric columns are right-aligned
//   rows    — array of objects with those keys
//   id      — unique id, so the button can say which table it opens
export function DataTable({ caption, columns, rows, id }) {
  const [open, setOpen] = useState(false); // Hidden until asked for
  const [tableScrollRef, { moreDown, scrolled }] = useScrollState(open); // For the "scroll for more" prompt; watches once the table is open
  return (
    <div style={{ marginTop: 12 }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)} // Toggle open/closed
        aria-expanded={open} // Screen readers hear "expanded" / "collapsed"
        aria-controls={id} // …and which element it opens
        style={{ ...controlLabel, background: "transparent", border: "1px solid currentColor", borderRadius: 6, padding: "6px 14px", cursor: "pointer" }}
      >
        {open ? "Hide data table" : "Show data table"}
      </button>
      {open && (
        // Scroll box so long tables don't push the page down forever.
        // tabIndex lets keyboard users focus it and scroll with arrow keys.
        <div
          id={id}
          ref={tableScrollRef}
          className="dv-scroll" // Light scrollbar
          tabIndex={0}
          role="region"
          aria-label={`${caption}, scrollable`}
          style={{ marginTop: 12, maxHeight: 420, overflow: "auto", border: "0.5px solid rgba(255,252,247,0.5)", borderRadius: 8 }}
        >
          <table style={{ borderCollapse: "collapse", width: "100%", fontFamily: F.sans, fontSize: 13, color: C.sand50 }}>
            {/* The caption names the table; visible so sighted users see it too. */}
            <caption style={{ ...controlLabel, textAlign: "left", padding: "12px 12px 8px", textTransform: "none" }}>
              {caption} ({rows.length.toLocaleString()} rows)
            </caption>
            <thead>
              <tr>
                {columns.map((c) => (
                  // scope="col" tells screen readers this header labels its column.
                  // position: sticky keeps headers visible while scrolling.
                  <th
                    key={c.key}
                    scope="col"
                    style={{ ...controlLabel, position: "sticky", top: 0, background: INK, textAlign: c.numeric ? "right" : "left", padding: "8px 10px", borderBottom: "0.5px solid rgba(255,252,247,0.5)", verticalAlign: "bottom" }}
                  >
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      style={{ padding: "6px 10px", verticalAlign: "top", textAlign: c.numeric ? "right" : "left", borderBottom: "0.5px solid rgba(255,252,247,0.15)", fontVariantNumeric: "tabular-nums" }}
                    >
                      {r[c.key] ?? "—" /* Show a dash for missing values */}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {/* Prompt under the table until the person scrolls inside it. */}
      {open && moreDown && !scrolled && (
        <div style={{ marginTop: 8 }}><ScrollHint>Scroll inside the table for more ↓</ScrollHint></div>
      )}
    </div>
  );
}
