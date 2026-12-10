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

The text CV is available at `/cv`. The separate Three.js playground is at `/play`.
