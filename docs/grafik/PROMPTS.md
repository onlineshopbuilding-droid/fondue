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
| support | waffen-support.jpg | golden fondue pot on a small burner stand; iron fire brazier on a wooden post; white glove waving; iron gauntlet fist; wooden toolbox with a hammer and a curled alphorn |
| passive | waffen-passive.jpg | chubby marmot guard with a little helmet and a small crossbow; big wooden crossbow bolt launcher; bell under a small red roof with a lightning sign; small wooden catapult with a cheese ball; straw beehive with two bees |
| gate | waffen-gate.jpg | short black mortar on a wooden cart; curled-up hedgehog; long alphorn on a stand pointing down right; tilting cauldron pouring cheese above a stone slab; log hanging on two chains |

## Gold-Version (Stufe 4-7), direkt nach dem Grundblatt im selben Chat

> Now make the fully upgraded royal version of your last image: the same 5 objects in exactly the same
> layout, positions, sizes and orientation, but each one luxuriously upgraded for the top level of the
> game: polished gold fittings and bands instead of iron, small red and blue gems, a tiny red pennant
> with a gold edelweiss on each plank base, richer colors, a few golden sparkles. Same painted cartoon
> style, bold dark brown outlines. Fully transparent background, no text, no frames, no shadows. Square image.

Gespeichert als `weapons-<slot>-royal.png`.

---

Alle Prompts auf Englisch, ein Bild pro Nachricht. Erzeugt in ChatGPT in der Nacht zum 13.12.2026.

## Gold-Waffen (weapons-<slot>-royal)

Chat "Create Sprite Sheet". Angehängt: das fertige Grundblatt `sheets/weapons-<slot>.png`.
`weapons-gate-royal` lag dort schon fertig (Prompt aus PROMPTS.md, Abschnitt Gold-Version).

Prompt (je Slot nur die Objektliste in der Klammer tauschen):

> Back to the game sprite sheets. Attached is the finished sprite sheet of my 5 <slot> weapons (<Objektliste>).
> Create one image: the fully upgraded royal version of this attached image, done exactly like the royal
> version of the gate weapons you made earlier in this chat: the same 5 objects in exactly the same layout,
> positions, sizes and orientation, but each one luxuriously upgraded for the top level of the game: polished
> gold fittings and bands instead of iron, small red and blue gems, a tiny red pennant with a gold edelweiss
> on each plank base, richer colors, a few golden sparkles. Same painted cartoon style, bold dark brown
> outlines. Wide empty space between the objects so nothing touches. Fully transparent background, no text,
> no frames, no shadows. Square image.

Objektlisten:
- damage: stone wheel on a launch ramp, rack of three giant fondue forks, stone stomper block under a beam with a crank, shrine holding a flaming comet stone, bellows with a dragon head nozzle
- slow: wooden catapult spoon with a big wheel of melted cheese, white frost horn blowing ice, Swiss cuckoo clock house, wooden barrel snow cannon on ski runners, big brass cowbell in a wooden frame
- support: golden fondue pot on a small burner stand, iron fire brazier on a wooden post, white glove waving, iron gauntlet fist, wooden toolbox with a hammer and a curled alphorn
- passive: chubby marmot guard with a little helmet and a small crossbow, big wooden crossbow bolt launcher, bell under a small red roof with a lightning sign, small wooden catapult with a cheese ball, straw beehive with two bees

## Lobby (Chat "Create Sprite Sheet", angehängt jeweils die Vorlage `docs/grafik/vorlagen/<blatt>.jpg`)

Gemeinsamer Schluss aller Lobby- und Requisiten-Prompts (unten als **[STIL]** abgekürzt):

> Draw them exactly in the painted cartoon style of the castles, coin and cheese in the upper row: bold dark
> brown outlines, rich painted shading, light from the upper left, warm saturated colors, slightly chunky
> proportions. Keep each object's design, parts, proportions and straight front view, only upgrade the look.
> Layout: <n> in the top row and <m> in the bottom row, each centered in its own cell, all at the same scale,
> with wide empty space between them so nothing touches. Do not draw the style row, the white cards or the
> name labels. Fully transparent background, no text, no labels, no frames, no ground or cast shadows. Square image.

Hinweis: ChatGPT setzt 7 bis 8 Objekte enger, als `slice.py` trennen kann. Die Objekte berühren sich aber
nicht; `asset-inbox/chatgpt/werkzeuge/respace.py` ordnet dieselben Pixel mit breiten Abständen neu an.

### lobby-door (4 + 3)

> New sprite sheet for the same game, same painted style as all your sheets in this chat. Create one image:
> redraw the 7 doors in the lower part of the attached picture (the old drawings, in this order: left to right,
> top row first). It is the door of the castle hall in 7 upgrade levels, from plain to magnificent: 1) simple
> plank door with a Z-shaped brace in a plain wooden frame; 2) arched wooden door in a wooden arch with two iron
> hinge bands and an iron ring; 3) the same arched door in a grey stone arch; 4) arched door in an arch trimmed
> with red and gold; 5) dark wooden arched door in a sandstone arch with a keystone, gold hinges and a gold
> ring; 6) dark iron door in a dark stone arch with glowing cyan runes; 7) golden royal double door with panels
> in a white and gold arch. **[STIL]**

### lobby-window (4 + 3)

> Next sprite sheet, same game and same painted style. Create one image: redraw the 7 windows in the lower part
> of the attached picture (the old drawings, in this order: left to right, top row first). It is the window of
> the castle hall in 7 upgrade levels, from plain to magnificent, each showing the same view of snowy mountains,
> blue sky and a green meadow through the glass: 1) small square wooden window with two open wooden shutters and
> a sill; 2) wooden window with an iron grille of bars; 3) tall arched window in a grey stone frame with a stone
> sill; 4) arched window in a sandstone frame with red curtains on a wooden rod, tied back with gold bands;
> 5) arched window with a golden frame and diamond lattice leadwork; 6) narrow pointed gothic window in a dark
> stone frame with glowing cyan runes; 7) large round-arched royal window with a golden frame, a blue top pane
> and a white and gold sill. **[STIL]** (ab hier mit "very wide empty space between them (a gap of at least a
> third of an object's width)")

### lobby-cauldron (4 + 3)

> Next sprite sheet, same game and same painted style. Create one image: redraw the 7 fondue cauldrons in the
> lower part of the attached picture (the old drawings, in this order: left to right, top row first). It is the
> cheese fondue cauldron of the castle hall in 7 upgrade levels, from plain to magnificent, each filled with
> melted yellow cheese and with a fire below: 1) small black iron pot over a campfire between two stones;
> 2) black iron cauldron with two ring handles hanging in an iron tripod over a log fire; 3) bigger black iron
> cauldron on a grey stone brick stove with an arched fire opening; 4) copper cauldron on a sandstone stove with
> a red trim line; 5) polished copper and gold cauldron standing on golden lion-paw legs over a fire; 6) dark
> iron cauldron with glowing cyan runes on a dark stone stove with a blue flame; 7) golden royal cauldron with a
> crown-shaped rim with small gems and a cheese emblem, on a white marble and gold stove. **[STIL]**

### lobby-maptable (4 + 3)

> Next sprite sheet, same game and same painted style. Create one image: redraw the 7 map tables in the lower
> part of the attached picture (the old drawings, in this order: left to right, top row first). It is the
> campaign map table of the castle hall in 7 upgrade levels, from plain to magnificent. Each is a table seen from
> the front and slightly from above, with a parchment map on top showing mountains, a dotted route, a tiny house
> and a small red flag on a pin: 1) rough wooden table with crossed X legs; 2) the same with iron brackets and
> iron corner fittings; 3) wooden top on two grey stone block legs, with a small candle; 4) dark wooden table
> with turned legs, a red cloth runner with gold fringe hanging at the front, a compass and a candle; 5) fine
> wooden table with gold trim, gold studs and gold ball feet; 6) dark stone table with glowing cyan runes along
> the edge and on the legs; 7) white marble and gold royal table with slim column legs. **[STIL]**

### lobby-cooptable (4 + 4, erstes Objekt ist der kaputte Tisch)

> Next sprite sheet, same game and same painted style. Create one image: redraw the 8 tables in the lower part of
> the attached picture (the old drawings, in this order: left to right, top row first). It is the dinner table
> for two players in the castle hall: first broken, then in 7 upgrade levels from plain to magnificent. Each of
> the 7 whole tables is seen from the front and slightly from above and is laid for two: a big wheel of yellow
> cheese with a cut wedge and a lit candle in the middle, and a plate and a mug on each side. 1) BROKEN: a
> wrecked wooden table tipped over on its side, its top standing upright with a crack, loose legs sticking out
> and one broken leg lying beside it, a little cobweb, all pieces overlapping as one compact heap; 2) rough
> wooden table with crossed X legs and wooden mugs; 3) the same with iron brackets and iron fittings; 4) wooden
> top on two grey stone block legs, with pewter mugs; 5) dark wooden table with turned legs and a red cloth
> runner with gold fringe hanging at the front; 6) fine wooden table with gold trim, gold ball feet and red wine
> goblets; 7) dark stone table with glowing cyan runes along the edge and on the legs, with glass goblets;
> 8) white marble and gold royal table with slim column legs and golden goblets. **[STIL]**

### lobby-endlesstable (4 + 4, erstes Objekt ist der kaputte Tisch)

> Next sprite sheet, same game and same painted style. Create one image: redraw the 8 round tables in the lower
> part of the attached picture (the old drawings, in this order: left to right, top row first). It is the round
> table of the endless mode in the castle hall: first broken, then in 7 upgrade levels from plain to magnificent.
> Each of the 7 whole tables is a round table seen from the front and slightly from above, with a big hourglass
> with golden sand standing on it and a small pile of gold coins beside the hourglass. 1) BROKEN: a wrecked round
> wooden table tipped over on its side, its cracked round top standing upright, the central leg sticking out
> sideways, a small broken hourglass frame lying beside it, a little cobweb, all pieces overlapping as one
> compact heap; 2) rough round wooden table on crossed A-frame legs; 3) the same with iron bands and iron
> brackets; 4) round wooden top on grey stone block legs; 5) dark wooden round table with turned legs and a red
> round cloth with a gold edge on top; 6) fine wooden round table with gold inlay ring, gold trim and gold ball
> feet; 7) dark stone round table with a glowing cyan rune circle on top and runes on the legs; 8) white marble
> and gold royal round table with slim column legs. **[STIL]**

### lobby-props-a (3 + 2)

> Next sprite sheet, same game and same painted style. Create one image: redraw the 5 objects in the lower part
> of the attached picture (the old drawings, in this order: left to right, top row first). They stand in the
> throne hall of the castle: 1) the old cheese king, standing, seen from the front: round friendly face with
> closed smiling eyes, rosy cheeks, big white beard and moustache, golden crown with red gems, long red robe with
> white fur collar and a gold belt, a small cheese badge on the chest, holding a tall staff with a golden block
> on top in his right hand; 2) the castle guard, standing, seen from the front: a brown and white dog in a steel
> kettle helmet with a red plume, a red tabard with gold edge and a yellow cheese emblem, grey sleeves and
> trousers, holding a tall two-pronged fondue fork like a spear; 3) empty wooden throne with a high rounded back,
> dark red leather seat and back, and a round cheese emblem on top; 4) empty golden royal throne of the same
> shape with purple velvet seat and back, red gems and a round cheese emblem on top; 5) a wide flat hanging name
> banner: a dark red rectangular cloth with thin gold lines, hanging from a wooden rod with gold knobs,
> completely empty with no writing. **[STIL]** (Layout: king, guard and wooden throne in the top row, golden
> throne and name banner in the bottom row)

### lobby-props-b (3 + 2)

> Next sprite sheet, same game and same painted style. Create one image: redraw the 5 objects in the lower part
> of the attached picture (the old drawings, in this order: left to right, top row first). They decorate the
> throne hall of the castle: 1) a round wooden wall plaque with a golden cog wheel (gear) in the middle and two
> small iron nails, the settings sign; 2) a training stand: an upright wooden post on a flat wooden foot, with a
> big brown leather glove (open hand, fingers up) on top, a round red and orange shield with an iron boss hanging
> on the post, and two spears crossed behind it; 3) a wooden trophy shield for the wall with a dark iron knight
> helmet with two round grey mouse ears and a small red plume mounted on it; 4) a hanging chandelier: a flat
> round wooden ring seen from the side, hanging on thin black chains from one point at the top, with five lit
> white candles and a golden ball below; 5) a stack of three round yellow cheese wheels, getting smaller towards
> the top, with a cheese wedge on top. **[STIL]** (Layout: plaque, training stand and trophy shield in the top
> row, chandelier and cheese stack in the bottom row)

### lobby-props-c (3 + 2)

> Next sprite sheet, same game and same painted style. Create one image: redraw the 5 objects in the lower part
> of the attached picture (the old drawings, in this order: left to right, top row first). They decorate the
> throne hall of the castle: 1) a tall narrow hanging wall banner: teal green cloth with two thin gold stripes
> and a swallowtail cut at the bottom, a yellow cheese wedge emblem in the middle, hanging from a short wooden
> rod; 2) two long golden fondue forks crossed like an X, tied in the middle with a round red wax seal, a wall
> trophy; 3) a low heap of gold coins with a few sparkles, every coin touching the heap, no loose coins; 4) an
> open wooden treasure chest with dark iron bands and a golden lock, filled with round yellow cheese wheels and a
> cheese wedge, with a few sparkles, nothing lying beside it; 5) a grey standing rune stone with a rounded top
> and softly glowing cyan runes. **[STIL]** (Layout: banner, crossed forks and coin heap in the top row, cheese
> chest and rune stone in the bottom row)

## Spiel-Requisiten (Chat "Create Sprite Sheet", angehängt jeweils `docs/grafik/vorlagen/<blatt>.jpg`)

### props-shots-a (3 + 2)

> Next sprite sheet, same game and same painted style. Create one image: redraw the 5 objects in the lower part
> of the attached picture (the old drawings, in this order: left to right, top row first). They are the
> projectiles my castle weapons shoot, each one a single object flying through the air: 1) a round flat stone
> mill wheel seen straight from the front, made of pale grey stone segments with a dark rim, four spokes in a
> cross and a dark iron hub in the middle; 2) a comet: a round purple stone with glowing yellow cracks at the
> lower left, with a flame tail of orange, red and yellow streaming up to the right and a few sparks touching
> the flame; 3) a round black iron bomb with a short fuse on top and a small yellow spark at the fuse; 4) a round
> white snowball with soft blue shading, fully opaque; 5) a brown pine cone with scales, pointing up. Draw every
> object big, filling most of its cell, even the ones that are small in the old drawings. **[STIL]** (Layout:
> wheel, comet and bomb in the top row, snowball and pine cone in the bottom row)

### props-shots-b (3 + 2)

> Next sprite sheet, same game and same painted style. Create one image: redraw the 5 objects in the lower part
> of the attached picture (the old drawings, in this order: left to right, top row first). They are more
> projectiles and objects of my castle weapons, each one a single object: 1) a small rough grey-brown rock, an
> angular throwing stone; 2) a round dark iron cannonball with a rust-red rim and a bright highlight; 3) a hornet
> flying to the left, seen from the side: yellow body with black stripes, two small pale wings, a little stinger;
> 4) a thick horizontal wooden log, a battering ram, with three dark iron bands with rivets and an iron cap on
> the right end; 5) a tall upright block of pale blue ice with rounded corners, a white crack and a few tiny
> bubbles, fully opaque. Draw every object big, filling most of its cell, even the ones that are tiny in the old
> drawings. **[STIL]** (Layout: rock, cannonball and hornet in the top row, log and ice block in the bottom row)

### props-ui-a (3 + 2)

> Next sprite sheet, same game and same painted style. Create one image: redraw the 5 objects in the lower part
> of the attached picture (the old drawings, in this order: left to right, top row first). They are interface
> pieces of my game: 1) an open white cartoon glove hand, palm to the viewer, three fingers and a thumb spread and
> pointing up, ready to grab, fully opaque white with soft grey-blue shading; 2) a small token: a yellow cheese
> wedge with a softly glowing teal arrow pointing down into it from above, the arrow touching the cheese; 3) a
> round pause button: dark blue-grey disc with a thin gold ring and a dark outer rim, with two upright
> cream-colored pause bars; 4) a round locked button: grey disc with a thin gold ring and a dark outer rim, with
> a golden padlock with a keyhole; 5) a small house icon: a little castle house with a red-brown gabled roof, a
> cream upper floor with a small dark window, and a grey stone ground floor with a dark door with a golden knob.
> Draw every object big, filling most of its cell, even the ones that are tiny in the old drawings. **[STIL]**
> (Layout: hand, token and pause button in the top row, locked button and house icon in the bottom row)

### props-ui-b (3 + 2)

> Next sprite sheet, same game and same painted style. Create one image: redraw the 5 objects in the lower part
> of the attached picture (the old drawings, in this order: left to right, top row first): 1) a closed white
> cartoon glove fist seen from the side, the same glove as the open hand of your last sheet, fully opaque white
> with soft grey-blue shading; 2) the old cheese king standing, seen from the front, with his MOUTH CLOSED: round
> face with open dark eyes, bushy white eyebrows, pink nose, rosy cheeks, big white beard and moustache, white
> hair puffs at the sides, golden crown with three points with balls and red and teal gems, round red belly with
> a white Swiss cross on it and a thin gold belt, red cape with white fur trim at the bottom, brown shoes; his
> left arm (on the right side of the picture) is raised and holds a tall grey staff with a golden cheese cube on
> top; 3) exactly the same king in exactly the same pose, size and colors, but with his MOUTH OPEN, talking;
> 4) two big dark iron chain links hanging vertically, one below the other, linked; 5) a big dark iron hook with
> a sharp barbed tip, curved like a J, hanging down from a small wooden bracket with an iron plate at the top.
> **[STIL]** (Layout: fist, king with closed mouth and king with open mouth in the top row, chain and hook in
> the bottom row)

### props-eagle (3 Zeilen, je ein Objekt)

> Last sprite sheet of this series, same game and same painted style. Create one image: redraw the 3 wide objects
> in the lower part of the attached picture (the old drawings, in this order: left to right): 1) a wide flat
> wooden sign board hanging on two short rope loops at the top, with a long empty cream-colored parchment plate
> with a thin gold frame in the middle and a red-brown pine cone with green needles at each end, completely empty
> with no writing; 2) the head of a giant eagle reaching into the picture from the right, seen from the side and
> looking to the left, with its BEAK WIDE OPEN showing a red mouth: yellow hooked beak, white face, dark brown
> cap of feathers over a fierce eye, a zigzag collar of white and golden feathers, and behind it a long thick
> neck of dark brown feathers with small golden feather marks that runs horizontally to the right and is cut off
> straight at its right end, with a jagged feather edge along the bottom; 3) exactly the same eagle head and neck
> in exactly the same pose, size and colors, but with its BEAK CLOSED. **[STIL]** (Layout: the three objects
> stacked in three rows, one per row: sign board at the top, eagle with open beak in the middle, eagle with
> closed beak at the bottom)


## Zusatz: nahtlose Lobby-Kacheln (kein Bild angehängt, selber Chat)

Keine Sprite-Blätter: deckende, nahtlos kachelbare Texturen (RGB, 1254×1254). Geprüft mit `werkzeuge/tile.py` (Kantensprung und 2×2-Vorschau).

### lobby-tile-wall

> New kind of image for the same game, same painted style as the sheets above: a seamless tileable texture, not a sprite sheet. Subject: the inner stone wall of an alpine castle hall. Staggered rows of large, roughly squared warm grey-beige stone blocks with dark brown mortar joints, each block slightly lighter or darker, a few small chips and soft painted highlights on the upper edges, warm candle-light tone. Flat, evenly lit, straight-on view, no perspective, no vignette, no light gradient across the image, no objects, no torches, no windows, no text, no frame. The texture must tile seamlessly: the left edge continues exactly into the right edge and the top edge into the bottom edge, with block rows and joints lining up. Fully opaque, fills the whole square image edge to edge.

### lobby-tile-floor

> Very good. Second seamless tileable texture, same painted style and same rules: the plank floor of the same castle hall, seen straight from above. Wide horizontal oak planks in warm honey-brown, running left to right, with staggered butt joints, thin dark gaps between the planks, soft painted wood grain, a few knots and small iron nail heads at the plank ends, slightly worn. Flat, evenly lit, no perspective, no vignette, no light gradient, no objects, no rugs, no text, no frame. The texture must tile seamlessly: left edge continues exactly into the right edge and top edge into the bottom edge, plank rows and gaps lining up. Fully opaque, fills the whole square image edge to edge.

### lobby-tile-ceiling

> Very good. Third and last seamless tileable texture, same painted style and same rules: the beamed wooden ceiling of the same castle hall, seen straight on. Dark walnut-brown ceiling boards running left to right, crossed by two heavy, slightly lighter vertical oak beams with soft painted edge highlights and a few iron rivets, warm candle-light tone, darker and calmer than the floor. Flat, evenly lit, no perspective, no vignette, no light gradient, no lamps, no chains, no objects, no text, no frame. The texture must tile seamlessly: left edge continues exactly into the right edge and top edge into the bottom edge, boards and beams lining up; no beam may be cut by the left or right edge. Fully opaque, fills the whole square image edge to edge.
