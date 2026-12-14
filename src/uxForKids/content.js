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
  title: "Designing for Kids? Not Child’s Play",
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
    stack: true, // Sentence centered above, toy shown bigger underneath
  },
  {
    id: "study",
    text: "I studied. A lot.",
    widget: "papers", // A pile of blank papers that scatter from the pointer
    stack: true, // Sentence centered above, toy shown bigger underneath
  },
  {
    id: "forgot",
    text: "I think I forgot how to play.",
    widget: "flicker", // The sentence itself flickers and fades
  },
];

// The "cute / fun / flashy" sentence. The three words show as 3D letters
// (their look is set in Words3D.jsx); this list is what screen readers hear.
export const CUTE_FUN_FLASHY = {
  before: "When you forget how to play and ",
  hoverPhrase: "what it was like to be a kid", // Shown as plain text (the hover photo is off)
  middle: ", it’s easy to think that designing for kids just means designing things that are ",
  words: [
    { word: "cute" }, // Pink clay
    { word: "fun" }, // Orange toy plastic
    { word: "flashy" }, // Purple chrome
  ],
  after: "", // Nothing after the 3D words; they end the sentence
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
      // Copied from the stage-cards design canvas (Dec 13), where Mars rewrote every card.
      // Each card: icon (from Icons.jsx), optional term (small heading), kid (the front),
      // design (the back: one string, or a list when there are several lines).
      cognitive: [
        {
          icon: "symbol",
          kid: "Can think symbolically and representationally.",
          design: "Use skeuomorphic, literal and non-abstract icons and elements, like a classic pink rubber eraser for an erase button or scissors for a cut function.",
        },
        {
          icon: "memory",
          kid: "Reason from what they can perceive, but have very limited working memory.",
          design: "Give simplified and clear instructions and keep gameplay simple for their limited working memory. If a kid struggles or is stuck, you can cue kids with reminders or tips.",
        },
        {
          icon: "speaker",
          kid: "Are developing language skills but may not yet be literate.",
          design: "Add audio narration and guidance and clear visual cues like highlights, arrows, and pulsing elements.",
        },
        {
          icon: "ripple",
          kid: "Learn through experimentation, cause and effect.",
          design: [
            "Clear and immediate feedback to show cause-and-effect and help with learning gameplay.",
            "Provide opportunities for discovery, experimentation and autonomy.",
          ],
        },
        {
          icon: "undo",
          kid: "Struggle with conservation, classification, centration, and reversibility, different kinds of logical analysis.",
          design: "Make sure games are not logically complex or require analysis of multiple classification types at the same time (ex: sorting by color AND shape).",
        },
        {
          icon: "puppet",
          kid: "Engage in imaginary play and role-play.",
          design: "Design games with the opportunity for kids to role-play like digital dollhouses or playact as characters or in different worlds or settings.",
        },
      ],
      physical: [
        {
          icon: "fingertip",
          kid: "Have not yet fully developed fine motor control skills. They have developed gross motor skills but are still clumsy and developing and cannot yet easily coordinate the use of both hands at once.",
          design: "Use large touch targets and controls to accommodate a lack of precision. Give other elements large buffer zones to reduce misclicking. Avoid actions that can result in destructive or irreversible changes. Place key buttons out of the way where a kid can accidentally tap.",
        },
        {
          icon: "target",
          kid: "Struggle with hand-eye coordination.",
          design: "Support multiple means of selecting and navigating, like using both tapping, including tap-to-place, and dragging for flexibility of interaction.",
        },
        {
          icon: "swipe",
          kid: "Can tap (without precision), swipe, and drag but cannot drag for long durations. May be able to do one better than the other.",
          design: "If enabling drag, only have drag for short durations and distances.",
        },
        {
          icon: "turtle",
          kid: "Have slower physical reaction times.",
          design: "Avoid designing games that rely on precision and reaction times, or pressure from a timer.",
        },
      ],
      socioemotional: [
        {
          icon: "heart",
          kid: "Benefit from parent-child co-viewing and co-play together that leads to conversation and emotional engagement.",
          design: "Prompt parents on how they can play with their kids together or start conversation on play and what kids are doing.",
        },
        {
          icon: "compass",
          kid: "Value autonomy and like making their own choices about what a game really is and how to play it.",
          design: "Design games without a set way to play, prioritize open exploration and experimentation without rules.",
        },
        {
          icon: "myself",
          kid: "Are egocentric, and struggle to understand other perspectives. Have not yet developed a theory of mind, or ability to infer others’ thoughts or emotions.",
          design: "When designing characters, use overt facial expressions combined with explicit verbalized statements about preferences or thoughts (ex: a monkey smiling broadly and saying \"I love bananas!\").",
        },
        {
          icon: "parallel",
          kid: "Primarily engage in parallel play, not cooperative play, with others.",
          design: "Design games that don't require collaboration of other players or c reate games and toys that kids can use in their own ways, in their own worlds, side by side.",
        },
        {
          icon: "storm",
          kid: "Can get easily overwhelmed and frustrated when stuck leading to meltdowns.",
          design: "Give ample guidance, tips, supportive and encouraging messages.",
        },
        {
          icon: "sparkle",
          kid: "Can become overstimulated by fast-pacing or flashy extras.",
          design: "Be thoughtful about sensory overstimulation in design, including sound effects and animation. Excessive rewards can distract from learning.",
        },
      ],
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
      // Copied from the stage-cards design canvas (Dec 13), where Mars rewrote every card.
      // Each card: icon (from Icons.jsx), optional term (small heading), kid (the front),
      // design (the back: one string, or a list when there are several lines).
      cognitive: [
        {
          icon: "gears",
          term: "Logical thinking",
          kid: "Begin reasoning through problems using concrete information but still struggle with complexity.",
          design: "We can start designing games that require logical thinking like simple mysteries, puzzles, physics games and mazes.",
        },
        {
          icon: "steps",
          term: "Sequencing",
          kid: "Can now read at their grade level, understand order, patterns, and steps.",
          design: "Kids can now follow multi-step instructions for more complex play, but instructions should still be simple and clear with the option for audio narration. Still provide tips and help as an option for kids to turn on and off.",
        },
        {
          icon: "sort",
          term: "Classification",
          kid: "Can group objects and ideas based on multiple shared characteristics at the same time.",
          design: "Allow children to compare, sort, and categorize. Sorting and organizing games can get fun now.",
        },
        {
          icon: "domino",
          term: "Cause and effect",
          kid: "Recognize how actions lead to outcomes.",
          design: "Make relationships between actions and outcomes visible with immediate feedback like haptics, animation and sound.",
        },
        {
          icon: "undo",
          term: "Reversibility",
          kid: "Understand that some actions can be undone or reversed.",
          design: "Include back buttons, reverse and erase functions, but also still clarify if a player means to start over completely.",
        },
        {
          icon: "wonder",
          kid: "At this stage, children are increasingly capable of processing information, recognizing patterns, and solving problems. However, abstract concepts can still be challenging without something concrete to relate them to.",
          design: "Use visual examples to explain unfamiliar concepts.",
        },
      ],
      physical: [
        {
          icon: "fingertip",
          kid: "Generally have more developed fine motor skills and can navigate digital interfaces with greater precision but are still refining their motor controls.",
          design: [
            "Interaction speed, complex gestures, and extensive typing may still create friction.",
            "Avoid unnecessarily complicated gestures.",
            "Avoid overly short reaction time windows and add leeway for younger players.",
          ],
        },
        {
          icon: "keyboard",
          kid: "Are more used to typing and spelling but may still be slow typists.",
          design: [
            "Offer ways to communicate quickly with preset phrases or emojis.",
            "Avoid gameplay that requires fast typing and spelling.",
            "Include autocorrect to support players prone to misclicking and typos.",
          ],
        },
        {
          icon: "ball",
          kid: "Have developed more agility, strength and balance and are much more physically active.",
          design: "Try designing games that incorporate physical activity like games that detect movement and gestures or prompt action.",
        },
        {
          icon: "sun",
          kid: "Spend more time outdoors playing with others.",
          design: "Avoid marathon sessions and incorporate natural stopping points within the game that encourage offline time and play.",
        },
        {
          icon: "moon",
          kid: "Need to spend a significant amount of time sleeping for proper development.",
          design: "Detect late night play and encourage users to come back tomorrow. Avoid serving notifications or special game events late at night. In games set in a world, adjust the in-game lighting to cue winding down and remind players it’s getting late.",
        },
      ],
      socioemotional: [
        {
          icon: "crowd",
          kid: "As they attend school and spend more time with classmates, begin to spend more time with friends than parents. Value best friends and friend groups.",
          design: "Allow for shared and cooperative gameplay with friends. Avoid open servers and give kids one-time join codes they can share with each other in person or through existing communication modes.",
        },
        {
          icon: "scales",
          kid: "Children become increasingly aware of other people's perspectives and begin to place greater importance on group participation, and fairness.",
          design: [
            "Encourage collaboration and shared participation.",
            "Support turn-taking and respectful interaction.",
            "Have clear rules and guidelines on interactions. Explain clearly how and why points are given.",
          ],
        },
        {
          icon: "bubbles",
          kid: "They are developing the ability to consider different viewpoints, although social pressure and interpreting others' intentions can still be challenging.",
          design: [
            "Give children opportunities to express their own ideas.",
            "Create a welcoming environment where different perspectives are valued.",
          ],
        },
        {
          icon: "eye",
          kid: "Start to become more self-conscious and compare themselves to others.",
          design: [
            "Avoid public leaderboards and reward personal progression and mastery over competing with others.",
            "Avoid power-ups, skins and accessories that can only be bought using micro-transactions with real world currency, which amplify real world class differences among peers.",
          ],
        },
        {
          icon: "shield",
          kid: "May be exposed to or start cyberbullying other children. May be exposed to strangers and safety concerns online.",
          design: [
            "Allow for blocking and reporting other users and provide resources and encouragement to talk to a trusted adult.",
            "Prevent kids from sharing sensitive information like real names and locations with others. Use detection and blocking.",
            "Use blocklists for swears, slurs and threats. Use quick-select preset chat options and emojis instead of open input text.",
          ],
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
      // Copied from the stage-cards design canvas (Dec 13), where Mars rewrote every card.
      // Each card: icon (from Icons.jsx), optional term (small heading), kid (the front),
      // design (the back: one string, or a list when there are several lines).
      cognitive: [
        {
          icon: "flowchart",
          kid: "Can use logical reasoning comfortably, plan and strategize, and consider different variables.",
          design: "Games can have more complex gameplay with strategic aspects, puzzles, mysteries, competition and timing. Games can include variables that affect gameplay, like power-ups and different ways to solve a problem and win.",
        },
        {
          icon: "eye",
          kid: "Are still ego-centric, along the lines of believing they are unique and indestructible, and like they always have an audience. This leads to idealism, ambition, but also a lack of concern for safety and anxiety about performance.",
          design: "Incorporate many safety, health and well-being design techniques, especially behind the scenes. Allow them to explore their identity and new ways to play and express themselves without consequences or being surveilled or shamed.",
        },
        {
          icon: "selfthought",
          kid: "Can think about their own thinking, metacognition. They reflect on their own thoughts, learning, and even mistakes. They can also strategize how to change their approaches.",
          design: "Design with cues on where things went wrong, or how to change an approach, without overly leading the player.",
        },
        {
          icon: "cloud",
          kid: "Can think abstractly about concepts like justice or freedom, and reason through hypothetical \"what if\" situations without concrete examples.",
          design: "Games can have more complex, emotional storylines that raise questions of morality and ethics. Games can ask players to debate, weigh moral choices, or even choose whether to play as a good or bad character.",
        },
        {
          icon: "memory",
          kid: "Have increased capacity in their working memory.",
          design: "Design games with more lore and world-building. Games can include move combinations that require memorization. Create multiple missions and side quests for players to keep in mind and fulfill.",
        },
        {
          icon: "brain",
          kid: "Have more developed executive function and self-regulation but can get easily distracted.",
          design: "Digital experiences should avoid distracting kids with unnecessary notifications and bids for engagement. Games should provide reminders to take a break or have built-in limits on screen time.",
        },
        {
          icon: "steps",
          kid: "Not all kids reach full cognitive development in the formal stage.",
          design: "Make sure digital experiences still offer guidance and support and offer alternative ways to solve problems like visual hints and cues as an option to toggle on. Offer different levels of difficulty to players.",
        },
      ],
      physical: [
        {
          icon: "grow",
          kid: "Are entering puberty and may be feeling discomfort with their appearance and how their body is changing.",
          design: [
            "Give kids total control of how their avatars look, including body type and shape.",
            "Don't lock them into one look or type, and allow them to change as they want.",
            "Don't gate options behind real world currency transactions.",
          ],
        },
        {
          icon: "heart",
          kid: "May be exploring their gender presentation, identity or sexuality.",
          design: [
            "Avoid strict gender binaries in how avatar options, clothing and accessories are organized.",
            "Include representation in character design and inclusive storylines.",
          ],
        },
        {
          icon: "scales",
          kid: "May be more aware of social issues, including racism and may be unsatisfied with the representation they have in media.",
          design: [
            "Have a wide range of skin tones and feature options in avatar customization.",
            "Include diverse representation in hair type by including different kinds of hairstyles, textures, head coverings, bald options (for those with alopecia), skin conditions and more.",
          ],
        },
        {
          icon: "moon",
          kid: "Are changing their sleep cycles to two hours later in a puberty phase delay.",
          design: [
            "Remind users of the value of sleep and encourage them to step away late at night.",
            "Give teens the option to create a wind-down routine of their own to help ease them into the night.",
            "Avoid late night notifications and game events.",
          ],
        },
        {
          icon: "phone",
          kid: "Are using phones more than any other device and are in quick modes of use.",
          design: "Use large single-tap buttons, clear interfaces, and offer short chunks of text for quick reading and comprehension.",
        },
        {
          icon: "headphones",
          kid: "Are using headphones frequently and often exceeding healthy sound levels.",
          design: [
            "Be considerate in sound design and include mix options for sound effects vs dialogue vs game score.",
            "Auto-level noise mix when transitioning from quiet cutscenes to loud gameplay.",
            "Provide reminders to lower volume after use time has exceeded healthy limits.",
          ],
        },
      ],
      socioemotional: [
        {
          icon: "crowd",
          kid: "Are more susceptible to peer pressure and strongly desire the approval of their peers.",
          design: "Avoid rewarding constant performance for an audience, including likes, streaks, views, and a follower or friends count.",
        },
        {
          icon: "friends",
          kid: "Want to play with their friends and larger groups with people.",
          design: "Support multiplayer play without opening games up to strangers. Use join codes or private servers for players to join. Add collaborative and cooperative elements to games.",
        },
        {
          icon: "compass",
          kid: "Want autonomy and privacy from parents.",
          design: [
            "Encourage kids to have open and honest dialogue with their parents about their game play and any issues they may encounter. Provide outside resoures like the Trevor Project if a child feels unsafe bringing it up sensitive topics with their parents.",
            "Have a shared menu to co-design limits on a flexible basis.",
            "Provide resources for parents about healthy gameplay and how to talk to their teens.",
          ],
        },
        {
          icon: "puppet",
          kid: "Are exploring their identity and different roles and paths in life.",
          design: [
            "Allow kids to explore different identities and roles without committing to just one.",
            "Offer players multiple ways to customize their avatars, with inclusive options for skin, hair, and clothing (including options outside the gender binary).",
            "Design games with multiple role types, not everyone is a fighter, some are healers, for example.",
          ],
        },
        {
          icon: "brain",
          kid: "Are entering the time of onset for most mental health issues.",
          design: [
            "Provide resources for kids who express mental health concerns, and direct them towards trusted adults.",
            "Detect concerning language and allow peers to anonymously flag an account for a well-being check. Guard against users using them as harassment tools (ex: overreporting).",
          ],
        },
        {
          icon: "shield",
          kid: "Are vulnerable to cyberbullying and harassment. Are also at risk of grooming and emotional manipulation.",
          design: [
            "Allow users to block and report others. Provide follow-up resources and a guide on how to bring up the issue with their parents or caretakers.",
            "Prevent sending and sharing of photos on the platform.",
            "Use blocklists and language detection to ensure that users don't use harassing language or exchange sensitive information about themselves. Be sure not to block minority language like AAVE or LGTBQ+ language and slang.",
          ],
        },
        {
          icon: "phone",
          kid: "Can develop intense parasocial feelings for celebrities or even chatbots.",
          design: "Avoid designing chatbots based on a character that can even imply reciprocity of emotion or feeling.",
        },
      ],
    },
  },
];

// ---------------------------------------------------------------------------
// Verb Studio (from the outline)
// ---------------------------------------------------------------------------

export const VERB = {
  heading: "So how do we put these ideas into practice?",
  lead: "Our verb for inspiration was:",
  word: "Communicate",
  // Typed out like a typewriter.
  // Merriam-Webster, "communication," sense 1a (checked on merriam-webster.com, Dec 2026).
  // Mars's paraphrase, if wanted instead (then drop the Merriam-Webster credit):
  // "The act or process of sharing or exchanging information, ideas, thoughts, or feelings through words, signs, signals, or behavior."
  pronunciation: "kə-ˌmyü-nə-ˈkā-shən",
  definition: "The act or process of using words, sounds, signs, or behavior to express or exchange information or to express thoughts, feelings, etc., to another person.",
  source: "Merriam-Webster",
  // Its own scrollytelling beat (same look as the intro beats), with a snapshot to the right.
  // An array shows as separate paragraphs within the beat.
  question: [
    "But communication can mean many different things to kids, their relationships, and how they express themselves.",
    "Our challenge was to find out what mattered most at each stage.",
  ],
  // TODO(Mars): alt text is a plain placeholder description; edit as you like.
  questionPhoto: { src: "/ux-for-kids/kid-communicate.jpg", alt: "Two dressed-up kids at a party: a grinning girl in a tiara with her arm around a little boy in a red tie", position: "50% 30%" },
};

// One block per studio project. `paragraphs` can mix plain strings with
// { sparkle: "word" } pieces and { define: "phrase", definition: "…" } pieces
// (see RichText in VerbStudio.jsx).
export const STUDIOS = [
  {
    id: "preop",
    stage: "Pre-operational Stage",
    project: "Little Lingo",
    team: "Alaa Shihab, Debodyuti Biswas, Mars Nevada", // As credited on the deck
    icons: ["blocks", "twolang", "magnify"], // One per paragraph, in order (drawings in Icons.jsx)
    paragraphs: [
      [
        "We took inspiration from the incredible language-learning and brain development that happens in this stage. It’s like ",
        { sparkle: "magic" },
        " how young children learn. So many of the products for this stage are educational, like interactive picture books designed to teach pre-reading, math, and even STEM concepts.",
      ],
      [
        "But our team are all from immigrant families that have a different problem. We all have mother tongues we grow farther from every day. We wanted to tackle the ",
        // { define, definition }: an underlined phrase that shows its definition on hover, focus or tap.
        { define: "word gap", definition: "The difference in the number of words and language exposure young children hear and learn before starting school." },
        " for kids from bilingual families like ours that are struggling to keep our language. So we created a playroom that comes to life to teach pre-literate kids vocabulary in two languages. The game features large and some pulsing buttons, open-ended play, and audio voiceover from the characters since kids at this stage have limited fine motor skills, have their own ideas of playtime, and are not yet able to read.",
      ],
      [
        // { bold: "…" } renders in bold (see RichText). Sits right above the Little Lingo prototype.
        { bold: "What I learned:" },
        " In playtesting, it was so interesting to watch how testers (adults, but young at heart) wanted to explore beyond the playroom or hunted for Easter eggs or more to do. They also wished to explore more ways to play with and accessorize the toys in moments of self-expression. Some even wanted more narrative like a classic storybook. It’ll be fun to build those moments out in the future.",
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
    icons: ["bracelet", "scroll", "gemrace"], // One per paragraph, in order (drawings in Icons.jsx)
    paragraphs: [
      [
        "For this stage, we were inspired by the deep friendships and connections kids form, especially young girls. The classic friendship bracelet, braided and traded on the playground. We were also inspired by the magic of growing up and discovering the world. There are many fantasy games for kids, but we wanted to design a game that centered on playing together and supporting one another in solving problems, in this case, mazes.",
      ],
      [
        "The game features “faerie names” or pseudonyms for kids to pick for their own privacy and safety and one-time use join codes for shared gameplay. The charms in the game both function as power-ups in play but also as a means of self-expression and sharing with friends. Friends are also able to send “scrolls” or pre-set messages and emojis to each other.",
      ],
      [
        { bold: "What I learned:" },
        " It was really fun to watch people play. I appreciated seeing how some players aided each other by giving tips and directions and encouragement while others played competitively, trying to beat each other to the remaining gems in each maze. Some even used the emoji sending to playfully spam each other. I also learned that while playful, certain UI elements were confusing to players and needed to be more traditionally designed for clarity and usability. Communication learnings indeed!",
      ],
    ],
    // Live on GitHub Pages (marzynthecomets/faeriecharm). Built for phones, so it gets the phone frame.
    embed: { url: "https://marzynthecomets.github.io/faeriecharm/", frame: "phone", title: "Faerie Charm" },
  },
  {
    id: "formal",
    stage: "Formal Operational Stage",
    project: "Hot Take Court",
    team: "Alaa Shihab, Debodyuti Biswas, Mars Nevada",
    icons: ["gavel", "skintones", "thought"], // One per paragraph, in order (drawings in Icons.jsx)
    paragraphs: [
      [
        "For this stage, we thought a lot about how teens and pre-teens exist in social groups and how they participate in discourse, having playful arguments about hot takes like “is a hot dog a sandwich?” How do we turn that into a game while still taking into account the social pressures and performance anxiety of this stage? How do we make sure arguments remain civil and pleasant? This game lets players debate their takes and judge them anonymously, but arguments are revealed after the verdict, keeping players accountable. The chat is open text input but with a comprehensive blocklist, with suggested replacements for language that is borderline (ex: savage) to encourage players to be more thoughtful about their language. The game also rewards participation as well as winning outright.",
      ],
      [
        "Since in this stage, self-expression visually is important, we spent a lot of time building out inclusive hairstyles, skin and hair colors, and outfits and accessories. None of which are gated behind real world currency microtransactions.",
      ],
      [
        { bold: "What I learned:" },
        " The moment of unmasking during playtesting was meant to be fun and surprising, but users had not noticed the renaming aspect of the game. Users enjoyed the gameplay but felt pressured to come up with a hot take on the spot, prompting us to think about adding a randomizer button to help prompt users. They also spent much more time than expected on the avatar customization stage, delighting in the process, commenting on their joy at being represented.",
      ],
    ],
    embed: { url: "https://hot-take-court-khaki.vercel.app", frame: "phone", title: "Hot Take Court" },
  },
];

// The closing. The heading's `typed` word types itself out when it scrolls in.
// Then the paragraphs, then the photos (polaroids) and the sketches (torn paper).
export const CLOSING = {
  heading: { before: "But what do I want to ", typed: "communicate", after: "?" },
  paragraphs: [
    "To me, designing for kids is about creating worlds in which kids can imagine better ones, in which they can see themselves as anything they want to be or doing whatever they want to do.",
    "The word “communicate” was a challenge since as a child, I was very introverted and often lost in the world of books.",
    "I struggled to learn how to play with others, preferring parallel play. It is only as an adult that I have truly gotten to learn the value of play and how it can connect us with others and discover parts of ourselves we never knew existed.",
  ],
  photos: [
    { src: "/ux-for-kids/closing-playtest.jpg", alt: "Students playtesting the Hot Take Court game in class." },
    { src: "/ux-for-kids/closing-me.jpg", alt: "Mars sitting at their laptop, smiling at the camera while they work on the Faerie Charm game." },
    // TODO(Mars): alt text below is a plain placeholder description; edit as you like.
    { src: "/ux-for-kids/closing-kid.jpg", alt: "Mars as a little kid in pink, grinning ear to ear with arms flung out." },
  ],
  sketches: { src: "/ux-for-kids/closing-sketches.jpg", alt: "Sketches Mars drew during the process." },
};
