// Before/after reels for the FranksRooms case study, one per finding.
// Frames are 2x JPEG exports from Figma (file "frankies"), saved as WebP.
// Zones are [x, y, w, h] in the frame's own 1x Figma coordinates, so they can
// be re-measured in Figma and pasted straight in.

const BASE = "/franksrooms";

export const FRAMES = {
  beforeResults: { src: `${BASE}/before-results.webp`, w: 880, h: 740 },
  afterResults: { src: `${BASE}/after-results.webp`, w: 880, h: 740 },
  beforeCard: { src: `${BASE}/before-card.webp`, w: 423, h: 469 },
  afterCard: { src: `${BASE}/after-card.webp`, w: 423, h: 535 },
  beforeListing: { src: `${BASE}/before-listing.webp`, w: 880, h: 1200 },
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
      zones: [[37, 57, 506, 27]],
      text: "Participants went back to these search inputs 6 times, on average, to finish one task.",
    },
    {
      frame: "afterResults",
      kind: "after",
      zones: [[37, 59, 507, 31]],
      text: "Every field is labeled and shows exactly what you searched for.",
    },
    {
      frame: "beforeResults",
      kind: "before",
      zones: [[37, 57, 83, 27], [37, 98, 286, 22]],
      text: "Active filters hid behind a small “3” badge and gray chips. “Kings” isn’t how most people say Brooklyn.",
    },
    {
      frame: "afterResults",
      kind: "after",
      zones: [[37, 100, 411, 27]],
      text: "Filters sit right under the search as yellow chips, in plain language.",
    },
    {
      frame: "beforeResults",
      kind: "before",
      zones: [[621, 57, 222, 27], [790, 124, 56, 15]],
      text: "Sort and List/Map were up in the search bar, and the result count was a tiny gray label.",
    },
    {
      frame: "afterResults",
      kind: "after",
      zones: [[37, 148, 258, 64], [39, 224, 318, 22]],
      text: "Results opens with its own controls and tells you how many listings match exactly.",
    },
    {
      frame: "beforeResults",
      kind: "before",
      zones: [[37, 220, 807, 286]],
      text: "Every listing looked equally relevant, so participants double-checked each card against their criteria.",
    },
    {
      frame: "afterResults",
      kind: "after",
      zones: [[39, 224, 318, 22], [53, 546, 232, 25], [39, 604, 447, 22]],
      text: "Exact and partial matches are split, and each card shows which of your criteria it meets.",
    },
  ],
};

// Finding 2: neighborhood confusion.
export const LOCATION_REEL = {
  id: "location",
  label: "Location on cards and listings, before and after",
  beats: [
    {
      frame: "beforeCard",
      kind: "before",
      zones: [[14, 14, 84, 20]],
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
      zones: [[240, 858, 343, 304]],
      text: "On the listing, location was a borough and two cross streets, with no transit information.",
    },
    {
      frame: "afterListing",
      kind: "after",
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
      text: "“Suitable for” was three vague tags near the bottom. 7 of 10 participants struggled to find who was welcome.",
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
      text: "The lister’s profile lives on the listing now, with a match score and who they’re looking for.",
    },
    {
      frame: "afterListing",
      kind: "after",
      zones: [[147, 975, 587, 545]],
      text: "Lifestyle and values are grouped to scan at a glance, and you meet the other roommates too.",
    },
  ],
};

export const REELS = [SEARCH_REEL, LOCATION_REEL, WELCOME_REEL];
