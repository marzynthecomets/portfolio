// All the words on the UX for Kids reflection page (#/ux-for-kids) live here,
// so copy edits never mean digging through layout code.
//
// RULE FOR THIS FILE: every sentence here is Mars's, copied from the outline
// (ux_for_kids_reflection.pdf) or the three studio decks. Nothing is invented.
// Where there's nothing to copy yet, the value is empty or null and the page
// shows a dashed "TODO" slot instead.
//
// HOW TO FIND THINGS YOU STILL NEED TO WRITE:
//   Search this file for "TODO(Mars)".
//
// HOW THE STAGE DATA WORKS:
//   Each stage has three tabs (cognitive, physical, socioemotional).
//   Each tab is a list of PAIRS: { icon, term, kid, design }.
//     icon   = which animated icon to show (names match DRAW in Icons.jsx)
//     term   = optional bold label in front of the kid text (e.g. "Abstract reasoning")
//     kid    = the developmental consideration, from the deck
//     design = the matching design line(s) from the deck: a string, a list of
//              strings, or null when the deck has no design line for it yet
//              (null shows a TODO slot on the page)

// ---------------------------------------------------------------------------
// Page-level text
// ---------------------------------------------------------------------------

export const PAGE = {
  // TODO(Mars): page title. This also shows as the nav label and browser tab.
  title: "UX for Kids Reflection",
  eyebrow: "Curiosity Corner", // Small label above the title
};

// ---------------------------------------------------------------------------
// Opening scrollytelling beats, from the outline. `widget` says which
// interactive piece sits beside the sentence (see IntroBeats.jsx).
// ---------------------------------------------------------------------------

export const INTRO_BEATS = [
  {
    id: "school",
    text: "When I was nine, my parents sent me to a boarding school in upstate New York. We weren't allowed much. I had to leave my stuffed animals at home.",
    widget: "photo", // A snapshot beside the sentence
    // Photo 13 from the family folder (on or before Aug 2005).
    // TODO(Mars): alt text below is a plain placeholder description; edit as you like.
    photo: { src: "/ux-for-kids/kid-boarding.jpg", alt: "Mars as a kid in a white dress, sitting in a room with tall windows" },
  },
  {
    id: "spirograph",
    text: "The only toy I had was a spirograph and my coloring pencils. I'd use it to draw on the letters I'd send home.",
    widget: "spirograph", // Drag (or press space) to draw a spirograph curve
  },
  {
    id: "piano",
    text: "I took piano lessons.",
    widget: "piano", // A short row of keys that play notes
  },
  {
    id: "study",
    text: "I studied.",
    widget: "papers", // A pile of blank papers that scatter from the pointer
  },
  {
    id: "forgot",
    text: "I think I forgot how to play.",
    widget: "flicker", // The sentence itself flickers and fades
  },
];

// The "cute / fun / flashy" sentence, split so each word gets its own texture.
export const CUTE_FUN_FLASHY = {
  before: "When you forget how to play and ",
  hoverPhrase: "what it was like to be a kid", // Hover or tap reveals the photo
  middle: ", it’s easy to think that designing for kids just means designing ",
  words: [
    { word: "cute", texture: "furry" }, // Pettable hair texture
    { word: "fun", texture: "plastic" }, // Shiny plastic and bouncy
    { word: "flashy", texture: "chroma" }, // Sci-fi chroma and pixels
  ],
  after: " things.",
  // TODO(Mars): photo at public/ux-for-kids/kid-hover.jpg, plus alt text.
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
    // Photo 2 from the family folder: Mar 9, 2002, age 4–5.
    // position = which part of the photo stays in view when it's cropped to fit.
    // TODO(Mars): check the alt text.
    photo: { src: "/ux-for-kids/kid-preop.jpg", alt: "Mars at about four, in pink, holding a bunch of carnations", position: "50% 38%" },
    // TODO(Mars): the annotations around your photo on the timeline card.
    // Format: { icon: "speaker", text: "…" }. Empty shows a TODO slot.
    notes: [],
    tabs: {
      // Pre-Op deck, slides 3 (considerations) and 4 (in design).
      cognitive: [
        {
          icon: "symbol",
          kid: "Can think symbolically and representationally",
          design: "Skeuomorphic, non-abstract icons, i.e: a rubber eraser to represent an erase function",
        },
        {
          icon: "memory",
          kid: "Reason from what they can perceive, but have very limited working memory",
          design: "Simplistic instructions and gameplay for limited working memory",
        },
        {
          icon: "speaker",
          kid: "Are developing language skills but may not yet be literate",
          design: "Audio narration and clear visual guidance and cues for preliterate players",
        },
        {
          icon: "ripple",
          kid: "Learn through experimentation, cause and effect",
          design: [
            "Clear and immediate feedback to show cause-and-effect and help with learning gameplay",
            "Provide opportunities for discovery, experimentation and autonomy",
          ],
        },
        {
          icon: "undo",
          kid: "Struggle with conservation, classification, centration, and reversability",
          design: null, // TODO(Mars): the deck has no design line for this one
        },
        {
          icon: "mirror",
          kid: "Are egocentric, and struggle to understand other perspectives",
          design: null, // TODO(Mars): or move to Socioemotional
        },
        {
          icon: "parallel",
          kid: "Primarily engage in parallel play, not cooperative play, with others",
          design: null, // TODO(Mars): or move to Socioemotional
        },
      ],
      // Pre-Op deck, slides 5 and 6.
      physical: [
        {
          icon: "fingertip",
          kid: "Have not yet fully developed fine motor control skills",
          design: "Large touch targets and controls to accommodate a lack of precision",
        },
        {
          icon: "wobble",
          kid: "Have developed general gross motor skills, but are still clumsy",
          design: [
            "Forgiving margins around touch targets in case of error",
            "Avoid actions that can result in destructive or irreversible changes",
          ],
        },
        {
          icon: "grip",
          kid: "Cannot yet easily coordinate the use of both hands at once",
          design: "Placement of key buttons out of the way where a kid can accidentally tap",
        },
        {
          icon: "target",
          kid: "Struggle with hand-eye coordination",
          design: "Both tapping, including tap-to-place, and dragging for flexibility of interaction",
        },
        {
          icon: "swipe",
          kid: "Can tap (without precision), swipe, and drag but cannot drag for long durations. May be able to do one better than the other",
          design: "If enabling drag, only have drag for short durations and distances",
        },
        {
          icon: "turtle",
          kid: "Have slower physical reaction times",
          design: null, // TODO(Mars): the deck has no design line for this one
        },
      ],
      // TODO(Mars): you're writing this tab. Same shape: { icon, kid, design }.
      socioemotional: [],
    },
  },
  {
    id: "concrete",
    name: "Concrete Operational",
    ages: "Ages 7–11",
    // Photo 11 from the family folder: Feb 23, 2005 at Disney World, age 7–8.
    // TODO(Mars): check the alt text.
    photo: { src: "/ux-for-kids/kid-concrete.jpg", alt: "Mars at about seven, wearing a foam Statue of Liberty crown in a Disney World shop", position: "48% 35%" },
    notes: [], // TODO(Mars): annotations around your photo
    tabs: {
      // Concrete Op deck, slides 3, 4 and 7.
      cognitive: [
        {
          icon: "gears",
          term: "Logical thinking",
          kid: "Begin reasoning through problems using concrete information.",
          design: "Present information in clear, organized steps.",
        },
        {
          icon: "sort",
          term: "Classification",
          kid: "Can group objects and ideas based on shared characteristics.",
          design: "Allow children to compare, sort, and categorize.",
        },
        {
          icon: "steps",
          term: "Sequencing",
          kid: "Understand order, patterns, and steps.",
          design: "Explain events and ideas in an understandable order",
        },
        {
          icon: "domino",
          term: "Cause and effect",
          kid: "Recognize how actions lead to outcomes.",
          design: "Make relationships between actions and outcomes visible.",
        },
        {
          icon: "undo",
          term: "Reversibility",
          kid: "Understand that some actions can be undone or reversed.",
          design: null, // TODO(Mars): the deck has no design line for this one
        },
        {
          icon: "symbol",
          kid: "At this stage, children are increasingly capable of processing information, recognizing patterns, and solving problems. However, abstract concepts can still be challenging without something concrete to relate them to.",
          design: "Use visual examples to explain unfamiliar concepts.",
        },
      ],
      // Concrete Op deck, slide 5.
      physical: [
        {
          icon: "fingertip",
          kid: "Children around age nine generally have more developed fine motor skills and can navigate digital interfaces with greater precision.",
          design: ["Use clearly identifiable buttons and controls.", "Make interactive elements easy to tap and manipulate."],
        },
        {
          icon: "keyboard",
          kid: "However, interaction speed, complex gestures, and extensive typing may still create friction.",
          design: ["Avoid unnecessarily complicated gestures.", "Balance typing with visual choices and other ways to participate."],
        },
      ],
      // Concrete Op deck, slide 6.
      socioemotional: [
        {
          icon: "heart",
          kid: "Children become increasingly aware of other people's perspectives and begin to place greater importance on friendships, group participation, and fairness.",
          design: ["Encourage collaboration and shared participation.", "Support turn-taking and respectful interaction."],
        },
        {
          icon: "bubbles",
          kid: "They are developing the ability to consider different viewpoints, although social pressure and interpreting others' intentions can still be challenging.",
          design: ["Give children opportunities to express their own ideas.", "Create a welcoming environment where different perspectives are valued."],
        },
      ],
    },
  },
  {
    id: "formal",
    name: "Formal Operational",
    ages: "Ages 11–14+",
    // Selfie from around 2010, age 12–13.
    // TODO(Mars): check the alt text.
    photo: { src: "/ux-for-kids/kid-formal.jpg", alt: "Mars at about twelve, in a close-up selfie with a friend", position: "50% 40%" },
    notes: [], // TODO(Mars): annotations around your photo
    tabs: {
      // Formal Op deck, slide 4. Design lines are the deck's "In our game" lines.
      cognitive: [
        {
          icon: "cloud",
          term: "Abstract reasoning",
          kid: "Explore opinions and ideas beyond their own experience.",
          design: "Debate takes with no single right answer.",
        },
        {
          icon: "branch",
          term: "Hypothetical thinking",
          kid: "Ask “what if?” and imagine other outcomes.",
          design: "“Defend it or roast it” means picturing the other side.",
        },
        {
          icon: "scales",
          term: "Critical thinking",
          kid: "Evaluate arguments and question assumptions.",
          design: ["Weak / Solid / Airtight votes rate the reasoning.", "Voting can be swayed or reinforced by how the players argue."],
        },
        {
          icon: "mirror",
          term: "Metacognition",
          kid: "Reflect on their own thoughts, beliefs and choices.",
          design: "The unmasking shows how others beliefs and arguments might differ from your own.",
        },
        {
          icon: "bubbles",
          term: "Perspective-taking",
          kid: "Recognize viewpoints that differ from their own.",
          design: "Anonymous chat separates the idea from the person.",
        },
        {
          icon: "eye",
          term: "Adolescent egocentrism",
          kid: "New self-awareness comes with heightened self-consciousness and a sense that everyone is watching.",
          design: "That’s why every take and argument starts anonymous. But the unmasking then keeps people accountable after.",
        },
      ],
      // Formal Op deck, slides 8 ("What teen usability research found" → "What we did") and 9.
      physical: [
        {
          icon: "phone",
          kid: "Phones are their main device. Tiny targets, dropdowns and drag-and-drop frustrate them.",
          design: "Mobile-first portrait screens, big full-width buttons, tap and drag controls.",
        },
        {
          icon: "steps",
          kid: "They read less willingly than adults. Short chunks and plain language work best.",
          design: "One rule per onboarding card. Takes and replies are chat-length.",
        },
        {
          icon: "turtle",
          kid: "They’re impatient and give up fast, and they blame the product, not themselves.",
          design: "Every step has one clear next action: Lock it in, Judgement time, Next.",
        },
        {
          icon: "crowd",
          kid: "They hate being talked down to and want control over what they share.",
          design: "Witty, teen-voiced copy. Private rooms by default; you choose who joins.",
        },
        {
          icon: "brain",
          kid: "Unlike younger kids, 11–14 year olds navigate digital interfaces on their own. But their brains are still maturing, so we can’t assume adult-level decision-making or self-regulation.",
          design: null, // TODO(Mars): the deck has no design line for this one
        },
        {
          icon: "phone",
          kid: "Teens credit games with problem-solving skills and new friendships, but also report harassment and lost sleep.",
          design: "Meet them in the format they already love, games with friends, and practice speaking up before the big platforms, with built-in stopping points.",
        },
      ],
      // Formal Op deck, slides 6, 7, 10, 12 and 13.
      socioemotional: [
        {
          icon: "palette",
          term: "Identity development",
          kid: "Exploring beliefs, values, interests and style. Young teens also care more about looks and clothes.",
          design: ["Avatars let kids express style without a selfie.", "See yourself in it: 10 skin tones, textured hair, your own style."],
        },
        {
          icon: "heart",
          term: "Peer relationships",
          kid: "Friends become key sources of connection, support and influence, as the brain’s social areas change.",
          design: "Friends, not followers: Practice before the big platforms.",
        },
        {
          icon: "scales",
          term: "Values and fairness",
          kid: "Questioning old beliefs and building a stronger sense of right and wrong.",
          design: "Silly topics, anonymous takes and secret votes on arguments, never on people.",
        },
        {
          icon: "bubbles",
          term: "Social awareness",
          kid: "Getting better at understanding others’ feelings and putting their own into words.",
          design: null, // TODO(Mars): the deck has no design line for this one
        },
        {
          icon: "crowd",
          kid: "When teens know peers are watching, they take bigger risks and reward areas of the brain light up.",
          design: [
            "Takes stay anonymous and votes are secret until the tally, so players argue what they actually think.",
            "Names come out only at the reveal, and bricks reward speaking up and arguing well, not being popular.",
          ],
        },
        {
          icon: "shield",
          kid: "In a study of 945 adolescents, supportive monitoring went with kids being more open. Controlling monitoring went with more hiding.",
          design: "Safety by design, not surveillance: private friend rooms, no strangers, no adult reading over shoulders.",
        },
      ],
    },
  },
];

// ---------------------------------------------------------------------------
// Verb Studio (from the outline)
// ---------------------------------------------------------------------------

export const VERB = {
  heading: "Entering the Verb Studio",
  lead: "Our verb was:",
  word: "Communicate",
  // Typed out like a typewriter.
  // TODO(Mars): paste the dictionary definition you want, and its source.
  pronunciation: "",
  definition: "",
  source: "",
  question: "But what does communication look like at these stages?",
};

// One block per studio project. `paragraphs` can mix plain strings with
// { sparkle: "word" } pieces (see RichText in VerbStudio.jsx).
export const STUDIOS = [
  {
    id: "preop",
    stage: "Pre-operational Stage",
    project: "Little Lingo",
    team: "Alaa Shihab, Debodyuti Biswas, Mars Nevada", // As credited on the deck
    paragraphs: [
      [
        "We took inspiration from the incredible language-learning and brain development that happens in this stage. It’s like ",
        { sparkle: "magic" },
        " how young children learn. So many of the products for this stage are educational, like interactive picture books designed to teach pre-reading, math, and even STEM concepts.",
      ],
      [
        "But our team are all from immigrant families that have a different problem. We all have mother tongues we grow farther from every day. We wanted to tackle the “word gap” for kids from bilingual families like ours that are struggling to keep our language. So we created a playroom that comes to life to teach pre-literate kids vocabulary in two languages.",
      ],
    ],
    // Published Figma Make site, loaded in the tablet frame on tap.
    embed: { url: "https://water-idea-66931028.figma.site/", frame: "tablet", title: "Little Lingo" },
  },
  {
    id: "concrete",
    stage: "Concrete Operational Stage",
    project: "Faerie Charm",
    team: "Alaa Shihab, Debodyuti Biswas, Mars Nevada",
    paragraphs: [], // TODO(Mars): your Concrete Op copy
    // Live on GitHub Pages (marzynthecomets/faeriecharm). Built for phones, so it gets the phone frame.
    embed: { url: "https://marzynthecomets.github.io/faeriecharm/", frame: "phone", title: "Faerie Charm" },
  },
  {
    id: "formal",
    stage: "Formal Operational Stage",
    project: "Hot Take Court",
    team: "Alaa Shihab, Debodyuti Biswas, Mars Nevada",
    paragraphs: [], // TODO(Mars): your Formal Op copy
    embed: { url: "https://hot-take-court-khaki.vercel.app", frame: "phone", title: "Hot Take Court" },
  },
];

// TODO(Mars): your closing. An array of paragraphs; empty shows a TODO slot.
export const CLOSING = {
  heading: "",
  paragraphs: [],
};
