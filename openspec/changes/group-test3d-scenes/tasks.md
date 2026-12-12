# Tasks

## 1. Shared figure

- [x] 1.1 `git mv` `src/components/playground/traveler.ts`, `traveler-cloak.ts`, and `traveler-details.ts` into `src/test3d/traveler/`. Verify the three files are there and `traveler.ts` still imports `./traveler-details` and `./traveler-cloak`.

## 2. Sky scene (`/play`)

- [x] 2.1 `git mv` the remaining sky files from `src/components/playground/` into `src/test3d/play/`: `about-garden.tsx`, `career-village.ts`, `distant-shores.tsx`, `dusk-sky.tsx`, `flight.ts`, `flight-animation.ts`, `garden-geometry.ts`, `lake.tsx`, `playground.tsx`, `playground-loader.tsx`, `portfolio-buildings.tsx`, `projects-yard.tsx`, `run-animation.ts`, and `scenery-instances.ts`. Verify `src/components/playground/` is gone and those files sit in `src/test3d/play/`.
- [x] 2.2 Point the figure imports in `src/test3d/play/playground.tsx`, `flight-animation.ts`, and `run-animation.ts` at `../traveler/traveler`. Point `src/app/play/page.tsx` at `@/test3d/play/playground-loader`. Verify those four files no longer mention `components/playground` or `./traveler`, and `npm run lint` reports no error in them.

## 3. Lantern village (`/playground`)

- [x] 3.1 `git mv` `src/features/village/` to `src/test3d/village/`, including `atmosphere.ts`, `buildings.ts`, `controller.ts`, `creek.ts`, `engine.ts`, `geometry.ts`, `landscape.ts`, `layout.ts`, `village.tsx`, and `village.module.css`. Verify `village.module.css` is beside `village.tsx` and `src/features/village/` is gone.
- [x] 3.2 Point `src/test3d/village/engine.ts` and `controller.ts` at `@/test3d/traveler/traveler` and `@/test3d/traveler/traveler-cloak`. Point `src/app/playground/page.tsx` at `@/test3d/village/village`. Verify those three files no longer mention `features/village` or `components/playground`, and `npm run lint` reports no error in them.

## 4. Integration

- [x] 4.1 Search the source tree for `components/playground` and `features/village` and verify the only remaining hits, if any, are archived OpenSpec notes. Open `/play` and `/playground` and verify each still renders its scene, and that `public/playground/`, `public/village/`, and `public/traveler/` were not moved.

## Workflow follow-up

- Archive the change after the move is reviewed.
