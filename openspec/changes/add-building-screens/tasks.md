# Tasks

## 1. Painting frames

- [x] 1.1 In `src/features/world-2d/scene.ts`, export a frame position for About me, Career, Creation, and Post Office, each the building landmark's anchor divided by the painting size (1672×941). Verify the four values are About me `18% 21%`, Career `72% 25%`, Creation `18% 50%`, and Post Office `65% 48%`.

## 2. Building screen

- [x] 2.1 In `src/features/world-2d/atlas.tsx`, when the open sheet is a chapter, fill the same dialog with three parts: an image of `/world-2d/village.webp` positioned with that chapter's frame, a Back button at the top left that closes the sheet, and a container holding the existing caption, title, and entry. Focus Back when the screen opens. Leave `src/features/world-2d/entries.tsx` unchanged. When the sheet is the field guide or world settings, keep the card, the "Field guide" bar, and the close button. Verify on `/` that each building shows its own title, caption, and existing entry, the address stays `/`, and the field guide still shows the card bar.

- [x] 2.2 In `src/features/world-2d/atlas.css`, make the chapter dialog fill the viewport with the painting fixed behind a scrolling container. Keep a visible margin of the painting around the container, and keep the container wider than the old 510px card. Style Back like `.sound-toggle`, outside the container, with the safe-area insets. Leave the card rules in place for the field guide and world settings. Verify on `/` that Career scrolls inside the container while the painting stays still, a click on the painting does not close the screen, Back and Escape each return to the village, and a click outside the field guide card still closes it.

## 3. Integration

- [x] 3.1 Walk the `building-screens` scenarios on `/`: all four buildings fill the viewport and frame their own place, blog still opens `/blog`, and the 3D playground still opens `/play`. Verify `npm run lint` exits 0.
