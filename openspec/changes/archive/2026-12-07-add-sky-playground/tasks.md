# Tasks

## 1. Dependencies

- [x] 1.1 Add `three` and `@react-three/fiber` to `package.json` at versions that support the installed React 19. Do not add `@react-three/drei`. Verify `npm ls three @react-three/fiber` exits 0.

## 2. Readable shell

- [x] 2.1 Extract the centered column and `SiteHeader` from `src/app/layout.tsx` into a Server Component `src/components/site-shell.tsx`. Render that shell from `src/app/layout.tsx`. The root not-found page inherits it until the route-group move. Verify `/` still shows the site header and the home heading inside the column.

- [x] 2.2 Read `node_modules/next/dist/docs/app/api-reference/file-conventions/layout.md` and `not-found.md` before editing. Move `src/app/page.tsx` and `src/app/work/` under `src/app/(site)/`. Render `SiteShell` from `src/app/(site)/layout.tsx`. Let `src/app/(site)/not-found.tsx` inherit that shell and render the shared not-found copy. Leave `src/app/layout.tsx` with fonts, global CSS, metadata, `<html>`, and `<body>` only, and keep `src/app/not-found.tsx` a Server Component that renders `SiteShell` around the existing not-found copy. Verify `/`, `/work`, `/work/obsclair`, `/work/missing`, and an unknown URL each show the site header, and `/play` does not exist yet.

## 3. Playground scene

- [x] 3.1 Add a server `src/app/play/page.tsx` with document title Play. Load a client `src/components/playground/playground.tsx` through `next/dynamic` with `ssr: false`. Fill the viewport with one canvas: a large flat ground, an open sky, fog, a warm hemisphere light, one directional light, and one original black figure (body, head, short cape) built from meshes. Paint an HTML link to `/` over the canvas. If the canvas cannot start, keep that link and a short failure line. Verify `/play` fills the viewport, shows one black figure on the ground under the sky, hides the site header, and the overlay link opens `/`.

- [x] 3.2 In `src/components/playground/playground.tsx`, resolve W, A, S, and D in camera space when the held combination changes, keep that direction while held, move on the ground, normalize diagonals, lock its height to the plane, turn it toward travel, and ease the camera to a spot behind that facing. Ignore those keys when an input, textarea, select, or content-editable element is focused. Prevent default for those keys and for Space, and do not move on Space. Bob the figure while it moves. Verify in the browser: hold W to walk away from the camera, A to move left, S to move toward the camera, W+D to move diagonally without extra speed, release to stop, and Space to stay on the ground. While strafing, the figure faces its travel and the camera stays behind it.

## 4. Entry link

- [x] 4.1 Add a Play link to `/play` beside Work in `src/components/site-header.tsx`. Verify the header on `/` and on `/work` shows Play and that link opens the playground.

## 5. Integration

- [x] 5.1 Walk the `sky-playground` scenarios on `/`, `/work`, `/work/obsclair`, and `/play`: readable pages stay readable, the header link and return link work, the scene has one figure and no site header, and the movement checks from 3.2 still hold. Verify `npm run lint` exits 0.
