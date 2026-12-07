# Design

## Context

See proposal.md for why, and `specs/sky-playground/spec.md` for the behavior. The root layout in `src/app/layout.tsx` wraps every route in a `max-w-3xl` column and `SiteHeader`. The installed Next.js docs require that root layout to keep the `<html>` and `<body>` tags. `notFound()` is called from `src/app/work/[slug]/page.tsx`. The root `not-found` file also handles unmatched URLs and is sent with every route, so it must stay a Server Component.

There is no Three.js dependency. Home, work, and case studies read `src/content/` and stay readable pages.

## Goals / Non-Goals

**Goals:**

- One client canvas at `/play`, outside the readable column, with a follower camera and keyboard walking.
- Leave `/`, `/work`, and `/work/[slug]` on the current shell, including the missing-case-study state.

**Non-Goals:**

- A second app, a static HTML entry, post-processing, mouse-look, or a character file imported from elsewhere.
- Changing `src/content/`.

## Decisions

### Keep this app and add a client canvas

Add `three` and `@react-three/fiber` at versions that support the installed React 19. Render the scene from a client component loaded with `next/dynamic` and `ssr: false`, from a server `src/app/play/page.tsx`. The frame loop stays inside the canvas. Do not add `@react-three/drei` or a post-processing pass.

Alternative: replace Next.js with one static page, as Eddie's Dragon Isles does. Rejected because the readable site, and the later password page and `/api/chat`, stay in this app. Alternative: draw the scene with vanilla Three.js in a `useEffect`. Rejected because Fiber already binds the loop to React 19 and the scene is one tree.

### Move the readable shell into a route group

Root layout keeps fonts, `globals.css`, metadata, `<html>`, and `<body>`. Move the column and `SiteHeader` into `src/app/(site)/layout.tsx`, and move `page.tsx` and `work/` under `src/app/(site)/`. `/play` stays a sibling of that group, so the URL is unchanged and the scene is not wrapped by the column.

Extract the column and header into a server component, `src/components/site-shell.tsx`. `(site)/layout.tsx` renders it. `src/app/not-found.tsx` renders it too, because an unmatched URL is drawn inside the root layout only. Move the current not-found body under that shell. `notFound()` from a case study is then covered by `src/app/(site)/not-found.tsx` inheriting the shell from its group layout, so a missing slug still shows the header.

Alternative: cover the header with a fixed canvas and leave the root layout alone. Rejected because the header would remain in the tab order on `/play`.

### Follower camera, camera-relative keys

When the held combination of W, A, S, and D changes, resolve a camera-space vector on the ground plane. Keep that world direction until the combination changes so the follow camera can settle behind the walker. At the moment the combination changes, W is away from the camera, S toward it, A left, D right. Normalize the vector so a diagonal is not faster. Set the figure's facing toward that vector while it is moving, and leave the facing unchanged when it stops. Place the camera behind that facing, looking at the figure, and ease the camera toward the new offset instead of snapping it.

Listen on `window` while the playground is mounted. Ignore events whose target is an input, textarea, select, or content-editable element. Call `preventDefault` for those four keys and for Space so the page does not scroll. Space applies no motion.

The return control is an HTML link to `/` painted over the canvas, labeled so it reads as a way home. It is not a mesh.

Alternative: Eddie's flight mapping, where A and D yaw the body. Rejected because the spec is strafe on the ground. Alternative: drag-to-look. Rejected because the spec has no pointer control; the camera only follows.

### Original figure and a large flat

Build the figure in code as one group: a dark body, a head, and a short cape, using `meshStandardMaterial` near black. No glTF and no texture copied from Sky or from Eddie's repo. A warm hemisphere light plus one directional light keep the black shape readable against a light sky color and fog. Bob the figure with its speed so walking is visible.

The ground is one large plane. The figure's height stays locked to that plane. Fog hides the distant edge, so the first walk does not need walls.

Alternative: a downloaded Sky child model. Rejected because that model is not ours to ship.

### Header link

Add a `Play` link to `/play` in `src/components/site-header.tsx`, beside Work. The playground page sets its document title to Play.

## Risks / Trade-offs

- [Moving pages into `(site)` drops the column from a route that was forgotten] → After the move, check `/`, `/work`, a real case study, a missing slug, and an unknown URL. Each of those still uses `SiteShell`.
- [The canvas throws during server render] → Load it with `ssr: false`. If WebGL cannot start, the overlay still shows the link home and a short line that the scene could not start.
- [Strafe makes the camera swing] → Ease the camera behind the new facing. Do not add mouse-look to compensate.
- [A long walk reaches the plane edge] → Use a large plane and fog. Walls are a later change.
- [Root `not-found` is loaded on every route] → Keep it a Server Component that only renders `SiteShell` and the existing copy.

## Migration Plan

Deploy the same Next.js app. No content or data move. Rollback is reverting this change; `/play` disappears and the pages return to the root layout.

## Open Questions

The sky and ground colors can be chosen while building, provided the sky reads as open and the figure stays black. That choice does not change the spec or the tasks.
