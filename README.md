# Simon portfolio

Public site for Simon's work. Next.js App Router, content in `src/content/`.

## Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Edit

| File | What it changes |
| --- | --- |
| `src/content/site.ts` | Name, role, intro |
| `src/content/projects.ts` | Project cards and case studies |
| `src/content/experience.ts` | Roles on the home page |

Routes: `/`, `/work`, `/work/[slug]`.

The illustrated atlas at `/` uses the artwork's 1672 × 941 coordinate space.
Edit landmarks, hit areas, effects placement and quality presets in
`src/features/world-2d/scene.ts`. The PixiJS engine loads on the client.
Visit `/?worldDebug` in development to inspect hitboxes, coordinates, camera,
animation state and frame rate. World settings includes per-effect switches in this mode.

The text CV is available at `/cv`. The lantern village is at `/playground`. Use WASD to walk, drag to orbit, scroll to zoom, C to detach the camera, and R to return to the opening view. Touch screens have a movement joystick and pinch zoom. The sky island is at `/play`.

## Writing a blog post

Add one Markdown file to `src/content/blog/`. A file named `a-day-at-the-workshop.md`
gets its own page at `/blog/a-day-at-the-workshop`. The directory at `/blog`
lists posts newest first. Rebuild the site to publish new or edited files.

```markdown
---
title: A day at the workshop
date: 2026-12-10
subtitle: Notes from the workbench.
cover: /blog/workshop.webp
coverAlt: A sketchbook on the workbench.
---

Opening paragraph.

## A closer look

![A drawing in the sketchbook](/blog/sketch.webp)
```

Only the title and date are required. Use lowercase filenames with hyphens.
Place local images in `public/blog/` and reference them as `/blog/filename.webp`.
