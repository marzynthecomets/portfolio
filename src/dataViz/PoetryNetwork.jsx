// Chart 3 — Poetry Foundation theme network. Ported from the Observable
// notebook fac26cc87afdc667. This one is plain D3 (not Plot): a force
// layout where each circle is a theme tag and each line joins two tags
// that appear on the same poems. Drag nodes; scroll or pinch to zoom.

import { useEffect, useRef } from "react"; // React hooks
import * as d3 from "d3"; // D3 does the physics and the drawing
import { usePrefersReducedMotion } from "../tnsShared.jsx";
import { useData, DataStatus, ChartFrame, DataTable, INK, controlLabel } from "./shared.jsx";

// Loads both JSON files at once and builds what the notebook called `graphData`.
const loadData = async () => {
  const [rawNodes, links] = await Promise.all([
    d3.json("/data/poetry-nodes.json"), // All 117 tags, each with its parent group
    d3.json("/data/poetry-links.json"), // The 70 tag pairs, each with a count ("value")
  ]);
  // Add up each tag's link values. This becomes the node's size ("weight").
  const weight = new Map();
  for (const l of links) {
    weight.set(l.source, (weight.get(l.source) ?? 0) + l.value);
    weight.set(l.target, (weight.get(l.target) ?? 0) + l.value);
  }
  // Keep only the tags that have links (19 of them), with their weight attached.
  const nodes = rawNodes.filter((n) => weight.has(n.id)).map((n) => ({ ...n, weight: weight.get(n.id) }));
  return { nodes, links };
};

// The notebook drew at 1200×700. We keep that drawing size and let the
// browser scale it to fit the box (via viewBox), so it works on any screen.
const W = 1200;
const H = 700;

export default function PoetryNetwork() {
  const graphData = useData(loadData); // { nodes, links } or null while loading
  const boxRef = useRef(null); // Where the SVG goes
  const reduceMotion = usePrefersReducedMotion(); // Skip the grow-in animation if asked

  useEffect(() => {
    if (!graphData || graphData instanceof Error) return undefined; // Wait for data

    // D3's simulation changes the objects you give it (adds x, y, etc.).
    // Copy them so a redraw starts fresh instead of reusing old positions.
    const nodes = graphData.nodes.map((d) => ({ ...d }));
    const links = graphData.links.map((d) => ({ ...d }));

    // Bigger weight = bigger circle. Square-root so area (not radius) tracks the number.
    const radius = d3.scaleSqrt().domain([0, d3.max(nodes, (n) => n.weight)]).range([4, 30]);

    // The physics engine: positions only, no drawing yet.
    const simulation = d3.forceSimulation(nodes)
      .force("link", d3.forceLink(links).id((d) => d.id).distance(150)) // Links pull together
      .force("charge", d3.forceManyBody().strength(-800)) // Everyone pushes everyone apart
      .force("center", d3.forceCenter(W / 2, H / 2)); // Keep the group in the middle

    // The SVG. viewBox + width:100% = draw at 1200×700, display at whatever fits.
    const svg = d3.create("svg")
      .attr("viewBox", [0, 0, W, H])
      .attr("width", "100%")
      .attr("role", "img") // Screen readers treat the whole graph as one image…
      .attr("aria-label", `Network of ${nodes.length} poetry themes that appear alongside death, sized by how often they co-occur`) // …described by this
      .style("display", "block")
      .style("height", "auto")
      .style("background-color", INK)
      .style("font", "14px 'DM Sans', sans-serif");

    // Everything goes in one group, so zooming moves it all together.
    const zoomLayer = svg.append("g");

    // Zoom between half size and 4×; apply the zoom to the group.
    const zoom = d3.zoom()
      .scaleExtent([0.5, 4])
      .on("zoom", (event) => zoomLayer.attr("transform", event.transform));
    svg.call(zoom); // Turn zooming on

    // A colour for each parent group of tags.
    const color = d3.scaleOrdinal(d3.schemeSet3);

    // The lines between tags.
    const line = zoomLayer.selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke", "#aaa")
      .attr("stroke-width", 1);

    // The circles.
    const circle = zoomLayer.selectAll("circle")
      .data(nodes)
      .join("circle")
      .attr("r", reduceMotion ? (d) => radius(d.weight) : 0) // Start at 0 so they can grow in
      .attr("fill", (d) => color(d.group))
      .style("cursor", "grab");

    // Grow each circle in, one after another (skipped for reduced motion).
    if (!reduceMotion) {
      circle.transition()
        .delay((d, i) => i * 50)
        .duration(500)
        .attr("r", (d) => radius(d.weight));
    }

    // The tag names.
    const label = zoomLayer.selectAll("text")
      .data(nodes)
      .join("text")
      .attr("pointer-events", "none") // So clicks go to the circle, not the text
      .attr("fill", "#eee")
      .attr("stroke", INK) // Dark outline behind the letters, for legibility over lines
      .attr("stroke-width", 3)
      .attr("paint-order", "stroke")
      .text((d) => d.id);

    // Every "tick" the physics moves things a little; redraw to match.
    simulation.on("tick", () => {
      line
        .attr("x1", (d) => d.source.x)
        .attr("y1", (d) => d.source.y)
        .attr("x2", (d) => d.target.x)
        .attr("y2", (d) => d.target.y);
      circle
        .attr("cx", (d) => d.x)
        .attr("cy", (d) => d.y);
      label
        .attr("x", (d) => d.x + radius(d.weight) + 4) // Just right of the circle
        .attr("y", (d) => d.y + 5);
    });

    // Dragging, same three steps as the notebook:
    // 1. Start: wake the physics up.
    function dragStart(event) {
      if (!event.active) simulation.alphaTarget(0.5).restart();
    }
    // 2. Move: pin the node to the pointer.
    function dragMove(event) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }
    // 3. End: let it settle and let go of the node.
    function dragEnd(event) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }
    circle.call(d3.drag().on("start", dragStart).on("drag", dragMove).on("end", dragEnd));

    boxRef.current.append(svg.node()); // Put the SVG on the page

    // Cleanup — replaces the notebook's `invalidation.then(() => simulation.stop())`.
    return () => {
      simulation.stop(); // Stop the physics
      svg.remove(); // Take the SVG off the page
    };
  }, [graphData, reduceMotion]);

  const ready = graphData && !(graphData instanceof Error); // Data loaded OK?

  return (
    <>
    <ChartFrame label="Poetry theme network chart" outlined>
      {/* Directions from usability testing: people didn't know the nodes move. */}
      <p style={{ ...controlLabel, margin: "0 0 8px" }}>Click and drag!</p>
      {ready ? <div ref={boxRef} /> : <DataStatus data={graphData} />}
    </ChartFrame>
    {/* The network as a table: every pair of themes joined by a line,
        strongest connections first. */}
    {ready && (
      <DataTable
        id="poetry-table"
        caption="Connections between themes in Tennyson's poems about death"
        columns={[
          { key: "source", label: "Theme" },
          { key: "target", label: "Connected theme" },
          { key: "value", label: "Times tagged together", numeric: true },
        ]}
        rows={[...graphData.links].sort((a, b) => b.value - a.value)}
      />
    )}
    </>
  );
}
