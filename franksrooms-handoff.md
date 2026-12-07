# FranksRooms case study — handoff

## Where things are
- **Repo:** marzynthecomets/portfolio, branch `franksrooms-reels` (not merged to main; merge only when Mars asks)
- **Latest preview:** https://portfolio-pdl2u42hb-marzynthecomets-projects.vercel.app/#/franksrooms
- **Stack:** React 18 + Vite, inline styles. Tokens in `src/tnsShared.jsx` (C.navy #10094C, C.lime100 #E4F262, F.mono DM Mono, F.sans DM Sans, useIsMobile at 900px, usePrefersReducedMotion)
- **Route:** `#/franksrooms` (src/main.jsx), listed in src/SiteNav.jsx CASE_STUDIES

## Key files
- `src/FranksroomsCaseStudy.jsx` — the whole page (Band, Quote w/ brush border-image, Methods, Tasks, TOC/Rail w/ dark-band detection, ReelBand, Placeholder…)
- `src/BeforeAfterReel.jsx` — before/after reel player (camera planning, lime wipe, callouts, cursor, lime controls w/ navy text; back/dot jumps snap without replaying)
- `src/franksroomsReels.js` — frame sizes + SEARCH_REEL, LOCATION_REEL, WELCOME_REEL beats and captions (captions finalized with Mars)
- `public/franksrooms/` — frames, header.mp4 (2560×820, Mars's V3) + header-poster.webp, quote-brush.png, study/ media, methods/ SVGs, tldr/ SVGs

## Done
- Three reels placed after each finding
- Hero header video at 2×, navy surround (#10094C)
- Methods animations (accent #2514BA, bg #FFFCF7), stat removed from data animation
- Brush quote frames restored
- TL;DR card drawings (who = site with FR logo, bars centered in banner; what; why = building + dashed arc + lime cursor w/ navy outline + person; how)

## Next up — FPO slots, one at a time
Mars wants to chat through each before building. **No new animations until Mars says so** — static drawings only.
1. **The Brief** (405×372, SAND band #F4EEE3) — proposed idea: journey strip search → results → listing → profile → message, friction marks where findings 1–3 landed. Awaiting Mars's answer.
2. Three scenario images
3. Ten participant icons — abstract, not gendered
4. Four Analysis & Synthesis card images
5. Three finding circles
- Annie portrait is excluded (Mars handles it)

## Still needed from Mars
- SUS score, Tobii setup photo, GA data for analysis cards
- Conclusion section (not in Figma yet; left out of TOC)

## Working style
- "hold for edits" = collect feedback, change nothing until "send it" / "go"
- Go one item at a time; keep replies short
- Drawing style so far: navy strokes, lime highlights, #2514BA accent, simple flat shapes; generators live in the old session's scratchpad (not persistent) — rebuild in the repo or new scratchpad as needed
- Verify with Playwright screenshots; Vercel preview URL via `gh api repos/marzynthecomets/portfolio/deployments?sha=<sha>`
- Commit trailer: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
