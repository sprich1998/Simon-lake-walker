# Proposal

## Why

The sky scene at `/play` and the lantern village at `/playground` live in unrelated folders, and the folder named `playground` is the sky scene. Grouping both worlds under one `test3d` directory makes the two scenes easy to find and keeps the figure they share in one place.

## What Changes

This change is an internal source layout. It is not a public page, not content, and not a backend seam. Visitors still open the same scenes at the same URLs.

- Sky-scene code moves from `src/components/playground/` into `src/test3d/play/`.
- Lantern-village code moves from `src/features/village/` into `src/test3d/village/`.
- The shared figure (`traveler.ts`, `traveler-cloak.ts`, `traveler-details.ts`) moves into `src/test3d/traveler/`, because both worlds build it.
- `src/app/play/page.tsx` and `src/app/playground/page.tsx` stay where they are and import the moved scenes. Next.js only serves a URL from `src/app/`.
- Texture files stay under `public/playground/`, `public/village/`, and `public/traveler/`. Those paths are what the scenes load.

Assumption recorded because it was the recommended reading of "re-structure of those directory" and was not confirmed in a separate message: public URLs stay `/play` and `/playground`, and the shared figure lives in `src/test3d/traveler` rather than inside either world.

## Capabilities

### New Capabilities

- None. Folder layout is not a visitor-facing behavior. This change sets `skip_specs: true`.

### Modified Capabilities

- None. `sky-playground` still describes `/play`. This move does not change that requirement. The live header currently links to `/playground` with the label Playground, which already differs from that spec; this change does not resolve that drift.

## Impact

- Moved scene files under `src/components/playground/` and `src/features/village/`, plus the two imports in `src/app/play/page.tsx` and `src/app/playground/page.tsx`.
- No new route, API, dependency, or copy.
- Out of scope: changing `/play` or `/playground`, moving public texture folders, updating the header or the `sky-playground` spec, the 2D village, blog, work pages, a password page, and an AI chat.
