// "Death: A Data Poem" (#/data-viz, under Design in the nav).
// Mars's essay around three charts ported from their Observable notebooks,
// closing with Tennyson's In Memoriam, VII.

import { useEffect } from "react"; // Runs page-level setup when the page opens
import SiteNav from "./SiteNav.jsx"; // Site-wide top nav
import { C, F, useIsMobile } from "./tnsShared.jsx"; // Colours, fonts, phone check
import { tsSize, tsLead } from "./typeScale.js"; // The site's type scale
import { INK, ScrollbarStyles } from "./dataViz/shared.jsx"; // #201E17, the page and chart background
import DeathCertificates from "./dataViz/DeathCertificates.jsx";
import LeadingCauses from "./dataViz/LeadingCauses.jsx";
import PoetryNetwork from "./dataViz/PoetryNetwork.jsx";

// Page colours and header font.
const PAGE_TEXT = C.sand50; // #FFFCF7
// TL;DR colour: the death-certificate dots' gold (#FFE2AD), mixed halfway
// toward the page text colour (#FFFCF7) so it's a little paler.
const TLDR_COLOR = "#FFEFD2";
const HEADER_FONT = "'Reenie Beanie', cursive"; // Google font, loaded in index.html

// Reusable text styles for this page.
const body = { margin: "0 0 16px", fontFamily: F.sans, fontSize: tsSize("body"), lineHeight: tsLead("body"), maxWidth: "62ch" };
const header = (level) => ({ margin: "0 0 20px", fontFamily: HEADER_FONT, fontWeight: 400, fontSize: tsSize(level), lineHeight: 1.6 });
const sourceStyle = { margin: 0, fontFamily: F.mono, fontSize: tsSize("small"), letterSpacing: "0.06em", textTransform: "uppercase", lineHeight: 1.5, maxWidth: "62ch" };

// The intro paragraph, under the page title.
const INTRO =
  "One summer, I met a poet in a garden. We talked about how data sometimes feels too big to really understand. How do you turn numbers into something that helps you understand life? Or, in this case, death? As we walked over the garden path stones, we talked about the idea of a data poem, wrangling data the way we wrangle words into poems, to help us understand or express something too big to say otherwise.";

// Each section: heading, story paragraphs, "Why this visualization type?",
// the chart, an optional image, then the source with a link.
const SECTIONS = [
  {
    id: "count-the-dead",
    title: "How Do We Count the Dead?",
    // TL;DR for skimmers, shown right above the chart. `how` is the bold how-to-use part.
    tldr: {
      text: "A dot chart showing the thirty most common names and those who died from 1862 to 1948 in New York, by county.",
      how: "Select the county to view and scroll to see the whole chart. Hover on a dot to see that person’s information.",
    },
    paragraphs: [
      "The New York City Municipal Archives has been working on digitizing death certificates to provide the city, families, and researchers with scans of historical death certificates. This dataset represents some of the digitized death certificates from 1862 to 1948, organized by county. You’ll see there are still gaps in the dataset where either the records have not yet been digitized or are simply unavailable. Cemeteries did require death certificates before burial so there’s 3.73M rows in the original dataset. This visualization shows only those who died on the 29th of November, which is the day of the month I was born. There is no word in the English language for one who leaves the world when you come in. I wonder who shall arrive as I leave.",
    ],
    why: "I wanted to preserve the individual in the data, even as I aggregate them by most common names in the dataset. I chose to group by most common names in the dataset, but allow for tooltips to reveal individual information. Since in some cases there are so many Johns for example, the chart required a bit of beeswarming, or stacking, to show clusters within a year.",
    source: "NYC Open Data, “NYC Historical Vital Records: Index to Digitized Death Certificates”",
    href: "https://data.cityofnewyork.us/City-Government/NYC-Historical-Vital-Records-Index-to-Digitized-De/797j-9xvg/about_data",
    Chart: DeathCertificates,
    // Shown under the chart: page 1 of Anna Elizabeth Stears's certificate.
    figure: {
      src: "/data-poem/anna-stears-death-certificate.jpg",
      width: 1054, // Real pixel size, so the page reserves the space before it loads
      height: 1540,
      alt: "Handwritten Certificate of Death for Anna Elizabeth Stears, dated 29 November 1862: age 59, residence No. 14 Rush St., female, born in England, cause of death phthisis pulmonalis, parents born in England. Signed by the attending physician, R. H. Dusenbury; certificate number 4366.",
      caption: "The death certificate for Anna Elizabeth Stears, from Kings County, who died on November 29, 1862 at age 59.",
    },
  },
  {
    id: "how-people-die",
    title: "How Do People Die? Or, On Unfairness",
    // TL;DR for skimmers, shown right above the chart. `how` is the bold how-to-use part.
    tldr: {
      text: "A barley trellis chart showing the leading causes of death in New York City from 2007 to 2021, separated by race/ethnicity and gender to show disparities.",
      how: "Press Play or drag the Year slider to see data from different years. Scroll to the bottom of the chart and use the zoom function to zoom in on the less predominant causes.",
    },
    paragraphs: [
      "The Bureau of Vital Statistics and New York City Department of Health and Mental Hygiene collects data on the leading causes of death in New York City. This dataset interested me because, yes, we all have to die, but no one should have to be more likely to die of a certain cause because of who they were born as. This visualization shows the age-adjusted rates of the leading causes of death for different race and ethnic groups, separated by gender, from 2007-2021. This is an examination of unfairness in death, which comes for us all, but shouldn’t come for us unfairly.",
    ],
    why: "Barley trellises allow you to facet out subsets within datasets to really examine the differences between them. I wanted to be able to see the differences between years (for example, in 2020, COVID-19 jumps up to the very top) while not losing the less common causes at the bottom of the chart, which can be examined using the zoom function.",
    source: "NYC Open Data, “New York City Leading Causes of Death”",
    href: "https://data.cityofnewyork.us/Health/New-York-City-Leading-Causes-of-Death/jb7j-dtam/about_data",
    Chart: LeadingCauses,
  },
  {
    id: "poet-writes-about-death",
    title: "When A Poet Writes About Death…",
    // TL;DR for skimmers, shown right above the chart. `how` is the bold how-to-use part.
    tldr: {
      text: "A network graph showing the themes that occur within Alfred Lord Tennyson’s poems about death in the Poetry Foundation dataset. The bigger the theme node, the more connections it shares with the other themes. The color of the node shows which categorical family it belongs in.",
      how: "Grab a node and pull it to examine its connections.",
    },
    paragraphs: [
      "Years ago, I found myself in Chile for work. I had toted along 100 Poems to Break Your Heart by Edward Hirsch. It was an odd choice for a poolside read but I have always loved poetry, to the point where I begged my guide to take me to Pablo Neruda’s house, La Chascona, right after climbing off a grueling 10 hour flight. Hirsch’s book is an anthology of poems about heartbreak, grief and suffering, and in it, he writes about Alfred Lord Tennyson’s In Memoriam, VII from 1848. Alfred Lord Tennyson is the poet with the most poems about death in the Poetry Foundation dataset, with sixteen poems tagged with the theme of “Death.” In Memoriam was written around 15 years after the death of Tennyson’s friend Arthur Hallam. Hallam was just twenty-two when he died.",
      "I find the Poetry Foundation dataset particularly compelling when thinking about death, data and poems. Each poem is tagged with themes, from nature to social commentary about class to infancy. I wanted to know, when Tennyson is writing about death, what else is he writing about?",
    ],
    why: "A network visualization allows us to examine the connections between tagged themes in Tennyson’s poems about death in the dataset. Pull on a theme node and see what other themes it is connected to.",
    whyLabel: "Why this visualization?", // Mars's wording for this section
    source: "The Poetry Foundation",
    href: "https://huggingface.co/datasets/suayptalha/Poetry-Foundation-Poems",
    Chart: PoetryNetwork,
  },
];

// In Memoriam, VII (1848, public domain). Each stanza is a list of lines;
// `true` marks the indented middle lines, as in the printed poem.
const POEM = [
  [["Dark house, by which once more I stand"], ["Here in the long unlovely street,", true], ["Doors, where my heart was used to beat", true], ["So quickly, waiting for a hand,"]],
  [["A hand that can be clasp'd no more—"], ["Behold me, for I cannot sleep,", true], ["And like a guilty thing I creep", true], ["At earliest morning to the door."]],
  [["He is not here; but far away"], ["The noise of life begins again,", true], ["And ghastly thro' the drizzling rain", true], ["On the bald street breaks the blank day."]],
];

export default function DataViz() {
  const isMobile = useIsMobile(); // true under 900px

  // The page's own (window) scroll bar is drawn by the browser for the whole
  // document, outside this component. On this dark page it came out black on
  // near-black, so: while this page is open, tell the browser the document is
  // dark and give it a light scroll bar. Put everything back when leaving,
  // so the light pages of the site keep their normal scroll bar.
  useEffect(() => {
    const root = document.documentElement; // The <html> element
    const before = { scheme: root.style.colorScheme, color: root.style.scrollbarColor, bg: root.style.background };
    root.style.colorScheme = "dark"; // Safari/iOS: draw light scroll indicators
    root.style.scrollbarColor = "rgba(255,252,247,0.55) " + INK; // Chrome/Firefox: light thumb on dark track
    root.style.background = INK; // No light flash when you over-scroll past the top or bottom
    root.classList.add("dv-scroll"); // Older Safari: the ::-webkit-scrollbar rules from ScrollbarStyles
    return () => {
      root.style.colorScheme = before.scheme;
      root.style.scrollbarColor = before.color;
      root.style.background = before.bg;
      root.classList.remove("dv-scroll");
    };
  }, []);

  return (
    <div style={{ background: INK, minHeight: "100vh", color: PAGE_TEXT }}>
      <ScrollbarStyles />{/* Light scrollbars on the dark chart and table boxes */}
      <SiteNav isMobile={isMobile} current="data-viz" />
      <main style={{ maxWidth: 1200, margin: "0 auto", padding: isMobile ? "32px 16px 80px" : "64px 40px 120px" }}>
        {/* Page title and intro */}
        <h1 style={header("h1")}>Death: A Data Poem</h1>
        <p style={{ ...body, marginBottom: isMobile ? 56 : 88 }}>{INTRO}</p>

        {SECTIONS.map(({ id, title, tldr, paragraphs, why, whyLabel, source, href, Chart, figure }) => (
          <section key={id} id={id} aria-labelledby={`${id}-h`} style={{ marginBottom: isMobile ? 72 : 112 }}>
            <h2 id={`${id}-h`} style={header("h2")}>{title}</h2>
            {paragraphs.map((p, i) => <p key={i} style={body}>{p}</p>)}
            {/* "Why this visualization type?" as a bold lead-in, before the chart */}
            <p style={body}>
              <strong>{whyLabel ?? "Why this visualization type?"}</strong> {why}
            </p>
            {/* TL;DR right above the chart: what it is, then how to use it (bold). */}
            {/* Whole TL;DR in DM Mono, normal case. */}
            <p style={{ ...body, fontFamily: F.mono, color: TLDR_COLOR, marginTop: 32, marginBottom: 0 }}>
              TL;DR: {tldr.text} <strong style={{ fontWeight: 500 }}>{tldr.how}</strong>
            </p>
            {/* The chart, with a little air below */}
            <div style={{ margin: "16px 0 32px" }}><Chart /></div>
            {/* Optional image under the chart, with a visible caption */}
            {figure && (
              <figure style={{ margin: "0 0 32px", maxWidth: 480 }}>
                <img
                  src={figure.src}
                  alt={figure.alt}
                  width={figure.width}
                  height={figure.height}
                  loading="lazy" // Don't download it until it's near the screen
                  style={{ display: "block", width: "100%", height: "auto", borderRadius: 4 }}
                />
                <figcaption style={{ ...body, fontSize: tsSize("medium"), marginTop: 12, marginBottom: 0 }}>
                  {figure.caption}
                </figcaption>
              </figure>
            )}
            {/* Source, linked; opens in a new tab */}
            <p style={sourceStyle}>
              Source:{" "}
              <a href={href} target="_blank" rel="noreferrer" style={{ color: PAGE_TEXT }}>
                {source}
              </a>
            </p>
          </section>
        ))}

        {/* Closing poem */}
        <section aria-labelledby="poem-h" style={{ maxWidth: "62ch" }}>
          <h2 id="poem-h" style={{ ...header("h2"), marginBottom: 8 }}>In Memoriam, VII</h2>
          <p style={{ ...body, marginBottom: 28 }}>By Alfred Lord Tennyson</p>
          {POEM.map((stanza, i) => (
            <p key={i} style={{ ...body, marginBottom: 24 }}>
              {stanza.map(([line, indent], j) => (
                // Each line on its own row; indented lines step in 2em.
                <span key={j} style={{ display: "block", paddingLeft: indent ? "2em" : 0 }}>{line}</span>
              ))}
            </p>
          ))}
        </section>
      </main>
    </div>
  );
}
