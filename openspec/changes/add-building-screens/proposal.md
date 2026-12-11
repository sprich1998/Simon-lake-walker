# Proposal

## Why

About me, Career, Creation, and Post Office open as a small card on the village. A click on the village outside that card dismisses it, so the building never feels like a place you entered.

## What Changes

This change is a public page. It does not change entry copy and it does not add a backend.

- Opening About me, Career, Creation, or Post Office replaces the card with one full-viewport screen for that building.
- The screen has two layers. The village painting stays fixed and fills the viewport, framed on the building that was opened. A content container sits over that painting, holds the entry that already exists, and scrolls on its own.
- A Back control at the top left of the screen returns to the village. Clicking the painting does not dismiss the screen.
- The field guide and world settings keep the small card. Blog and the 3D playground keep leaving the map for their own routes.

Assumption recorded because it was the recommended reading of "image background" and was not confirmed in a separate message: layer 1 is the existing village painting, `/world-2d/village.webp`, positioned per building. No new illustration is added. Escape also returns to the village, alongside Back.

## Capabilities

### New Capabilities

- `building-screens`: How a village building opens into a full-viewport screen, what that screen shows, and how the visitor leaves it.

### Modified Capabilities

- None. Profile copy, the work catalog, and the 3D playground stay as they are.

## Impact

- Home interaction in `src/features/world-2d/atlas.tsx` and `src/features/world-2d/atlas.css`. Entry copy in `src/features/world-2d/entries.tsx` stays. The painting is the existing `public/world-2d/village.webp`.
- No new route, API, or dependency.
- Out of scope: new copy, new plates per building, shareable building URLs, restyling the field guide or world settings, the blog, `/play`, a password page, and an AI chat.
