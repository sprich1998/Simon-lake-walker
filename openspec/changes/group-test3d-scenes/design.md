# Design

## Context

See proposal.md for why. `/play` is the sky scene. `src/app/play/page.tsx` imports `PlaygroundLoader` from `src/components/playground/playground-loader.tsx`, which loads `playground.tsx`. That folder also holds the lake, flight, gardens, and shores. `/playground` is the lantern village. `src/app/playground/page.tsx` imports `Village` from `src/features/village/village.tsx`. The village engine and controller import the figure from `src/components/playground/traveler.ts` and `traveler-cloak.ts`. The sky scene imports the same figure through relative paths in `playground.tsx`, `flight-animation.ts`, and `run-animation.ts`.

Next.js maps a URL from the folder under `src/app/`. A scene folder outside `src/app/` does not change a URL. Texture strings such as `/playground/lake-woodlands.webp`, `/village/meadow.webp`, and `/traveler/hood.webp` are public URLs, not source paths.

## Goals / Non-Goals

**Goals:**

- One source tree, `src/test3d/`, with `play/`, `village/`, and `traveler/`.
- Keep every relative import that stays inside a moved folder working without a rewrite.
- Leave the two route files in `src/app/` and point them at the new folders.

**Non-Goals:**

- A route group `(test3d)`, a URL prefix `/test3d`, or a move of `public/`.
- Editing archived change tasks that still name `src/components/playground/`.

## Decisions

### Put scene code in `src/test3d`, and leave the routes in `src/app`

```
src/app/play/page.tsx              stays, imports @/test3d/play/playground-loader
src/app/playground/page.tsx        stays, imports @/test3d/village/village
src/test3d/play/                   sky scene, formerly src/components/playground
src/test3d/village/                lantern village, formerly src/features/village
src/test3d/traveler/               traveler.ts, traveler-cloak.ts, traveler-details.ts
```

Move with `git mv` so history follows the files. After the sky folder moves, update the three relative figure imports to `../traveler/traveler`. The figure's own imports of `./traveler-details` and `./traveler-cloak` stay, because those three files move together. Village CSS stays beside `village.tsx`, so `./village.module.css` stays valid. Other imports inside each world are relative and stay valid.

Alternative: `src/app/(test3d)/play` and `src/app/(test3d)/playground`. A route group keeps the URLs, but it only wraps pages. The scene modules would still need a home, and the group would not match the requested `play` and `village` folders. Alternative: `src/app/test3d/play`. That would publish `/test3d/play` and drop `/play`. Rejected because this change keeps the current URLs.

### Give the shared figure its own folder

`src/test3d/traveler/` holds `traveler.ts`, `traveler-cloak.ts`, and `traveler-details.ts`. The sky scene and the village both import from `@/test3d/traveler/` (the sky scene may keep the relative `../traveler/traveler` form). Neither world then depends on the other's folder.

Alternative: leave the figure inside `play/` and have the village import it from there. Rejected because the village would depend on the sky scene's directory for a mesh both worlds build. Putting the figure inside `village/` has the same problem in the other direction.

### Leave texture URLs alone

Do not move `public/playground/`, `public/village/`, or `public/traveler/`. The scenes already request those URL prefixes. Moving the files would 404 the textures unless every string changed, which is outside this layout change.

## Risks / Trade-offs

- [A relative import still points at `./traveler` after the figure leaves the sky folder] → Update the three files named above, then search for `components/playground` and `features/village` and expect no remaining source imports.
- [The CSS module is left behind] → Move `village.module.css` with `village.tsx`.
- [A reader expects `test3d` to appear in the URL] → The route files stay in `src/app/play` and `src/app/playground`. Check both URLs still render after the move.
- [`sky-playground` still says the header Play link goes to `/play`, while the header links to `/playground`] → Leave that drift. This move does not touch the header.

## Migration Plan

Move the files, fix the imports listed above, and run the type check and lint. Rollback is reverting that commit. No content, route, or deploy step.

## Open Questions

None. The figure's folder is recorded in the proposal as an assumption and is settled here so the task list can name the files.
