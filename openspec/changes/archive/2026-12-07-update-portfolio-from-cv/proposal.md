# Proposal

## Why

The public site still introduces a game and a side project, and the home page has no experience. The CV is the account that should be on the site: product engineering work at Oncall, Mediora, and Obsclair.

## What Changes

This change is public page content. It does not add a backend, a CMS, or a new route.

- Replace the site name, role, description, and intro with the CV identity: Cheuk Hei Li, product engineer in Melbourne, and a short profile drawn from the CV. The header currently says Simon; that visible name is replaced.
- Show email, LinkedIn, and GitHub on the home page. **The CV mobile number is out of scope and must not be published.**
- Fill the home experience list from the three CV roles, including the stated dates and the quantified outcomes.
- Show skills and education from the CV on the home page.
- **BREAKING:** Remove the Cultivation and TeachMeAny case studies, including `/work/cultivation` and `/work/teachmeany`.
- **BREAKING:** Rename the remaining case study from Obscur to Obsclair and move it from `/work/obscur` to `/work/obsclair`. Keep the existing product detail (admin, backend, jobs, iOS) where the CV does not contradict it, and align the public name, link, and framing with the CV.
- Drop game wording from the intro and the document description.

Assumptions recorded because they were not confirmed in a later message: both Cultivation and TeachMeAny are removed; the public name becomes the CV name; skills and education appear on the home page; no redirects are added for the old slugs.

## Capabilities

### New Capabilities

- `public-profile`: Home-page identity, contact, profile, skills, education, and experience.
- `work-catalog`: Which case studies exist, and what each public case study says.

### Modified Capabilities

- None. The project has no specs yet.

## Impact

- Content: `src/content/site.ts`, `src/content/experience.ts`, `src/content/projects.ts`. Skills, education, and contact need a content home; the experience type has a single summary per role.
- Pages: `src/app/page.tsx` already renders experience when the list is non-empty, and needs sections for contact, skills, and education. `src/app/work/page.tsx` and `src/app/work/[slug]/page.tsx` follow `projects.ts`. `src/app/layout.tsx` already reads the site name and description.
- Routes removed: `/work/cultivation`, `/work/teachmeany`, `/work/obscur`. Route added: `/work/obsclair`.
- Out of scope: the password page, the AI chat, a CMS, accounts, redirects, a downloadable CV, and publishing the phone number.
