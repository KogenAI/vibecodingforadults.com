# Align Season 1 curriculum copy with Lesson 02

Slug: align-season-one-curriculum-copy
Model: not applicable — the change is static page copy with no state or interacting rules
Acceptance:
- .kogen/intents/align-season-one-curriculum-copy/acceptance.feature
- features/steps/align-season-one-curriculum-copy__site.js

The public curriculum on the course home page names Lesson 02 "From a feature base to a working paywall" and says it follows a test payment through to lesson access. The reviewed cut of Lesson 02 ends before payment and is about context management. This change retitles Lesson 02 to "Context management for coding agents" and replaces its description so that it describes context management for the reviewed cut and makes no payment, paywall or lesson-access claim. This is curriculum copy only: lesson order and numbering, the other six lessons, the offer ($49 founding access, $99 afterwards), purchase buttons and links, dates, and repository and release ownership stay exactly as they are. The old Lesson 02 title and description are removed completely, with no alias.

The release goes through the existing release workflow for KogenAI/vibecodingforadults.com (a push to `main` publishes production, per the README), and the live page is https://vibecodingforadults.com/. The canonical Season 1 Studio syllabus revision, that release, the live check, and the record of the saved syllabus revision and live verification all happen outside this checkout. The repository README places publication receipts in the owning course workspace. This Intent covers only the copy in this repository, which the acceptance checks through the built site. It does not claim those external steps.

## Decisions
- Lesson 02 is titled exactly "Context management for coding agents" in the lesson list on the home page, and the old title no longer appears in the built page or its Markdown (evidence: src/pages/index.astro; README.md) (source: request)
- Lesson 02's description is rewritten for the reviewed cut: it keeps the reusable project base and the forked feature conversation, speaks about managing the context the agent carries between tasks, and makes no claim about payment, a paywall, a test payment, purchase or lesson access (evidence: src/pages/index.astro) (assumption: the wording of the new description is the Shaper's, because the linked Issue's outline was not available to this shaping; the title and the cut boundary come from the request) (source: request)
- Lesson numbers, order, titles and descriptions of lessons 01 and 03 to 07, the curriculum note, the $49 and $99 offer, both purchase buttons with their `Course access click` event class and course platform link, the "Videos are coming soon" note, and the README dates and ownership statements stay unchanged (evidence: src/pages/index.astro; README.md) (source: request)
- Acceptance observes the built site produced by `npm run build` (`dist/index.html` and `dist/index.md`), not the Astro source text, because the page and its Markdown are what visitors and agents read (evidence: package.json; src/pages/index.astro; scripts/build-agent-content.py) (source: request)
- No setting or option is added, and the README is not edited; the syllabus revision and live verification records are not repository files (evidence: README.md) (source: request)

## Source comparison
- Lesson 02 title "Context management for coding agents": addressed in src/pages/index.astro and asserted on the built page.
- Lesson 02 claims match a reviewed cut that ends before payment: addressed by removing the paywall, test-payment and lesson-access claims from src/pages/index.astro.
- Preserve lesson order, dates, offer and release ownership (existing release workflow for KogenAI/vibecodingforadults.com): addressed by scenarios that pin the order, the other titles, the offer, the purchase links and the README statements.
- Revising the canonical Season 1 Studio syllabus, publishing through the existing release workflow, verifying the live site, and recording the saved revision and live verification: omitted from this contract because they run outside this checkout and need the Issue outline, the Studio workspace and network access. Not verifiable by acceptance.
- The linked Issue's full outline: not available to this shaping, so no per-lesson claim beyond Lesson 02 is changed.

## Tests
- Lesson 02 has the new title and the old title is gone from the built page and Markdown: scenario through the built site (scenario)
- Lesson 02's description is about context and makes no payment, paywall or lesson-access claim: scenario through the built site (scenario)
- Lesson order, numbers and the other six titles are unchanged: scenario through the built site (scenario)
- The offer, purchase buttons and the coming-soon note are unchanged: scenario through the built site (scenario)
- README dates and release ownership statements are unchanged: scenario reading README.md (scenario)
- The site still builds: the configured `npm run build` check (existing)

## Feasibility
- none
