# ChatGPT-Prompts für die gemalten Grafiken

Diese Datei hält fest, mit welchen Prompts die Bilder in `public/assets/chatgpt/` entstanden sind,
damit man sie später gleich aussehend nachbauen oder ändern kann.

## Ablauf

1. Vorlagen-Blatt bauen: `npx vite-node scripts/chatgpt/sheet.ts <out.html> <muster>...`
   (oben ein Stilstreifen aus den schon gemalten Bildern, unten die alten SVGs, die neu gemalt werden).
   Fertige Blätter liegen in `docs/grafik/vorlagen/`.
2. Blatt als Bild in ChatGPT hochladen, Prompt unten schicken (ein Bild pro Nachricht, Englisch).
3. Ergebnis als PNG speichern (`fondue-<serie>.png`), Original nach
   `Documents\Fondue\asset-inbox\chatgpt\original\` (nicht im Repo).
4. Blatt zerschneiden und auf die Asset-Größe bringen (siehe `scripts/chatgpt/`), als WebP nach
   `public/assets/chatgpt/`, Eintrag in `ASSET_OVERRIDES` (`src/config/assets.ts`).

## Stil-Bausteine (in jedem Prompt gleich)

> Draw them exactly in the painted cartoon style of the castles, coin and cheese in the upper row:
> bold dark brown outlines, rich painted shading, light from the upper left, warm saturated colors,
> slightly chunky proportions. Keep each object's design, parts and orientation, only upgrade the look.

> Layout: 3 objects in the top row and 2 in the bottom row, each centered in its own cell, all at the
> same scale, with wide empty space between them so nothing touches. Fully transparent background,
> no text, no labels, no frames, no ground or cast shadows. Square image.

## Waffen (Blätter je Slot, 5 Waffen pro Bild)

| Blatt | Vorlage | Objekte im Prompt (links nach rechts) |
|---|---|---|
| damage | waffen-damage.jpg | stone wheel on a wooden launch ramp; rack of three giant fondue forks; stone stomper block under a wooden beam with a crank; small shrine holding a flaming comet stone; wooden bellows with a dragon head nozzle |
| slow | waffen-slow.jpg | wooden catapult spoon with a big wheel of melted cheese; white frost horn blowing ice; Swiss cuckoo clock house; wooden barrel snow cannon on ski runners; big brass cowbell in a wooden frame |

Satz davor: "Create one image: a game sprite sheet for my mobile game. Redraw the 5 objects in the
lower row of the attached picture (…). … They are siege devices mounted on a castle wall, each
standing on a small wooden plank base."
