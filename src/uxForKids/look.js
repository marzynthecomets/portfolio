// Colors and type for the UX for Kids page. The page is "scrollytelling on
// white," so the base is plain white with the site's navy for text.

export const INK = "#10094C"; // Site navy, used for all text and icon lines
export const PAPER = "#FFFFFF"; // Page background
export const MUTED = "#5B5677"; // Softer navy for captions and labels
export const RULE = "#E6E4EE"; // Hairlines and empty-box borders

// One accent per stage. Used for icon fills, the timeline dot and tab pills.
export const ACCENT = {
  preop: "#FF8A5B", // Warm coral: crayons, picture books
  concrete: "#3FB37F", // Leafy green: Faerie Charm's forest
  formal: "#8B6CFF", // Violet: Hot Take Court's night-sky lobby
};

// Font stacks. All of these are already loaded in index.html.
export const FONT = {
  display: "'Space Grotesk', sans-serif", // Big headlines
  body: "'DM Sans', sans-serif", // Reading text
  mono: "'DM Mono', monospace", // Labels, eyebrows, the typewriter
  hand: "'Reenie Beanie', cursive", // Kid-letter handwriting on the spirograph paper
};
