# Grafik-Auftrag für Claude (ChatGPT-Blätter für Lobby & Keep Shop)

Dieser Auftrag ist fertig zum 1:1-Kopieren in Claude. Alle technischen Einbindungen (`scripts/chatgpt/manifest.py`, `scripts/chatgpt/build.py`, `scripts/chatgpt/tiles.py`, `src/art/props/icons.ts`, `src/ui/html.ts`) sind auf dem Branch **`ui-lobby-shop`** bereits vollständig vorbereitet.

---

## Was erzeugt werden soll (Reihenfolge nach Priorität)

### 1. Pflicht: `asset-inbox\chatgpt\sheets\props-cauldron.png` (Großer Kessel für Keep Shop & Schlachtfeld)
- **Zweck:** Ersetzt den letzten auffälligen Stilbruch (`prop:potMound`, `prop:potRearBack`, `prop:potRearFront`, `prop:cauldronBack`, `prop:cauldronFront`).
- **Layout:** 3 getrennte Objekte auf transparentem Hintergrund (2 oben: `potBack` links, `potFront` rechts; 1 unten mittig: `potMound`), sehr weite Abstände (mind. 1/3 Objektbreite), keine Rahmen, keine Labels, keine Schlagschatten.
- **Optionales Vorlagen-Blatt:**
  ```powershell
  npx vite-node scripts/chatgpt/sheet.ts docs/grafik/vorlagen/props-cauldron.html prop:potMound prop:potRearBack prop:potRearFront prop:cauldronBack prop:cauldronFront
  ```
- **ChatGPT-Prompt:**
  > Next sprite sheet for the same game, same painted style as all your sheets in this chat. Create one image: redraw the Great Fondue Cauldron of the battlefield and shop as 3 separate modular pieces stacked cleanly with wide empty space between them (in this reading order: 2 objects in the top row, 1 wide object centered in the bottom row).
  >
  > 1) TOP LEFT — `potBack`: the BACK half of a wide, heavy hammered black iron fondue cauldron seen slightly from above, showing ONLY the curved back rim, the warm lit inner back wall, and the bright bubbling melted yellow-gold cheese surface inside with a few glossy cheese bubbles (no front iron belly, no legs, no stones — the bottom edge cuts cleanly across the middle of the cheese so a character can be layered in front of it).
  > 2) TOP RIGHT — `potFront`: the FRONT half of the EXACT SAME hammered black iron fondue cauldron at the EXACT SAME width and perspective, showing ONLY the curved front rim lip, the rounded hammered dark iron belly with metallic highlights and soot at the bottom, two thick drips of melted yellow cheese running down over the front rim, and a low ring of glowing orange embers and small grey hearth stones tucked tightly under the bottom belly (completely transparent above the front rim so the back piece shows through when layered behind it).
  > 3) BOTTOM CENTER — `potMound`: a low rounded earthy hillside mound with a few tiny stones and small green grass tufts on the sides, topped with a flat circular grey stone plinth platform where the cauldron sits (no cauldron on top, empty flat stone platform).
  >
  > Draw them exactly in the painted cartoon style of the castles, coin and cheese in this game: bold dark brown outlines, rich painted shading, light from the upper left, warm saturated colors, slightly chunky proportions. Very wide empty space between the 3 objects (at least a third of an object's width) so nothing touches. Do not draw any reference row, white cards or labels. Fully transparent background, no text, no frames, no cast shadows on the background. Square image.

---

### 2. Empfohlen: `asset-inbox\chatgpt\sheets\props-ui-icons.png` (Feinschliff für Menü- & Wallet-Icons)
- **Zweck:** Liefert dedizierte gemalte Icons für `prop:iconCrest` (Räuberwappen) und `prop:iconBook` (Storybuch auf der Kampagnenkarte) sowie drei Zusatz-Badges (`iconCheck`, `iconReady`, `iconRotate`). *(Hinweis: Käse, Gold, Schloss und Burg sind bereits fertig in `public/assets/chatgpt/` und schon eingebaut!)*
- **Layout:** 5 Objekte (3 oben, 2 unten), quadratisches Bild, transparenter Hintergrund, weite Abstände.
- **ChatGPT-Prompt:**
  > Next sprite sheet for the same game, same painted style as all your sheets in this chat. Create one image: 5 small, bold, super readable game UI icons (3 in the top row, 2 in the bottom row), designed to stay crisp even when scaled down to 24 px in a mobile game menu:
  >
  > 1) TOP LEFT — `iconCrest`: a bold heraldic wooden and iron shield emblem with a dark steel mouse-eared knight helmet and a tiny red plume on it, representing Raider Crests currency (chunky silhouette, high contrast).
  > 2) TOP MIDDLE — `iconBook`: a chunky medieval storybook bound in rich warm brown leather with brass corner clasps, cream parchment page edges and a small golden cheese wedge embossed on the cover, slightly angled.
  > 3) TOP RIGHT — `iconCheck`: a round teal-green enamel medallion with a thick polished gold rim and a bold cream-colored checkmark inside.
  > 4) BOTTOM LEFT — `iconReady`: a bright golden four-pointed sparkle badge with warm cream center glow and bold dark brown outline, for "upgrade ready" notifications.
  > 5) BOTTOM RIGHT — `iconRotate`: a chunky stylized wooden-and-brass mobile phone frame tilted slightly sideways with two curved golden rotation arrows around it, friendly alpine cartoon look.
  >
  > Draw them exactly in the painted cartoon style of the castles, coin and cheese in this game: bold dark brown outlines, rich painted shading, light from the upper left, warm saturated colors, slightly chunky proportions. Draw every icon big, filling most of its cell, centered in its own cell with very wide empty space between them so nothing touches. Fully transparent background, no text, no labels, no frames, no shadows. Square image.

---

### 3. Optional (Bonus für noch authentischere Hallen-Stufen 1 & 7)
Die Pipeline `scripts/chatgpt/tiles.py` erkennt diese beiden nahtlosen Kacheln automatisch, sobald sie in `asset-inbox\chatgpt\sheets\` liegen:
- `asset-inbox\chatgpt\sheets\lobby-tile-marble.png` (Marmorwand für Stufe 7 – *Alpine Citadel*)
- `asset-inbox\chatgpt\sheets\lobby-tile-logs.png` (Rundholzwand für Stufe 1 – *Oak Gate*)

*(Die beiden fertigen Prompts stehen in `docs/ui-lobby-shop/PLAN.md`, Abschnitt 3.3.)*

---

## Einbau nach dem Erzeugen (1 Befehl)

Sobald die PNGs in `asset-inbox\chatgpt\sheets\` liegen (und ggf. mit `asset-inbox\chatgpt\werkzeuge\respace.py` auf breite Abstände gebracht wurden):

```powershell
python scripts/chatgpt/build.py asset-inbox/chatgpt
npm.cmd test
npm.cmd run build
```

`build.py` schneidet die neuen Blätter automatisch, erzeugt die `.webp`-Dateien unter `public/assets/chatgpt/`, aktualisiert `src/config/chatgptArt.ts` und bindet alles ohne weitere Code-Änderungen im Spiel ein.
