# Proposal

## Why

The public site is a readable CV. The next step is a small place a visitor can walk through, in a soft open-sky style, before any flight, islands, or shared world exist.

## What Changes

This change is a public page. It does not change CV content and it does not add a backend.

- Add `/play`, a full-viewport walking scene: one flat ground, one original black figure in the spirit of a Sky child (dark body, simple head, short cape), and a camera that follows behind.
- Move with W, A, S, and D relative to the camera. The figure turns toward the direction it walks. No jump and no flight.
- Keep `/`, `/work`, and `/work/[slug]` as they are. Add a header link to `/play`, and a way from the scene back to the readable site.
- The centered column and site header in the root layout must not frame the scene. The scene fills the viewport.

Assumptions recorded because they were not confirmed in a later message: the route is `/play`; "a flat" means one ground plane under an open sky, not a room; the figure is original procedural geometry, not a copied character; the header link label is "Play".

## Capabilities

### New Capabilities

- `sky-playground`: The public walking scene, how the visitor moves, and how they enter and leave it.

### Modified Capabilities

- None. The project has no synced specs yet. Home, work, and case-study behavior stay as they are.

## Impact

- Route added: `/play`.
- Layout: `src/app/layout.tsx` currently wraps every page in a `max-w-3xl` column and `SiteHeader`. The scene needs a presentation that escapes that shell. `src/components/site-header.tsx` gains a link to `/play`.
- New client scene code under `src/`, plus the Three.js dependencies that scene needs. No new API route.
- Out of scope: replacing or removing the Next.js app, replacing the home page, CV copy, flight, jumping, extra characters, islands, weather, post-processing, sound, hand tracking, multiplayer, a Cloudflare relay, a password page, and an AI chat. Eddie Chan's photos, story, and likeness, the Crimson Loong shaders, and the Sky character model are not reused.
