# Tasks

## 1. Profile content

- [x] 1.1 Update `src/content/site.ts` with the name Cheuk Hei Li, the product-engineer role in Melbourne, a profile and document description that do not mention games, the email, LinkedIn, and GitHub links, the CV skill list, and the Monash degree. Verify the file contains those facts and does not contain a phone number.

## 2. Experience

- [x] 2.1 Replace the empty list in `src/content/experience.ts` with Oncall (July 2023 to July 2026), Mediora (July 2025 to October 2025), and Obsclair (Pre-launch, empty end). Put the four Oncall outcomes and the two-hospital Mediora outcome in the summaries. Verify those dates and outcomes are in the file and Obsclair has no start or end month.
- [x] 2.2 In `src/app/page.tsx`, print a single period label when an experience end date is empty, and render contact, skills, and education from `src/content/site.ts` on `/`. Verify `/` shows Cheuk Hei Li, the three links, three roles, every skill, and the degree, and that the page text has no phone number and no game wording.

## 3. Work catalog

- [x] 3.1 In `src/content/projects.ts`, delete Cultivation and TeachMeAny and rename the remaining record to slug `obsclair` and title Obsclair, with a link to `https://obsclair.com` and copy for a pre-launch booking platform. Keep admin, backend, background jobs, and an iOS app in what was built. Verify the module exports only that project and that `/work` and `/` list only Obsclair.
- [x] 3.2 Confirm `/work/obsclair` renders that case study, and `/work/cultivation`, `/work/teachmeany`, and `/work/obscur` render the existing not-found page. Verify by opening each route.
