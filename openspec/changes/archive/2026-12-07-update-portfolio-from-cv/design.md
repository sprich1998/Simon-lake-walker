# Design

## Context

See proposal.md for why. The home page reads `site` for the heading, role, and intro, and renders `experience` only when that list has entries. Selected work and `/work` both read `projects`. A case-study route exists only while its slug is in that list; an unknown slug already calls `notFound()`. Each experience row is one summary, and the date column always prints `start — end`.

## Goals / Non-Goals

**Goals:**

- Put identity, contact, skills, and education in the existing content modules and render them with the current home-page rhythm.
- Let one experience row show a single period label.
- Remove case studies by deleting their records, and rename the remaining record in place.

**Non-Goals:**

- A new page, a redirect map, or a change to the case-study sections (problem, what was built, where it stands, stack, links).
- Publishing the phone number in any content file.

## Decisions

### Keep three content modules

Add contact, skills, and education to `src/content/site.ts` beside name, role, description, and intro. Keep roles in `src/content/experience.ts` and the case study in `src/content/projects.ts`.

Alternative: one profile module. Rejected because the home page, header, and metadata already import `site`, and experience already has its own type.

### One summary per role

Fold each CV role into the existing summary string, in the site's short voice. The Oncall summary carries the four quantified outcomes. The Mediora summary carries the two-hospital adoption. The Obsclair summary stays shorter than the case study: founder, pre-launch booking, multi-party booking, payments, and provider operations.

Alternative: render every CV bullet. Rejected because the experience type is one paragraph and the page is a set of notes, not a résumé layout.

### Period label when there is no end date

Render `start — end` only when both strings are non-empty. Otherwise render the one that is set. Oncall and Mediora use full month names so the visible range reads July 2023 to July 2026 and July 2025 to October 2025. Obsclair uses start `Pre-launch` and an empty end. Do not invent a start month, and do not rewrite July 2026 to Present.

Alternative: a separate `period` field. Rejected because two strings already cover both shapes.

### Contact, skills, and education sit on the home page

Under the intro, link email, LinkedIn, and GitHub to the destinations in the public-profile spec. After experience, add a skills section and an education section using the same label-and-body rows as experience. Skills are the CV list, shown as text, not as a badge component.

The header and document title already use `site.name`, so setting that field to Cheuk Hei Li updates both. Rewrite `site.description` and `site.intro` so neither mentions a game.

### Rename the case study by editing its record

Change the remaining project slug from `obscur` to `obsclair`, the title to Obsclair, and add the link `https://obsclair.com`. Rewrite the summary, problem, and outcome around a pre-launch service-booking platform, multi-party booking, payment flows, and provider operations. Leave the built copy naming admin, backend, background jobs, and an iOS app.

Deleting the Cultivation and TeachMeAny records removes their routes. No redirect config.

## Risks / Trade-offs

- [Public email can be scraped] → Publish only the three CV contact links. Leave the phone number out of the repository content.
- [Obsclair appears as both a role and a case study] → The role is the founder line. The case study keeps the product detail. Do not paste one into the other.
- [July 2026 is already past] → Show the CV end date. A later CV can change it.
- [Old slugs 404] → Accepted. No redirect map in this change.
- [A long skills line is denser than the rest of the page] → One text list in the existing type scale, not a new visual treatment.

## Migration Plan

Edit the content and the home page, then deploy this app as usual. Rollback is reverting that commit. Visitors with an old project URL get the existing not-found page.
