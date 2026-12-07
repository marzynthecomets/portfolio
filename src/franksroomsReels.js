// Before/after reels for the FranksRooms case study, one per finding.
// Frames are 2x JPEG exports from Figma (file "frankies"), saved as WebP.
// Zones are [x, y, w, h] in the frame's own 1x Figma coordinates, so they can
// be re-measured in Figma and pasted straight in.

const BASE = "/franksrooms";

export const FRAMES = {
  beforeResults: { src: `${BASE}/before-results.webp`, w: 880, h: 813 },
  afterResults: { src: `${BASE}/after-results.webp`, w: 880, h: 990 },
  beforeCard: { src: `${BASE}/before-card.webp`, w: 423, h: 469 },
  afterCard: { src: `${BASE}/after-card.webp`, w: 423, h: 535 },
  beforeListing: { src: `${BASE}/before-listing.webp`, w: 880, h: 1200 },
  // Recreated from a screenshot of the live profile page, filled with Daniela's answers.
  beforeLifestyle: { src: `${BASE}/before-lifestyle.webp`, w: 1288, h: 644 },
  afterListing: { src: `${BASE}/after-listing.webp`, w: 880, h: 1602 },
};

// Finding 1: the search gone wrong.
export const SEARCH_REEL = {
  id: "search",
  label: "Search and results, before and after",
  beats: [
    {
      frame: "beforeResults",
      kind: "before",
      zones: [[126, 57, 417, 27]],
      text: "Small, mid-gray input text passed contrast minimums but was still hard to read at a glance.",
    },
    {
      frame: "afterResults",
      kind: "after",
      zones: [[37, 59, 469, 31]],
      text: "We sized up the text and put each label next to its value.",
    },
    {
      frame: "beforeResults",
      kind: "before",
      zones: [[37, 57, 83, 27], [37, 98, 286, 22]],
      text: "The Filters button sat apart from the active filters, the gray “FILTERS” label failed contrast minimums, and “Kings” isn’t how most people say Brooklyn.",
    },
    {
      frame: "afterResults",
      kind: "after",
      zones: [[37, 100, 411, 27]],
      text: "Filters now share a row with the active filters, which are yellow to show they’re on and use plain language.",
    },
    {
      frame: "beforeResults",
      kind: "before",
      zones: [[37, 96, 807, 122]],
      text: "Search, filters, a promo banner and listings ran together, with no clear start to the results.",
    },
    {
      frame: "afterResults",
      kind: "after",
      zones: [[37, 141, 807, 2], [37, 148, 78, 30]],
      text: "A Results heading separates search and filters from the results.",
    },
    {
      frame: "beforeResults",
      kind: "before",
      wide: true,
      zones: [[790, 124, 56, 15]],
      text: "The result count was a tiny gray label that didn’t say whether listings matched your criteria.",
    },
    {
      frame: "afterResults",
      kind: "after",
      zones: [[39, 224, 318, 22]],
      text: "Exact matches come first, so you know these listings fit everything you asked for.",
    },
    {
      frame: "afterResults",
      kind: "after",
      zones: [[39, 604, 447, 22]],
      text: "Near-misses are grouped and labeled below instead of mixed in.",
    },
    {
      frame: "beforeResults",
      kind: "before",
      zones: [[37, 220, 807, 286]],
      text: "Every listing looked equally relevant, so participants had to scrutinize whether they met all their criteria.",
    },
    {
      frame: "afterResults",
      kind: "after",
      zones: [[326, 546, 135, 25]],
      text: "A quick-scan tag shows which of your criteria each listing meets, using icons instead of more text.",
    },
  ],
};

// Finding 2: neighborhood confusion.
export const LOCATION_REEL = {
  id: "location",
  label: "Location on cards and listings, before and after",
  beats: [
    {
      frame: "beforeResults",
      kind: "before",
      zones: [[621, 57, 222, 27]],
      text: "The List/Map toggle was small and far right, where people rarely look, so some participants didn’t realize there was a map at all.",
    },
    {
      frame: "afterResults",
      kind: "after",
      zones: [[37, 185, 256, 25]],
      text: "The view toggle and sort moved left, out of the no-gaze zone and next to the results.",
    },
    {
      frame: "beforeCard",
      kind: "before",
      zones: [[14, 14, 77, 20]],
      text: "The location tag sat on top of the photo, and eye-tracking showed participants skipping right past it.",
    },
    {
      frame: "beforeCard",
      kind: "before",
      zones: [[22, 300, 379, 28]],
      text: "They read titles for location instead, but not every title has one.",
    },
    {
      frame: "afterCard",
      kind: "after",
      zones: [[26, 326, 371, 63]],
      text: "Every card now states the unit type and neighborhood in the text people actually read.",
    },
    {
      frame: "beforeListing",
      kind: "before",
      inside: true,
      zones: [[240, 858, 343, 304]],
      text: "On the listing, location was a borough and two cross streets, with no transit information.",
    },
    {
      frame: "afterListing",
      kind: "after",
      inside: true,
      zones: [[341, 697, 393, 263]],
      text: "The neighborhood is the heading, with nearby subway lines right above the map.",
    },
  ],
};

// Finding 3: who's welcome and who fits?
export const WELCOME_REEL = {
  id: "welcome",
  label: "Lister and roommate information, before and after",
  beats: [
    {
      frame: "beforeCard",
      kind: "before",
      zones: [[20, 420, 98, 32]],
      text: "The lister was a small name at the bottom of the card, and 65% of profiles were viewed by two or fewer people.",
    },
    {
      frame: "afterCard",
      kind: "after",
      zones: [[14, 14, 371, 64]],
      text: "The lister and who they’re looking for now lead the card.",
    },
    {
      frame: "beforeListing",
      kind: "before",
      zones: [[240, 785, 343, 62]],
      text: "“Suitable for” was buried near the bottom of the listing, so 7 of 10 participants struggled to find who was welcome.",
    },
    {
      frame: "afterListing",
      kind: "after",
      zones: [[147, 66, 587, 40]],
      text: "Who’s welcome is right in the subtitle.",
    },
    {
      frame: "afterListing",
      kind: "after",
      zones: [[341, 435, 393, 246]],
      text: "Info about the lister now sits near the top of the listing, so you see who you’d live with without digging.",
    },
    {
      frame: "afterListing",
      kind: "after",
      click: [547, 531, 68, 21], // "View profile" on the listing card
      zones: [[147, 975, 587, 545]],
      text: "The full profile now lives right on the listing instead of on a separate page, since people weren’t looking at profile pages.",
    },
    {
      frame: "beforeLifestyle",
      kind: "before",
      zones: [[243, 130, 377, 24], [243, 169, 377, 24]],
      text: "For the lifestyle section of the profile, each answer tag sat far across the card from its label, which may be why seekers missed lister responses.",
    },
    {
      frame: "afterListing",
      kind: "after",
      swap: true,
      zones: [[351, 1148, 330, 214]],
      text: "Answers now sit right beside their labels, minus the extra borders and colored tags, so preferences read at a glance.",
    },
    {
      frame: "afterListing",
      kind: "after",
      zones: [[352, 1380, 365, 118]],
      text: "You meet the other roommates too, not just the lister.",
    },
  ],
};

export const REELS = [SEARCH_REEL, LOCATION_REEL, WELCOME_REEL];
