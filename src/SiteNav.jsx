import { Fragment, useEffect, useRef, useState } from "react";
import { C, F, DM_SANS_OPSZ } from "./tnsShared.jsx";

// Site-wide nav: "MARS NEVADA" on the left, three dropdown menus on the right:
// "UX & Curiosity & Research". Each one opens a list of pages.

// Each page below has three parts:
//   route = the page's internal name, used to bold the page you're on
//   label = the text people see in the menu
//   href  = the address the link goes to
// To reorder a menu, move its lines up or down. To move a page to another
// menu, cut its line and paste it into that list. Links keep working either way.

// UX: full case studies, strongest first.
export const CASE_STUDIES = [
  { route: "franksrooms", label: "FranksRooms", href: "#/franksrooms" }, // Leads the menu: the full UX case study
  { route: "nutrition-source", label: "The Nutrition Source", href: "#/nutrition-source" }, // The health case study
];
// Curiosity: class reflections, experiments and playful builds.
export const CURIOSITY = [
  { route: "ux-for-kids", label: "Design for Kids", href: "#/ux-for-kids" }, // UX for Kids reflection
  { route: "data-viz", label: "Death: A Data Poem", href: "#/data-viz" }, // Moved here from Design (route stays data-viz so old links work)
  { route: "nebo", label: "Nebo: A Chatbot", href: "#/nebo" }, // Kids' science chatbot (moved here from Design)
];
// Research: papers and essays.
export const RESEARCH = [
  { route: "rsv-infodemics", label: "When #RSV Goes Viral", href: "#/rsv-infodemics" }, // Seminar paper
  { route: "queering-intake-forms", label: "Queering Intake Form Design", href: "#/queering-intake-forms" }, // Essay
];
// The menus, in the order they appear. Desktop and mobile both read this list,
// so changing the order or a label here updates both.
const MENUS = [
  { label: "UX", items: CASE_STUDIES }, // First
  { label: "Curiosity", items: CURIOSITY }, // Second
  { label: "Research", items: RESEARCH }, // Last
];

// Desktop dropdown look. The panel reads as a tab pulled down out of the lime bar.
const NAV_PAD_BOTTOM = 28; // Space under the nav words; the panel starts right below it
const PANEL_PAD_X = 20; // Space on each side of the links inside the panel
// Solid lime (same as the bar) for the top 46%, then fading to yellow at the bottom
const PANEL_FADE = `linear-gradient(to bottom, ${C.lime100} 46%, #FFFB38 100%)`;

// Text that turns bold without moving anything around it: an invisible bold
// copy is stacked in the same grid cell, so the box is always bold-width.
// weight = how heavy the text is when it is NOT bold (400 regular, 500 medium).
function NoShiftBold({ bold, weight = 400, children }) {
  return (
    <span style={{ display: "inline-grid" }}>
      <span style={{ gridArea: "1 / 1", fontWeight: bold ? 700 : weight }}>{children}</span>
      <span aria-hidden="true" style={{ gridArea: "1 / 1", fontWeight: 700, visibility: "hidden" }}>
        {children}
      </span>
    </span>
  );
}

// align="right" anchors the dropdown to the trigger's right edge so it grows
// leftward — needed for the last menu, which sits against the viewport edge.
function NavMenu({ label, items, current, textStyle, align = "left" }) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const down = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const key = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <span
      ref={ref}
      style={{ position: "relative", display: "inline-flex" }}
      // Hover opens it for mouse users only; touch taps would otherwise
      // fire a hover-open followed by a click-close.
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(true); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setOpen(false); }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        style={{ ...textStyle, background: "none", border: "none", padding: 0, cursor: "pointer" }}
      >
        <NoShiftBold bold={open || items.some((cs) => cs.route === current)}>{label}</NoShiftBold>
      </button>
      {open && (
        // Outer box: sets the position. Its see-through top padding covers the gap
        // between the word and the panel, so the menu stays open as the mouse moves down.
        <span
          style={{
            position: "absolute", // Float over the page instead of pushing it down
            top: "100%", // Start at the bottom of the nav word
            [align]: -PANEL_PAD_X, // Shift out by the side padding so the links line up with the word
            paddingTop: NAV_PAD_BOTTOM, // Reach the bottom edge of the lime bar
            zIndex: 40, // Sit on top of the page content
          }}
        >
          {/* Inner box: the visible panel. Square corners, no border or shadow */}
          <span
            style={{
              display: "flex", // Stack the links...
              flexDirection: "column", // ...top to bottom
              background: PANEL_FADE, // Lime fading to yellow
              padding: "4px 0 8px", // A little room above and below the links
            }}
          >
            {items.map((cs) => {
              const active = current === cs.route;
              return (
                <a
                  key={cs.route}
                  href={cs.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  onMouseEnter={() => setHover(cs.route)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(cs.route)}
                  onBlur={() => setHover(null)}
                  style={{
                    ...textStyle,
                    fontFamily: F.sans,
                    textTransform: "none",
                    letterSpacing: "normal",
                    ...DM_SANS_OPSZ,
                    fontSize: 20,
                    textDecoration: "none",
                    padding: `10px ${PANEL_PAD_X}px`, // Same side padding the panel is shifted by
                    whiteSpace: "nowrap",
                  }}
                >
                  <NoShiftBold bold={active || hover === cs.route} weight={500}>{cs.label}</NoShiftBold>
                </a>
              );
            })}
          </span>
        </span>
      )}
    </span>
  );
}

function MobileMenu({ current }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const down = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const key = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  const bar = (transform, opacity = 1) => ({
    position: "absolute", left: 0, width: 24, height: 2, borderRadius: 1, background: C.navy,
    transition: "transform 200ms ease, opacity 150ms ease", transform, opacity,
  });
  return (
    <div ref={ref}>
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="site-mobile-menu"
        onClick={() => setOpen((v) => !v)}
        style={{ background: "none", border: "none", padding: 10, margin: -10, cursor: "pointer", display: "block" }}
      >
        <span style={{ position: "relative", display: "block", width: 24, height: 18 }}>
          <span style={{ ...bar(open ? "translateY(8px) rotate(45deg)" : "none"), top: 0 }} />
          <span style={{ ...bar("none", open ? 0 : 1), top: 8 }} />
          <span style={{ ...bar(open ? "translateY(-8px) rotate(-45deg)" : "none"), top: 16 }} />
        </span>
      </button>
      {open && (
        <div
          id="site-mobile-menu"
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            background: C.sand50,
            borderBottom: `1px solid ${C.navy}`,
            boxShadow: "0 12px 24px rgba(16,9,76,0.12)",
            padding: "20px 20px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 4,
          }}
        >
          {MENUS.map((menu, mi) => (
            <div key={menu.label} style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: mi ? 16 : 0 }}>
              <p style={{ margin: "0 0 6px", fontFamily: F.mono, fontSize: 13, letterSpacing: "0.26px", textTransform: "uppercase", color: C.navy }}>
                {menu.label}
              </p>
              {menu.items.map((cs) => {
                const active = current === cs.route;
                return (
                  <a
                    key={cs.route}
                    href={cs.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    style={{
                      fontFamily: F.sans,
                      ...DM_SANS_OPSZ,
                      fontWeight: active ? 700 : 400,
                      fontSize: 22,
                      lineHeight: "30px",
                      color: C.navy,
                      textDecoration: "none",
                      padding: "8px 0",
                    }}
                  >
                    {cs.label}
                  </a>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SiteNav({ isMobile, current }) {
  const text = {
    margin: 0,
    fontSize: isMobile ? 16 : 24,
    lineHeight: "normal",
    color: C.navy,
  };
  // Main nav: all-caps DM Mono, letterspaced.
  const plex = { ...text, fontFamily: F.mono, fontWeight: 400, textTransform: "uppercase", letterSpacing: "0.08em" };
  return (
    <nav
      className="site-nav"
      aria-label="Site"
      style={{
        position: "relative",
        zIndex: 20,
        background: C.lime100,
        display: "flex",
        alignItems: isMobile ? "center" : "flex-end",
        gap: 10,
        padding: isMobile ? "18px 20px" : `28px 64px ${NAV_PAD_BOTTOM}px`, // Desktop bottom space is shared with the dropdown
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      <a href="#/" style={{ ...text, flex: "1 0 0", fontFamily: F.mono, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.08em", textDecoration: "none" }}>
        MARS NEVADA
      </a>
      {isMobile ? (
        <MobileMenu current={current} />
      ) : (
        <div style={{ ...plex, display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end", alignItems: "baseline" }}>
          {/* Draw one dropdown per entry in MENUS; i is its position (0, 1, 2) */}
          {MENUS.map((menu, i) => (
            // Fragment groups the "&" and the menu without adding an extra box
            <Fragment key={menu.label}>
              {/* Put an "&" before every menu except the first; hidden from screen readers */}
              {i > 0 && <span aria-hidden="true">&amp;</span>}
              <NavMenu
                label={menu.label} // The word shown in the nav
                items={menu.items} // The pages in its dropdown
                current={current} // The page you're on, so it can be bolded
                textStyle={plex} // The all-caps DM Mono style
                // The last menu sits against the right edge, so its dropdown opens leftward
                align={i === MENUS.length - 1 ? "right" : "left"}
              />
            </Fragment>
          ))}
        </div>
      )}
    </nav>
  );
}

// Placeholder home page until the new homepage is built.
export function UnderConstruction({ isMobile }) {
  return (
    <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: C.sand50 }}>
      <SiteNav isMobile={isMobile} current="home" />
      <section style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 40 }}>
        <h1
          style={{
            margin: 0,
            fontFamily: F.sans,
            fontWeight: 500,
            fontSize: isMobile ? 28 : 48,
            letterSpacing: isMobile ? "0.56px" : "0.96px",
            color: C.navy,
            textAlign: "center",
          }}
        >
          Under construction
        </h1>
      </section>
    </main>
  );
}
