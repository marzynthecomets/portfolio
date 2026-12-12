// Little shared pieces: the dashed placeholder box and a photo that falls back
// to that box when its file isn't in /public yet.

import { useState } from "react";
import { MUTED, RULE, FONT } from "./look.js";

// A dashed box that says what still needs to go here.
// Shows up wherever content.js has an empty TODO(Mars), so gaps are obvious.
export function Placeholder({ children, height = 160, style }) {
  return (
    <div
      style={{
        minHeight: height,
        border: `2px dashed ${RULE}`,
        borderRadius: 12,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        textAlign: "center",
        fontFamily: FONT.mono,
        fontSize: 13,
        lineHeight: 1.5,
        color: MUTED,
        background: "repeating-linear-gradient(135deg, #FAFAFC 0 10px, #F4F3F8 10px 20px)", // Faint stripes read as "unfinished"
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// A photo that shows a placeholder until the real file exists.
//   <Photo src="/ux-for-kids/kid-preop.jpg" alt="…" label="Kid me, age 4" />
//   position (optional) = CSS object-position, which part stays visible when cropped
export function Photo({ src, alt, label, style, position }) {
  const [broken, setBroken] = useState(false); // Flips true if the file 404s
  if (broken || !src) {
    return (
      <Placeholder height={style?.height || 220} style={style}>
        {label || "Photo"}
        <br />
        {src}
      </Placeholder>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      onError={() => setBroken(true)} // Missing file → swap to the placeholder
      style={{ display: "block", objectFit: "cover", objectPosition: position || "50% 50%", ...style }}
    />
  );
}
