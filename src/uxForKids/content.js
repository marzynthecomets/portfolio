// All the words on the UX for Kids reflection page (#/ux-for-kids) live here,
// so copy edits never mean digging through layout code.
//
// HOW TO FIND THINGS YOU STILL NEED TO WRITE:
//   Search this file for "TODO(Mars)". Every placeholder is marked that way,
//   and the page shows a dashed "placeholder" box wherever one is still empty.
//
// HOW THE STAGE DATA WORKS:
//   Each stage has three tabs (cognitive, physical, socioemotional).
//   Each tab is a list of PAIRS: { icon, kid, design }.
//     icon   = which animated icon to show (names match ICONS in Icons.jsx)
//     kid    = the developmental fact ("what a kid at this stage is like")
//     design = the design consideration that follows from it
//     draft  = true when Claude wrote the design half because the deck had no
//              matching line. Read those ones closely and rewrite in your voice.

// ---------------------------------------------------------------------------
// Page-level text
// ---------------------------------------------------------------------------

export const PAGE = {
  // Shown in the browser tab and as the nav item label.
  title: "Forgetting How to Play", // Working title. Rename freely.
  // Small label above the title.
  eyebrow: "Curiosity Corner · UX Design for Kids, Fall 2026",
};

// ---------------------------------------------------------------------------
// Opening scrollytelling beats, in order. `widget` says which interactive
// piece sits beside the sentence (see IntroBeats.jsx).
// ---------------------------------------------------------------------------

export const INTRO_BEATS = [
  {
    id: "school", // Used as the React key and the anchor id
    text: "When I was nine, my parents sent me to a boarding school in upstate New York. We weren’t allowed much. I had to leave my stuffed animals at home.",
    widget: null, // Plain sentence, no toy beside it
  },
  {
    id: "spirograph",
    text: "The only toy I had was a spirograph and my coloring pencils. I’d use it to draw on the letters I’d send home.",
    widget: "spirograph", // Drag (or press a key) to draw a spirograph curve
  },
  {
    id: "piano",
    text: "I took piano lessons.",
    widget: "piano", // A short row of keys that play notes
  },
  {
    id: "study",
    text: "I studied.",
    widget: "papers", // A pile of papers that scatter from the pointer
  },
  {
    id: "forgot",
    text: "I think I forgot how to play.",
    widget: "flicker", // The sentence itself flickers and fades
  },
];

// The "cute / fun / flashy" sentence is built in pieces so each word can get
// its own texture. `kidPhoto` shows when someone hovers "what it was like to be a kid".
export const CUTE_FUN_FLASHY = {
  before: "When you forget how to play and ",
  hoverPhrase: "what it was like to be a kid", // Hover or tap reveals the photo
  middle: ", it’s easy to think that designing for kids just means designing ",
  words: [
    { word: "cute", texture: "furry" }, // Pettable, fuzzy letters
    { word: "fun", texture: "plastic" }, // Shiny, bouncy toy plastic
    { word: "flashy", texture: "chroma" }, // Sci-fi chroma split + pixels
  ],
  after: " things.",
  // TODO(Mars): drop a photo of kid you at public/ux-for-kids/kid-hover.jpg
  // and fill in the alt text describing it.
  kidPhoto: { src: "/ux-for-kids/kid-hover.jpg", alt: "" },
};

export const STAGES_LEAD =
  "But truly designing for kids means thinking about what and who a kid is at every age and every stage.";

// ---------------------------------------------------------------------------
// Developmental stages. Order = order on the timeline.
// ---------------------------------------------------------------------------

export const TABS = [
  { id: "cognitive", label: "Cognitive" },
  { id: "physical", label: "Physical" },
  { id: "socioemotional", label: "Socioemotional" },
];

export const STAGES = [
  {
    id: "preop",
    name: "Preoperational", // Headline in the detail view
    ages: "Ages 2–7",
    // TODO(Mars): photo of you around 4–5 at public/ux-for-kids/kid-preop.jpg, plus alt text.
    photo: { src: "/ux-for-kids/kid-preop.jpg", alt: "" },
    // Little annotations pinned around the photo on the timeline card.
    // Short on purpose: a glance, not a lecture.
    notes: [
      { icon: "speaker", text: "Talks nonstop, can’t read yet" },
      { icon: "tap", text: "Taps big, can’t aim small" },
      { icon: "parallel", text: "Plays next to you, not with you" },
    ],
    tabs: {
      cognitive: [
        // From Pre-Op deck, slides 3–4.
        {
          icon: "symbol",
          kid: "Can think symbolically: a picture or a word can stand for a real thing.",
          design: "Use skeuomorphic, non-abstract icons, like a rubber eraser for “erase.”",
        },
        {
          icon: "memory",
          kid: "Reason from what they can see, with very limited working memory.",
          design: "Keep instructions and gameplay simple: one idea at a time.",
        },
        {
          icon: "speaker",
          kid: "Are building language fast, but most can’t read yet.",
          design: "Narrate out loud and back it up with visual cues like highlighting and pulsing.",
        },
        {
          icon: "ripple",
          kid: "Learn by poking at the world to see what happens: cause and effect.",
          design: "Give clear, immediate feedback on every tap so cause and effect is obvious.",
        },
        {
          icon: "compass",
          kid: "Learn through experimentation, not instructions.",
          design: "Leave room for discovery, experimentation and autonomy.",
        },
        {
          icon: "undo",
          kid: "Struggle with reversibility: something changed can’t be changed back, in their minds.",
          design: "Avoid actions that cause destructive or irreversible changes.",
          // Deck had this line on the Physical slide; moved here because it answers reversibility.
        },
      ],
      physical: [
        // From Pre-Op deck, slides 5–6.
        {
          icon: "fingertip",
          kid: "Haven’t developed fine motor control yet.",
          design: "Make touch targets and controls large.",
        },
        {
          icon: "wobble",
          kid: "Have gross motor skills, but are still clumsy.",
          design: "Add forgiving margins around touch targets in case of error.",
        },
        {
          icon: "target",
          kid: "Struggle with hand-eye coordination. Some are better at tapping, some at dragging.",
          design: "Support both tapping (including tap-to-place) and dragging.",
        },
        {
          icon: "swipe",
          kid: "Can drag, but not for long durations or distances.",
          design: "If you use drag, keep it short in time and distance.",
        },
        {
          icon: "grip",
          kid: "Can’t easily coordinate both hands, so the holding hand taps things by accident.",
          design: "Put key buttons out of the way of where kids grip the tablet.",
        },
        {
          icon: "turtle",
          kid: "Have slower physical reaction times.",
          design: "Don’t ask for speed: skip timers and quick-reaction challenges.",
          draft: true, // Claude wrote this design line; the deck had no match.
        },
      ],
      // TODO(Mars): you said you'd write this tab. Same shape as above:
      // { icon, kid, design }. Icons that might fit: "parallel", "mirror", "heart", "puppet".
      socioemotional: [],
    },
  },
  {
    id: "concrete",
    name: "Concrete Operational",
    ages: "Ages 7–11",
    // TODO(Mars): photo of you around 9 at public/ux-for-kids/kid-concrete.jpg, plus alt text.
    photo: { src: "/ux-for-kids/kid-concrete.jpg", alt: "" },
    notes: [
      { icon: "sort", text: "Loves sorting, rules and collections" },
      { icon: "keyboard", text: "Can aim, still types slowly" },
      { icon: "heart", text: "Best friends and fairness matter" },
    ],
    tabs: {
      cognitive: [
        // From Concrete Op deck, slides 3, 4 and 7.
        {
          icon: "gears",
          kid: "Begin reasoning logically, as long as the information is concrete.",
          design: "Present information in clear, organized steps.",
        },
        {
          icon: "sort",
          kid: "Can classify: group objects and ideas by what they share.",
          design: "Let kids compare, sort and categorize.",
        },
        {
          icon: "steps",
          kid: "Understand order, patterns and sequences.",
          design: "Explain events and ideas in an order they can follow.",
        },
        {
          icon: "domino",
          kid: "Recognize how actions lead to outcomes.",
          design: "Make the link between an action and its outcome visible.",
        },
        {
          icon: "symbol",
          kid: "Still find abstract concepts hard without something concrete to hang them on.",
          design: "Use visual examples to explain anything unfamiliar.",
        },
      ],
      physical: [
        // From Concrete Op deck, slide 5.
        {
          icon: "fingertip",
          kid: "Have more developed fine motor skills and navigate with more precision.",
          design: "Use clearly identifiable buttons and controls that are easy to tap.",
        },
        {
          icon: "swipe",
          kid: "Still get tripped up by complex gestures.",
          design: "Avoid unnecessarily complicated gestures.",
        },
        {
          icon: "keyboard",
          kid: "Type slowly, and a lot of typing creates friction.",
          design: "Balance typing with visual choices and other ways to take part.",
        },
        {
          icon: "turtle",
          kid: "Can still be slowed down by interaction speed.",
          design: "Don’t make kids race the interface; give them time to act.",
          draft: true,
        },
      ],
      socioemotional: [
        // From Concrete Op deck, slides 6 and 15.
        {
          icon: "heart",
          kid: "Place more importance on friendships and group participation.",
          design: "Encourage collaboration and shared participation.",
        },
        {
          icon: "scales",
          kid: "Care a lot about fairness.",
          design: "Support turn-taking and respectful interaction.",
        },
        {
          icon: "bubbles",
          kid: "Are starting to see other people’s perspectives.",
          design: "Create a welcoming space where different perspectives are valued.",
        },
        {
          icon: "palette",
          kid: "Want to express their own ideas, not always in words.",
          design: "Give kids ways to express themselves through visual choices, actions and words.",
        },
        {
          icon: "crowd",
          kid: "Feel social pressure and can misread other people’s intentions.",
          design: "Don’t make taking part depend on popularity or spending.",
        },
      ],
    },
  },
  {
    id: "formal",
    name: "Formal Operational",
    ages: "Ages 11–14+",
    // TODO(Mars): photo of you around 12–13 at public/ux-for-kids/kid-formal.jpg, plus alt text.
    photo: { src: "/ux-for-kids/kid-formal.jpg", alt: "" },
    notes: [
      { icon: "bubbles", text: "Argues for fun, thinks in “what ifs”" },
      { icon: "phone", text: "Lives on their phone" },
      { icon: "eye", text: "Feels like everyone’s watching" },
    ],
    tabs: {
      cognitive: [
        // From Formal Op deck, slide 4. The deck's "In our game" lines were
        // generalized into design principles here.
        {
          icon: "cloud",
          kid: "Can reason abstractly about ideas beyond their own experience.",
          design: "Offer questions with no single right answer.",
        },
        {
          icon: "branch",
          kid: "Ask “what if?” and imagine other outcomes.",
          design: "Ask them to picture the other side, like defending or roasting a take.",
        },
        {
          icon: "scales",
          kid: "Can evaluate arguments and question assumptions.",
          design: "Let them judge the reasoning itself, not just pick a winner.",
        },
        {
          icon: "mirror",
          kid: "Can think about their own thinking.",
          design: "Show them how their beliefs compare with other people’s.",
        },
        {
          icon: "eye",
          kid: "Adolescent egocentrism: new self-awareness feels like everyone is watching.",
          design: "Start anonymous to lower the stakes, then unmask to keep people accountable.",
        },
      ],
      physical: [
        // From Formal Op deck, slides 8 and 9.
        {
          icon: "phone",
          kid: "Phones are their main device. Tiny targets, dropdowns and drag-and-drop frustrate them.",
          design: "Go mobile-first, with big full-width buttons.",
        },
        {
          icon: "steps",
          kid: "Read less willingly than adults.",
          design: "Use short chunks and plain language: one rule per card.",
        },
        {
          icon: "turtle",
          kid: "Are impatient, give up fast and blame the product.",
          design: "Give every step one clear next action.",
        },
        {
          icon: "brain",
          kid: "Still have a maturing prefrontal cortex (until the mid-to-late 20s), so self-regulation is a work in progress.",
          design: "Build in natural stopping points.",
        },
      ],
      socioemotional: [
        // From Formal Op deck, slides 6, 7, 10 and 12.
        {
          icon: "palette",
          kid: "Are exploring identity, and care more about looks and style.",
          design: "Let them express style through an avatar, never a selfie, with a full range of skin tones and hair.",
        },
        {
          icon: "heart",
          kid: "Friends become a main source of connection and influence.",
          design: "Center friends you already know: private rooms, no strangers.",
        },
        {
          icon: "crowd",
          kid: "Take bigger risks when peers are watching, and are sensitive to rejection.",
          design: "Reward speaking up and arguing well, not popularity.",
        },
        {
          icon: "scales",
          kid: "Are questioning old beliefs and building their own sense of right and wrong.",
          design: "Judge ideas, never people, and keep the topics low-stakes.",
        },
        {
          icon: "shield",
          kid: "Push back on controlling monitoring and hide more under it.",
          design: "Build safety in by design instead of surveillance.",
        },
      ],
    },
  },
];

// ---------------------------------------------------------------------------
// Verb Studio
// ---------------------------------------------------------------------------

export const VERB = {
  heading: "Entering the Verb Studio",
  lead: "Our verb was:",
  word: "Communicate",
  // Typed out like a typewriter. Merriam-Webster sense 2a.
  // TODO(Mars): double-check the wording against the dictionary you want to cite.
  pronunciation: "com·mu·ni·cate · verb",
  definition: "to transmit information, thought, or feeling so that it is satisfactorily received or understood",
  source: "Merriam-Webster",
  question: "But what does communication look like at these stages?",
};

// One block per studio project. `paragraphs` can mix plain strings with
// { sparkle: "word" } pieces (see RichText in VerbStudio.jsx).
export const STUDIOS = [
  {
    id: "preop",
    stage: "Preoperational Stage",
    project: "Little Lingo",
    team: "with Alaa Shihab and Debodyuti Biswas",
    paragraphs: [
      [
        "We took inspiration from the incredible language learning and brain development that happens in this stage. It’s like ",
        { sparkle: "magic" },
        " how young children learn. So many of the products for this stage are educational, like interactive picture books designed to teach pre-reading, math and even STEM concepts.",
      ],
      [
        "But our team all come from immigrant families that have a different problem. We all have mother tongues we grow farther from every day. We wanted to tackle the “word gap” for kids from bilingual families like ours who are struggling to keep our language. So we created a playroom that comes to life to teach pre-literate kids vocabulary in two languages.",
      ],
    ],
    // TODO(Mars): Little Lingo goes here once the Figma Make code is in the repo.
    embed: { url: null, frame: "tablet", title: "Little Lingo prototype" },
  },
  {
    id: "concrete",
    stage: "Concrete Operational Stage",
    project: "Faerie Charm",
    team: "with Alaa Shihab and Debodyuti Biswas",
    // TODO(Mars): your Concrete Op copy.
    paragraphs: [],
    // TODO(Mars): paste the deployed Faerie Charm URL if there is one.
    embed: { url: null, frame: "tablet", title: "Faerie Charm prototype" },
  },
  {
    id: "formal",
    stage: "Formal Operational Stage",
    project: "Hot Take Court",
    team: "with Alaa Shihab and Debodyuti Biswas",
    // TODO(Mars): your Formal Op copy.
    paragraphs: [],
    embed: { url: "https://hot-take-court-khaki.vercel.app", frame: "phone", title: "Hot Take Court prototype" },
  },
];

// TODO(Mars): your closing, "Your Own Take." What surprised you, what changed
// your mind. An array of paragraphs; empty shows a placeholder box.
export const CLOSING = {
  heading: "", // e.g. something that loops back to remembering how to play
  paragraphs: [],
};
