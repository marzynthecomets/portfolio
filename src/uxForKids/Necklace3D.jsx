// Kid Mars's bead necklace (from the last photo), in 3D with Three.js.
// Eight glossy oval beads with little clear spacers, hanging in a U on a string.
// Grab a bead and drag it, or sweep the pointer through the string to set it
// swinging. Enter or space gives it a shake.
//
// Physics is simple "verlet": points joined by links of fixed length, pulled
// down by gravity, pinned at the two top ends. Three.js only draws the result.
// Like the 3D words, Three.js loads only when this scrolls near, the loop
// pauses off screen, and reduced-motion visitors get a still necklace.

import { useEffect, useRef } from "react";
import { useInView, useReducedMotion } from "./hooks.js";
import { makeStudio } from "./Words3D.jsx";

// Bead colors left to right, as in the photo.
const BEADS = ["#D6DD3F", "#E5484A", "#F4EFE8", "#3A9BDE", "#F59433", "#36B95A", "#F3A2C0", "#D6DD3F"];
const BEAD_LEN = 15; // Half-length of an oval bead along the string (px)
const BEAD_W = 10.5; // Half-width
const SPACER = 5.5; // Half-length of a clear spacer (a small oblong bead)
const BARE = 3; // Links of bare string at each end, up to the knots
const H = 230; // Canvas height (px): room for the U to hang and swing

// Props:
//   width, height  size of the drawing area (px)
//   left, right    where the two ends of the string are tied, [x, y] inside that area
//   targetRef      optional: an element (like the sketch sheet) that receives the pointer.
//                  The necklace then floats over it without blocking it: a press that
//                  lands on a bead grabs the bead, anything else goes to the element.
//   style          extra styles for the drawing area (e.g. absolute positioning)
export default function Necklace3D({ width = 440, height = H, left, right, targetRef, style, label = true }) {
  const boxRef = useRef(null);
  const reduced = useReducedMotion();
  const [watchRef, visible] = useInView({ once: false, rootMargin: "200px 0px", threshold: 0 });
  const stage = useRef(null); // Everything Three.js and the physics need, once built
  const opts = { W: width, H: height, left: left || [width / 2 - 150, 26], right: right || [width / 2 + 150, 26] };

  // Build the scene the first time it's near the screen.
  useEffect(() => {
    if (!visible || stage.current) return;
    let cancelled = false;
    build(boxRef.current, opts).then((st) => {
      if (cancelled) { st.dispose(); return; }
      stage.current = st;
      if (reduced) { for (let i = 0; i < 600; i++) st.step(); st.render(); }
    });
    return () => { cancelled = true; };
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  // Run the loop only while visible (and not for reduced motion).
  useEffect(() => {
    if (!visible || reduced) return undefined;
    let raf;
    const tick = () => { const st = stage.current; if (st) { st.step(); st.render(); } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, reduced]);

  useEffect(() => () => stage.current?.dispose(), []);

  const pos = (e) => { const r = boxRef.current.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const st = () => stage.current;

  // Pointer handling on another element: listen in the capture phase, and when a press
  // grabs a bead, keep that press (and the click after it) from reaching the element.
  useEffect(() => {
    const el = targetRef?.current;
    if (!el) return undefined;
    let dragging = false, swallowClick = false;
    const down = (e) => { if (st()?.grab(pos(e))) { dragging = true; swallowClick = true; e.stopPropagation(); e.preventDefault(); el.setPointerCapture?.(e.pointerId); } };
    const move = (e) => st()?.move(pos(e));
    const up = (e) => { if (dragging) { dragging = false; e.stopPropagation(); } st()?.release(); };
    const leave = () => { if (!dragging) st()?.leave(); };
    const click = (e) => { if (swallowClick) { swallowClick = false; e.stopPropagation(); e.preventDefault(); } };
    el.addEventListener("pointerdown", down, true);
    el.addEventListener("pointermove", move, true);
    el.addEventListener("pointerup", up, true);
    el.addEventListener("pointercancel", up, true);
    el.addEventListener("pointerleave", leave, true);
    el.addEventListener("click", click, true);
    return () => {
      el.removeEventListener("pointerdown", down, true); el.removeEventListener("pointermove", move, true);
      el.removeEventListener("pointerup", up, true); el.removeEventListener("pointercancel", up, true);
      el.removeEventListener("pointerleave", leave, true); el.removeEventListener("click", click, true);
    };
  }, [targetRef]); // eslint-disable-line react-hooks/exhaustive-deps

  const own = !targetRef; // Standalone: the drawing area handles its own pointer
  return (
    <div ref={watchRef} style={{ position: "relative", width, maxWidth: "100%", height, ...style, pointerEvents: own ? "auto" : "none" }}>
      <div
        ref={boxRef}
        tabIndex={own ? 0 : undefined}
        role={label ? "img" : undefined}
        aria-label={label ? "Kid Mars's necklace in 3D: eight candy-colored oval beads with small clear beads between, on a string. Drag a bead or sweep through it to make it swing." : undefined}
        aria-hidden={label ? undefined : true}
        onPointerDown={own ? (e) => { if (st()?.grab(pos(e))) e.currentTarget.setPointerCapture?.(e.pointerId); } : undefined}
        onPointerMove={own ? (e) => st()?.move(pos(e)) : undefined}
        onPointerUp={own ? () => st()?.release() : undefined}
        onPointerCancel={own ? () => st()?.release() : undefined}
        onPointerLeave={own ? () => st()?.leave() : undefined}
        onKeyDown={own ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); st()?.shake(); } } : undefined}
        style={{ position: "absolute", inset: 0, cursor: own ? "grab" : undefined, touchAction: "pan-y", outlineOffset: 4,
          filter: "drop-shadow(0 5px 3px rgba(16,9,76,.22))" /* A soft shadow, as if it's lying on the paper */ }}
      />
    </div>
  );
}

async function build(box, { W, H, left, right }) {
  const THREE = await import("three");

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);
  renderer.toneMapping = THREE.NeutralToneMapping;
  const canvas = renderer.domElement;
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none";
  box.appendChild(canvas);

  // Orthographic camera in pixels: x right, y down (we flip y when placing meshes).
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, W, 0, -H, -200, 200);
  camera.position.z = 100;
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-1, 2, 3);
  scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x8a6a88, 0.7));
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(makeStudio(THREE), 0.02).texture;

  // ---- The chain of points: bare string, then bead / spacer / bead …, then bare string ----
  const kinds = [];
  for (let i = 0; i < BARE; i++) kinds.push("bare");
  BEADS.forEach((c, i) => { kinds.push(c); if (i < BEADS.length - 1) kinds.push("spacer"); });
  for (let i = 0; i < BARE; i++) kinds.push("bare");
  const half = (k) => (k === "bare" ? 0 : k === "spacer" ? SPACER : BEAD_LEN);
  const radius = (k) => (k === "spacer" ? 4.6 : k === "bare" || k === "knot" ? 0 : BEAD_W + 1); // For bumping into each other
  const kindsAll = ["knot", ...kinds, "knot"];
  const rest = []; // Each link's length: beads sit snug against their neighbors
  for (let i = 0; i < kindsAll.length - 1; i++) rest.push(Math.max(12, half(kindsAll[i]) + half(kindsAll[i + 1]) + 1));
  const pts = kindsAll.map((kind, i) => {
    const t = i / (kindsAll.length - 1);
    const x = left[0] + (right[0] - left[0]) * t, y = left[1] + (right[1] - left[1]) * t + Math.sin(Math.PI * t) * 110;
    return { kind, x, y, px: x, py: y };
  });

  // ---- Meshes ----
  const beadGeo = new THREE.SphereGeometry(1, 32, 20);
  // Clear glassy plastic: mostly see-through, with a bright shine.
  const spacerMat = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.05, transmission: 0.7, thickness: 3, transparent: true, opacity: 0.7, clearcoat: 1, clearcoatRoughness: 0.05 });
  const meshes = pts.map((p) => {
    if (p.kind === "knot" || p.kind === "bare") return null;
    let m;
    if (p.kind === "spacer") {
      m = new THREE.Mesh(beadGeo, spacerMat);
      m.scale.set(SPACER, 4.6, 4.4); // A small oblong, like the clear beads in the photo
    } else {
      // Glossy candy plastic, a little see-through like the real beads.
      const mat = new THREE.MeshPhysicalMaterial({ color: p.kind, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.3 });
      m = new THREE.Mesh(beadGeo, mat);
      m.scale.set(BEAD_LEN, BEAD_W, BEAD_W * 0.9);
    }
    scene.add(m);
    return m;
  });
  const cordMat = new THREE.MeshStandardMaterial({ color: "#C9C4D6", roughness: 0.6 });
  let cord = null;

  // ---- Physics ----
  let grabbed = -1, pointer = null, lastPointer = null;
  const last = pts.length - 1;
  const step = () => {
    for (let i = 1; i < last; i++) {
      const p = pts[i]; if (i === grabbed) continue;
      const vx = (p.x - p.px) * 0.98, vy = (p.y - p.py) * 0.98;
      p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 0.45;
    }
    if (pointer && lastPointer && grabbed < 0) { // Sweeping through nudges the beads it passes
      const dx = pointer[0] - lastPointer[0], dy = pointer[1] - lastPointer[1];
      for (let i = 1; i < last; i++) {
        const d = Math.hypot(pts[i].x - pointer[0], pts[i].y - pointer[1]);
        if (d < 26) { pts[i].x += dx * 0.55 * (1 - d / 26); pts[i].y += dy * 0.55 * (1 - d / 26); }
      }
    }
    if (pointer) lastPointer = pointer.slice();
    if (grabbed > 0 && pointer) { const g = pts[grabbed]; g.x = Math.max(10, Math.min(W - 10, pointer[0])); g.y = Math.max(10, Math.min(H - 16, pointer[1])); g.px = g.x; g.py = g.y; }
    for (let it = 0; it < 14; it++) {
      pts[0].x = left[0]; pts[0].y = left[1]; pts[last].x = right[0]; pts[last].y = right[1];
      for (let i = 0; i < last; i++) {
        const a = pts[i], b = pts[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
        const wa = i === 0 || i === grabbed ? 0 : 1, wb = i + 1 === last || i + 1 === grabbed ? 0 : 1;
        if (!(wa + wb)) continue;
        const f = (d - rest[i]) / d / (wa + wb);
        a.x += dx * f * wa; a.y += dy * f * wa; b.x -= dx * f * wb; b.y -= dy * f * wb;
      }
      for (let i = 1; i < last; i++) pts[i].y = Math.min(H - 16, pts[i].y);
      // Beads are solid: push apart any two that overlap (neighbors are handled by the links).
      for (let i = 1; i < last; i++) {
        const ri = radius(pts[i].kind); if (!ri) continue;
        for (let j = i + 2; j < last; j++) {
          const rj = radius(pts[j].kind); if (!rj) continue;
          const a = pts[i], b = pts[j];
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = ri + rj;
          if (d >= min) continue;
          const wa = i === grabbed ? 0 : 1, wb = j === grabbed ? 0 : 1; if (!(wa + wb)) continue;
          const f = (min - d) / d / (wa + wb);
          a.x -= dx * f * wa; a.y -= dy * f * wa; b.x += dx * f * wb; b.y += dy * f * wb;
        }
      }
    }
  };

  const render = () => {
    for (let i = 1; i < last; i++) {
      const m = meshes[i]; if (!m) continue;
      const a = Math.atan2(pts[i + 1].y - pts[i - 1].y, pts[i + 1].x - pts[i - 1].x);
      m.position.set(pts[i].x, -pts[i].y, 0);
      m.rotation.set(0, 0, -a); // Line up with the string
    }
    // Rebuild the string as a thin tube through the points.
    if (cord) { scene.remove(cord); cord.geometry.dispose(); }
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p.x, -p.y, -2)));
    cord = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 1.1, 6, false), cordMat);
    scene.add(cord);
    renderer.render(scene, camera);
  };

  return {
    step,
    render,
    grab(p) {
      let best = -1, bd = 28;
      pts.forEach((q, i) => { if (i === 0 || i === last) return; const d = Math.hypot(q.x - p[0], q.y - p[1]); if (d < bd) { bd = d; best = i; } });
      grabbed = best; pointer = p; return best > 0;
    },
    move(p) { pointer = p; },
    release() { grabbed = -1; },
    leave() { grabbed = -1; pointer = null; lastPointer = null; },
    shake() { for (let i = 1; i < last; i++) { pts[i].px -= (Math.random() - 0.5) * 20; pts[i].py += 8 + Math.random() * 8; } },
    dispose() {
      renderer.dispose(); pmrem.dispose(); beadGeo.dispose(); spacerMat.dispose();
      cord?.geometry.dispose(); canvas.remove();
    },
  };
}
