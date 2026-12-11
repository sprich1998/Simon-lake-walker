# Design

## Context

See proposal.md for why, and `specs/building-screens/spec.md` for the behavior. The home page is the atlas in `src/features/world-2d/atlas.tsx`. One `<dialog class="atlas-dialog">` shows About me, Career, Creation, Post Office, the field guide, and world settings. The dialog is a centered card, at most 510px wide and 80svh tall. A pointer down on the backdrop, outside that card, sets the sheet to null. Escape closes it through the dialog's native cancel. While any sheet is open, the world engine is paused.

Chapter copy already lives in `src/features/world-2d/entries.tsx`. Captions and titles live in `atlas.tsx` and `src/features/world-2d/scene.ts`. The only full painting is `public/world-2d/village.webp` (1672×941). Each building landmark in `scene.ts` has an anchor on that painting: About me `(306, 198)`, Career `(1210, 231)`, Creation `(301, 474)`, Post Office `(1092, 454)`. Blog and the castle already navigate to `/blog` and `/play`.

## Goals / Non-Goals

**Goals:**

- One dialog, two presentations: a full-viewport screen for the four buildings, and the existing card for the field guide and world settings.
- Keep the entry components and the village route unchanged.

**Non-Goals:**

- A new route per building, a second painting, or a change to `entries.tsx` copy.
- Restyling the field guide, world settings, the blog, or `/play`.

## Decisions

### Keep one dialog and switch its presentation

When `sheet` is a chapter, add a class that makes the dialog `position: fixed; inset: 0; width: auto; height: auto; max-height: none; margin: 0; border: 0; background: transparent`. The dialog element fills the viewport, so the existing backdrop test (a hit outside the dialog box) no longer has a backdrop to hit. Guide and settings omit that class and keep `.atlas-dialog` at the card size, so a click outside the card still closes them.

The chapter presentation does not render the "Field guide" bar or the round close button. Guide and settings still do.

Alternative: a second full-screen element beside the dialog. Rejected because focus trap, Escape, scroll lock, and the return-focus path already live on this dialog. Two shells would have to duplicate them.

### Two layers inside the chapter dialog

The dialog is `overflow: hidden`. Inside it, for a chapter only:

1. An `img` of `/world-2d/village.webp`, absolutely filling the dialog, `object-fit: cover`, `pointer-events: none` so it cannot become a control. `object-position` is the landmark anchor divided by the painting size: About me `18% 21%`, Career `72% 25%`, Creation `18% 50%`, Post Office `65% 48%`. That places each building's anchor at the same percentage of the viewport, so the building stays in frame on both wide and tall windows. Store those four positions next to the chapter data in `scene.ts`, derived from the existing anchors, rather than hardcoding them in the component.

2. A content container, absolutely inset from the edges, `overflow: auto`, with the current card colors (`#18201a` fill, `#85754d` border, the existing entry type). Its top inset clears the Back control. Its width is capped as a reading column wider than the old 510px card and centered, so on a wide window the painting remains visible on both sides. On a narrow window the side margin shrinks but stays visible. The container holds the existing caption, `h2`, and `entries[chapter]`.

The painting does not scroll. Only the container does. `overscroll-behavior: contain` stays on the container.

Alternative: CSS `background-image` on the dialog. Rejected because a child image can take `alt` text that names the framed place, and `object-position` is easier to vary per chapter. Alternative: measure the viewport and translate the image so the anchor is dead center. Rejected because `object-position` at the anchor percentage already keeps that point on screen without a resize listener.

### Back sits on the painting

A button labeled Back is absolutely placed at the top left of the dialog, above the image and outside the container, with the same dark chip and gold border as `.sound-toggle`, plus the safe-area insets. It calls the same close path as today's close button. When a chapter opens, focus moves to Back instead of the close button. The opening-click guard (`pressedInDialog`) stays, so the tap that opened the building does not activate Back.

Escape keeps using the dialog's native close, which already clears `sheet` in `onClose` and restores focus to the control that opened it.

Alternative: put Back inside the container's sticky bar. Rejected because the request places it at the top left of the screen, on the painting, and a sticky bar would hide the margin there.

## Risks / Trade-offs

- [A full-viewport dialog still shows a sliver of page behind it on a browser that ignores `inset: 0`] → Set `width`, `height`, `max-width`, and `max-height` to `100%` as well, and check a phone-height window and a wide window.
- [`object-position` frames the building without centering it] → The anchor stays on screen. A later plate per building can replace the position map without changing the screen structure.
- [The Career entry is long and the container is shorter than the old card's max height on a short window] → The container scrolls; the painting and Back stay fixed. Check that the last project link can be reached.
- [Guide buttons call `open(chapter)` while the card is showing] → `sheet` changes and the class swaps to the full screen in place. Do not close and reopen the dialog.
- [The first tap that opens a building lands on Back] → Keep the existing capture guard that ignores a click the dialog did not receive a pointer down for.

## Migration Plan

Deploy the same Next.js app. No content or route move. Rollback is reverting the dialog presentation; buildings return to the card.

## Open Questions

The container's exact inset, max width, and corner treatment can be chosen while building, provided a margin of the painting stays visible and the container is the large reading surface rather than the old 510px card. That choice does not change the spec or the tasks.
