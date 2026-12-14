// The "cute / fun / flashy" lockup as real 3D letters (Three.js).
//   cute   → soft pink clay (matte, lumpy surface)
//   fun    → shiny orange toy plastic (glossy clear coat)
//   flashy → purple chrome (a mirror that reflects a fake photo studio)
// Hovering or tapping a word makes it react: cute squishes, fun hops,
// flashy spins. The whole lockup leans toward your cursor.
//
// Three.js is big, so it's only downloaded once this section is about to
// scroll into view, and the drawing loop pauses whenever it's off screen.

import { useEffect, useRef, useState } from "react";
import { FONT } from "./look.js";

// ---------------------------------------------------------------------------
// SETTINGS: change these to restyle the words. Everything below reads them.
// ---------------------------------------------------------------------------
export const WORDS_3D = [
  {
    text: "cute",
    // Where it sits: x/y in "letter heights" from the center, z is toward you
    x: -1.17, y: 0.43, z: 0,
    tilt: 0.08, // Rotation in radians (0.08 ≈ 5°); positive leans up to the right
    color: "#EE7BDD", // Pink from your flat mockup
    roughness: 0.9, // 0 = mirror smooth, 1 = totally matte. Clay is matte.
    metalness: 0, // 0 = not metal at all
    clearcoat: 0, // A glossy varnish layer on top. Clay has none.
    lumps: 0.55, // How bumpy the clay surface looks (0 = perfectly smooth)
    sheen: 0.5, // Soft fuzzy glow at the edges, like velvet or dusty clay
    depth: 0.42, // How thick the letters are
    round: 0.07, // How rounded the edges are (the bevel)
    hover: "squish", // What it does when you touch it
  },
  {
    text: "fun",
    x: 1.45, y: 0.44, z: 0.25, // Slightly in front of "cute" so it overlaps it, like the mockup
    tilt: -0.13, // Leans down to the right
    color: "#F2A24C",
    roughness: 0.28,
    metalness: 0,
    clearcoat: 1, // Full glossy varnish = toy plastic
    lumps: 0,
    sheen: 0,
    depth: 0.36,
    round: 0.05,
    hover: "hop",
  },
  {
    text: "flashy",
    x: 0.28, y: -0.54, z: 0.1,
    tilt: 0.05,
    color: "#E0C8FF", // Chrome has no color of its own; this tints the reflections purple
    roughness: 0.05, // Almost perfectly smooth = sharp mirror reflections
    metalness: 1, // Fully metal
    clearcoat: 0,
    lumps: 0,
    sheen: 0,
    depth: 0.32,
    round: 0.045,
    hover: "spin",
  },
];

// The font file lives in /public, so the browser can fetch it by URL.
const FONT_URL = "/ux-for-kids/Caprasimo-Regular.ttf";

// ---------------------------------------------------------------------------
// The component
// ---------------------------------------------------------------------------
export default function Words3D({ isMobile }) {
  const boxRef = useRef(null); // The div the canvas goes into
  const [status, setStatus] = useState("waiting"); // waiting → loading → ready, or "flat" if 3D fails

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;

    let cleanup = () => {}; // Filled in once the 3D scene exists
    let cancelled = false; // Set if the component goes away mid-load

    // Step 1: wait until the section is near the screen (200px early),
    // so people who never scroll this far never download Three.js.
    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return; // Not close yet
        nearby.disconnect(); // We only need to start once
        setStatus("loading");
        start(box, isMobile)
          .then((stop) => {
            if (cancelled) stop(); // Component vanished while loading: tidy up
            else { cleanup = stop; setStatus("ready"); }
          })
          .catch((err) => {
            console.warn("3D words fell back to flat text:", err); // e.g. no WebGL
            if (!cancelled) setStatus("flat");
          });
      },
      { rootMargin: "200px" }
    );
    nearby.observe(box);

    return () => { cancelled = true; nearby.disconnect(); cleanup(); };
  }, [isMobile]);

  return (
    <div
      ref={boxRef}
      aria-hidden="true" // Screen readers get the words from the sentence instead
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: isMobile ? "4 / 3" : "2 / 1", // Shape of the 3D window
        maxWidth: 1000,
        margin: "0 auto",
        touchAction: "pan-y", // Let people scroll the page while touching the canvas
      }}
    >
      {/* Flat version: shows while loading, and stays if 3D isn't possible */}
      {status !== "ready" && <FlatWords isMobile={isMobile} />}
    </div>
  );
}

// The same lockup in flat CSS text, matching your mockup. Used before the 3D
// arrives and on devices without WebGL.
function FlatWords({ isMobile }) {
  // How big one "letter height" is, as a share of the box, at the camera
  // distance used below (worked out from the camera's field of view).
  const unitX = isMobile ? 16.5 : 14.3; // % of the box width
  const unitY = isMobile ? 22 : 28.7; // % of the box height
  return (
    <div style={{ position: "absolute", inset: 0, containerType: "size", fontFamily: "Caprasimo, " + FONT.display, lineHeight: 1 }}>
      {WORDS_3D.map((w) => (
        <span
          key={w.text}
          style={{
            position: "absolute",
            left: `${50 + w.x * unitX}%`, // Same layout numbers as the 3D
            top: `${50 - w.y * unitY}%`,
            fontSize: `${unitY}cqh`, // One letter height, like the 3D
            transform: `translate(-50%, -50%) rotate(${-w.tilt}rad)`,
            color: w.metalness ? "#B98BF7" : w.color, // Chrome can't be flat, so use plain purple
          }}
        >
          {w.text}
        </span>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Building the 3D scene. Returns a function that tears it all down.
// ---------------------------------------------------------------------------
async function start(box, isMobile) {
  // Load Three.js and its helpers only now (Vite splits these into their own file).
  const THREE = await import("three");
  const { TTFLoader } = await import("three/examples/jsm/loaders/TTFLoader.js");
  const { Font } = await import("three/examples/jsm/loaders/FontLoader.js");
  const { TextGeometry } = await import("three/examples/jsm/geometries/TextGeometry.js");

  // Fetch the font and turn it into shapes Three.js can extrude.
  const fontBytes = await (await fetch(FONT_URL)).arrayBuffer();
  const font = new Font(new TTFLoader().parse(fontBytes));

  // The renderer draws into a <canvas>. alpha: true = see-through background.
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Sharp, but not too slow on retina
  renderer.toneMapping = THREE.NeutralToneMapping; // Tames bright highlights without washing out the colors
  const canvas = renderer.domElement;
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  box.appendChild(canvas);

  const scene = new THREE.Scene();
  // Camera: 30° field of view, looking at the middle from a little way back.
  const camera = new THREE.PerspectiveCamera(30, 2, 0.1, 100);
  camera.position.set(0, 0, isMobile ? 8.5 : 6.5); // Further back on phones so it fits the narrower box

  // Lights. Most of the look comes from the reflections (below), these add shape.
  const sun = new THREE.DirectionalLight(0xffffff, 1.5); // One strong light from upper front-right
  sun.position.set(3, 5, 6);
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a6a88, 0.6)); // Soft fill: white from above, mauve from below

  // Reflections: build a pretend photo studio (a gradient sky plus glowing
  // light strips), photograph it in every direction, and let shiny
  // materials reflect that photo. This is what makes the chrome look like chrome.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTexture = pmrem.fromScene(makeStudio(THREE), 0.02).texture;
  scene.environment = envTexture;

  // A bumpy "normal map" texture that makes the clay look hand-pressed.
  const lumpTexture = makeLumps(THREE);

  // Build each word.
  const group = new THREE.Group(); // Holds all three words so they can lean together
  scene.add(group);
  const words = WORDS_3D.map((w) => {
    const geometry = new TextGeometry(w.text, {
      font,
      size: 1, // Letter height = 1 unit; the x/y positions above are in these units
      depth: w.depth,
      curveSegments: 10, // Smoothness of curves
      bevelEnabled: true, // Rounded edges
      bevelThickness: w.round * 1.2,
      bevelSize: w.round,
      bevelSegments: 6, // Smoothness of the rounded edge
    });
    geometry.center(); // Move the word's middle to (0,0,0) so it spins around its own center

    // MeshPhysicalMaterial does clay, plastic and chrome with the same knobs.
    const material = new THREE.MeshPhysicalMaterial({
      color: w.color,
      roughness: w.roughness,
      metalness: w.metalness,
      clearcoat: w.clearcoat,
      clearcoatRoughness: 0.06,
      sheen: w.sheen,
      sheenRoughness: 0.8,
      sheenColor: new THREE.Color("#ffffff"),
      normalMap: w.lumps ? lumpTexture : null,
      normalScale: new THREE.Vector2(w.lumps, w.lumps),
      envMapIntensity: w.metalness ? 1.2 : 0.7, // Chrome gets full reflections; clay and plastic fewer, so their colors stay rich
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(w.x, w.y, w.z);
    mesh.rotation.z = w.tilt;
    mesh.userData = { ...w, kick: 0 }; // "kick" = time left in its hover reaction
    group.add(mesh);
    return mesh;
  });

  // Keep the canvas sized to its box.
  const resize = () => {
    const { width, height } = box.getBoundingClientRect();
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const sizeWatcher = new ResizeObserver(resize);
  sizeWatcher.observe(box);
  resize();

  // ----- Pointer: lean toward the cursor, and find which word it's over -----
  const pointer = new THREE.Vector2(0, 0); // -1..1 across the canvas
  const ray = new THREE.Raycaster(); // Shoots a line from the camera through the cursor
  let hovered = null; // The word currently under the cursor
  const onMove = (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(words)[0]?.object || null;
    if (hit && hit !== hovered && hit.userData.kick <= 0) hit.userData.kick = 1; // Start its reaction
    hovered = hit;
    canvas.style.cursor = hit ? "pointer" : "default";
  };
  const onLeave = () => { pointer.set(0, 0); hovered = null; };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onMove); // Taps on phones count too
  canvas.addEventListener("pointerleave", onLeave);

  // ----- Animation loop -----
  const still = window.matchMedia("(prefers-reduced-motion: reduce)"); // Respect "reduce motion"
  const clock = new THREE.Clock();
  let onScreen = true;
  const draw = () => {
    const dt = Math.min(clock.getDelta(), 0.05); // Seconds since last frame (capped after tab switches)
    const t = clock.elapsedTime;
    const moving = !still.matches;

    // Ease the whole group toward the cursor (a few degrees at most).
    group.rotation.y += ((moving ? pointer.x * 0.25 : 0) - group.rotation.y) * 0.08;
    group.rotation.x += ((moving ? -pointer.y * 0.15 : 0) - group.rotation.x) * 0.08;

    words.forEach((m, i) => {
      const d = m.userData;
      // Gentle idle float, each word on its own rhythm.
      const bob = moving ? Math.sin(t * 1.3 + i * 1.9) * 0.05 : 0;
      m.position.y = d.y + bob;
      m.scale.set(1, 1, 1);
      m.rotation.y = 0;

      if (moving && d.kick > 0) {
        d.kick = Math.max(0, d.kick - dt * 1.4); // Reaction lasts about 0.7s
        const p = 1 - d.kick; // 0 → 1 progress through the reaction
        if (d.hover === "squish") {
          // Squash down and spread out, then wobble back (a damped spring).
          const s = Math.sin(p * Math.PI * 3) * (1 - p) * 0.18;
          m.scale.set(1 + s, 1 - s, 1 + s * 0.5);
        } else if (d.hover === "hop") {
          // Jump up in an arc, with a little stretch on the way up.
          const h = Math.sin(p * Math.PI);
          m.position.y += h * 0.45;
          m.scale.set(1 - h * 0.06, 1 + h * 0.1, 1);
        } else if (d.hover === "spin") {
          // One full turn, fast at the start and slowing down at the end.
          m.rotation.y = (1 - (1 - p) ** 3) * Math.PI * 2;
        }
      }
    });

    renderer.render(scene, camera);
  };
  renderer.setAnimationLoop(draw);

  // Pause drawing whenever the canvas is scrolled off screen (saves battery).
  const visibility = new IntersectionObserver(([entry]) => {
    const visible = entry.isIntersecting;
    if (visible === onScreen) return;
    onScreen = visible;
    renderer.setAnimationLoop(visible ? draw : null);
  });
  visibility.observe(box);

  // Everything needed to clean up when the page section goes away.
  return () => {
    renderer.setAnimationLoop(null);
    visibility.disconnect();
    sizeWatcher.disconnect();
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerdown", onMove);
    canvas.removeEventListener("pointerleave", onLeave);
    words.forEach((m) => { m.geometry.dispose(); m.material.dispose(); });
    lumpTexture.dispose();
    envTexture.dispose();
    pmrem.dispose();
    renderer.dispose();
    canvas.remove();
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// A pretend photo studio for the chrome to reflect: a big sphere painted
// light at the top and dark below a "horizon," plus four glowing strips.
export function makeStudio(THREE) {
  const studio = new THREE.Scene();

  // Paint the gradient onto a tiny canvas, then wrap it around a sphere.
  const paint = document.createElement("canvas");
  paint.width = 4; paint.height = 256;
  const ctx = paint.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "#fbf6ff"); // Bright sky
  g.addColorStop(0.56, "#b6a8c9"); // Soft lavender just above the horizon
  g.addColorStop(0.6, "#1d1430"); // Sharp drop to dark: this edge is the classic chrome "horizon line"
  g.addColorStop(1, "#6d5a86"); // Floor
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const sky = new THREE.CanvasTexture(paint);
  sky.colorSpace = THREE.SRGBColorSpace;
  studio.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide })));

  // Light strips around the words: alternating tall and wide, in white and tints.
  ["#ffffff", "#ffd1f3", "#ffffff", "#ffe2b8"].forEach((color, i) => {
    const tall = i % 2 === 0;
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(tall ? 1.2 : 14, tall ? 10 : 0.8, 0.2),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(5) }) // ×5 = extra bright
    );
    const angle = (i / 4) * Math.PI * 2 + 0.4; // Spread evenly around a circle
    strip.position.set(Math.sin(angle) * 9, tall ? 1 : 6, Math.cos(angle) * 9);
    strip.lookAt(0, 0, 0); // Face the words
    studio.add(strip);
  });
  return studio;
}

// A tileable bumpy texture for the clay. It's a "normal map": each pixel's
// color says which way that tiny bit of surface faces, so light catches
// bumps that aren't really there.
function makeLumps(THREE) {
  const N = 256; // Texture size in pixels
  const height = new Float32Array(N * N); // A bumpiness value for every pixel

  // Repeatable random number for grid point (i, j) at a given scale.
  const rand = (i, j, s) => {
    const v = Math.sin((i % s) * 127.1 + (j % s) * 311.7 + s * 17.3) * 43758.5453;
    return v - Math.floor(v);
  };
  // Add 5 layers of smooth noise: big soft lumps, then smaller and smaller ones.
  for (let layer = 0, amp = 1, s = 8; layer < 5; layer++, amp *= 0.5, s *= 2) {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const fx = (x / N) * s, fy = (y / N) * s;
        const ix = Math.floor(fx), iy = Math.floor(fy);
        const tx = fx - ix, ty = fy - iy;
        const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty); // Smooth blending
        const a = rand(ix, iy, s), b = rand(ix + 1, iy, s), c = rand(ix, iy + 1, s), d = rand(ix + 1, iy + 1, s);
        height[y * N + x] += amp * ((a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy);
      }
    }
  }

  // Turn bumpiness into surface directions (compare each pixel's neighbors).
  const paint = document.createElement("canvas");
  paint.width = paint.height = N;
  const ctx = paint.getContext("2d");
  const img = ctx.createImageData(N, N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const left = height[y * N + ((x - 1 + N) % N)], right = height[y * N + ((x + 1) % N)];
      const up = height[((y - 1 + N) % N) * N + x], down = height[((y + 1) % N) * N + x];
      const nx = (left - right) * 2, ny = (up - down) * 2, nz = 1;
      const len = Math.hypot(nx, ny, nz);
      const k = (y * N + x) * 4;
      img.data[k] = (nx / len * 0.5 + 0.5) * 255; // Red = left/right tilt
      img.data[k + 1] = (ny / len * 0.5 + 0.5) * 255; // Green = up/down tilt
      img.data[k + 2] = (nz / len * 0.5 + 0.5) * 255; // Blue = facing out
      img.data[k + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(paint);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; // Tile it across the letters
  tex.repeat.set(0.55, 0.55); // Bigger lumps (lower = larger)
  return tex;
}
