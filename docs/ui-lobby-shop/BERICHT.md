# Abschlussbericht: UI-Überarbeitung Lobby & Keep Shop

Branch: **`ui-lobby-shop`** (von `main`, Stand v0.5)
Plan: [`docs/ui-lobby-shop/PLAN.md`](./PLAN.md)
Grafik-Auftrag für Claude: [`docs/ui-lobby-shop/CLAUDE-GRAFIK-AUFTRAG.md`](./CLAUDE-GRAFIK-AUFTRAG.md)

---

## 1. Ergebnis auf einen Blick

Lobby und Keep Shop wurden auf **iPhone 16 (quer & hochkant)**, **OnePlus 8T (quer)** und **Laptop** grundlegend überarbeitet — ohne jede Änderung an Spiellogik, Balancing, Preisen oder Speicherformat (`fondue.v5.*`):

1. **Gemalte 7-Stufen-Hallenkacheln statt alter SVG-Wände (E-086 abgelöst):** Die drei fertigen ChatGPT-Kacheln aus `asset-inbox/chatgpt/sheets/` (`lobby-tile-wall.png`, `lobby-tile-floor.png`, `lobby-tile-ceiling.png`) wurden über die neue Pipeline `scripts/chatgpt/tiles.py` (+ `build.py`) in **21 gemalte WebP-Texturen** (`public/assets/chatgpt/lobby/wall1..7.webp`, `floor1..7.webp`, `ceiling1..7.webp`) veredelt und über `src/config/chatgptArt.ts` eingebunden. Alle 7 Burg-Stufen bleiben klar unterscheidbar (Holzbohlen → Eisenbänder → Naturstein → Sandstein + roter Königsteppich → Honig-Sandstein + Vertäfelung + Goldfries → Runenstein + leuchtende Cyan-Runen → Creme-Marmor + Goldpilaster + Schachbrettboden).
2. **Gemalte UI- & Wallet-Icons statt System-Emojis:** Über die zentralen Helper `currencyIconHtml()` und `uiIconHtml()` in `src/ui/html.ts` ersetzen jetzt gemalte ChatGPT-WebPs (`cheese.webp`, `coin.webp`, `trophyShield.webp`, `iconLocked.webp`, `iconCastle.webp`) sowie Fondue-Icons (`iconCrest`, `iconBook`) die bisherigen System-Emojis in Wallet, Preisen, Lobby-HUD, Lobby-Stationen, Keep Shop, Pre-Level-Loadout, Siegbildschirm und Kampagnen-Kopf.
3. **Keep Shop komplett neu strukturiert (Quer- und Hochkantformat):**
   - **Hochkant-Bug behoben:** Alle 9 Spot-Buttons liegen jetzt gemeinsam mit `#shopPic` in `.sh-stage` (`aspect-ratio: 480/590`) — kein Verrutschen der Spots mehr auf schmalen oder hochkanten Screens. Im Hochkantformat (`<= 640px`) bricht die Kopfzeile sauber auf 2 Zeilen um (Wallet vollständig sichtbar), und Burg + Karten stapeln vertikal statt sich auf 156 px zu zerquetschen.
   - **Null Spot-Überlappungen am Handy quer:** Durch rein visuelle Shop-Offsets (`SHOP_SLOT_NUDGE`, `GATE_SPOT`, `SIDE_SPOTS` — `src/config/slots.ts` bleibt unberührt) haben alle 9 Spots (≥ 48 × 48 px) sauber Luft zueinander (`overlaps: []`).
   - **Ruhigere, klarere Burg-Bühne:** Gemalter Alpen-Hintergrund (`meadow-far/mid/near.webp`), runde Holz-/Pergament-Medaillons hinter Adlerhaken, Kessel und Hand; dauerhaftes Pulsieren aller 8 inaktiven Spots entfernt — nur bereite/neue Spots atmen noch.
   - **Kompakte 2-Zonen-Waffenkarten am Handy quer:** Statt eines 430 px breiten Buy-Balkens (vorher nur ~1,4 Karten sichtbar) zeigen iPhone 16 quer und OnePlus 8T quer jetzt **2+ volle Waffen-Karten** nebeneinander mit gerahmter Waffen-Vorschau, Rauten-Markierung für Stufe 7, abgesetzter Next-Tier-Zeile und griffigen ≥ 44 px Buttons rechts.
   - **Strukturierte Detail-Karten & klickbares Burg-Ziel:** Burg, Hand, Großer Kessel und Adlerhaken sitzen in aufgeräumten Detail-Karten (`.sh-detail-card`) mit gerahmter Vorher/Nachher-Vorschau; Tippen auf das `#castleGoal`-Banner springt direkt zur Burg.
4. **Lobby-UI & Hallen-Feinschliff:** Geschnitzte Holz-HUD-Leiste (mit Käse, Gold, optionalen Räuberwappen und goldenem `Level X/100`-Chip), lesbare Versions-Plakette auch auf hellem Stufe-7-Marmor, Holz-Stationsschilder mit Nieten und goldenem „!“ am Shop (sobald etwas kaufbar ist), gemaltes `iconLocked`-Sprite auf gesperrten Tischen, behobene Stufe-4-Dekor-Überlappung, Holzleiste hinter den Waffen-Haken, Desktop-Hover & Tap-Ring, sowie aufgewerteter `#rotate`-Bildschirm im Fondue-Stil.

---

## 2. Vorher / Nachher (Vergleich & Messwerte)

Alle Screenshots liegen direkt zum Vergleich nebeneinander in:
- **Vorher:** [`docs/ui-lobby-shop/vorher/`](./vorher/)
- **Nachher:** [`docs/ui-lobby-shop/nachher/`](./nachher/)

| Prüfpunkt | Vorher | Nachher |
|---|---|---|
| **iPhone 16 quer – Keep Shop Spot-Überlappungen** | `slot3 ↔ slot4` überlappt (3 px), `slot0 ↔ castle` Kante an Kante | **0 Überlappungen** (`overlaps: []`), alle Spots ≥ 48 × 48 px |
| **iPhone 16 quer – sichtbare Waffen-Karten** | ~1,4 Karten (430 px gestreckter Buy-Balken) | **2+ volle Karten** (kompaktes 2-Zonen-Layout, Buttons ≥ 44 px) |
| **iPhone 16 hochkant – Keep Shop Wallet** | Rechts abgeschnitten (`Gold` & `Crests` weg, x = 256..544) | **100 % sichtbar** in eigener 2. Kopfzeile (`walletInside: true`) |
| **iPhone 16 hochkant – Keep Shop Panel-Breite** | 156 px gequetschte Spalte (`scrollH: 2105`), Spots verrutscht in Himmel | **355 px volle Breite** (`scrollH: 928`), alle Spots exakt auf der Burg |
| **Alle Buttons & Touch-Ziele (`#shop`, Lobby)** | Teils eng / überlappend | **0 zu kleine Buttons** (`smallButtons: []`), alle ≥ 44 × 44 px |
| **Lobby-Hallen-Hülle (Stufen 1–7)** | Flache SVG-Wände/Böden/Decken neben gemalten Möbeln | **21 gemalte WebP-Texturen** aus den 3 ChatGPT-Kacheln |
| **Emojis in Wallet, Lobby-HUD, Shop & Menüs** | System-Emojis (`🧀`, `🪙`, blaues `🛡️`, `🔒`, `🏰`, `📖`) | **Gemalte Fondue-Icons** (`cheese`, `coin`, `trophyShield`, `iconLocked`, `iconCastle`, `iconBook`) |

### Direkt-Links zu wichtigen Vergleichen
- **Lobby Stufe 3 (Handy quer):** [`vorher/lobby-handy-quer-tier3.png`](./vorher/lobby-handy-quer-tier3.png) → [`nachher/lobby-handy-quer-tier3.png`](./nachher/lobby-handy-quer-tier3.png)
- **Lobby Stufe 4 (OnePlus quer):** [`vorher/lobby-oneplus-quer-tier4.png`](./vorher/lobby-oneplus-quer-tier4.png) → [`nachher/lobby-oneplus-quer-tier4.png`](./nachher/lobby-oneplus-quer-tier4.png)
- **Lobby Stufe 7 (Handy quer):** [`vorher/lobby-handy-quer-tier7.png`](./vorher/lobby-handy-quer-tier7.png) → [`nachher/lobby-handy-quer-tier7.png`](./nachher/lobby-handy-quer-tier7.png)
- **Keep Shop Waffen (Handy quer):** [`vorher/shop-handy-quer-slot.png`](./vorher/shop-handy-quer-slot.png) → [`nachher/shop-handy-quer-slot.png`](./nachher/shop-handy-quer-slot.png)
- **Keep Shop Burg-Details (Handy quer):** [`vorher/shop-handy-quer-castle.png`](./vorher/shop-handy-quer-castle.png) → [`nachher/shop-handy-quer-castle.png`](./nachher/shop-handy-quer-castle.png)
- **Keep Shop Hochkant:** [`vorher/shop-handy-hochkant-slot.png`](./vorher/shop-handy-hochkant-slot.png) → [`nachher/shop-handy-hochkant-slot.png`](./nachher/shop-handy-hochkant-slot.png)
- **Rotate-Hinweis Hochkant:** [`vorher/lobby-handy-hochkant-rotate-overlay.png`](./vorher/lobby-handy-hochkant-rotate-overlay.png) → [`nachher/lobby-handy-hochkant-rotate-overlay.png`](./nachher/lobby-handy-hochkant-rotate-overlay.png)

---

## 3. Geänderte Dateien

- **Grafik-Pipeline & Assets:**
  - `scripts/chatgpt/tiles.py` *(neu)*, `scripts/chatgpt/build.py`, `scripts/chatgpt/manifest.py`
  - `public/assets/chatgpt/lobby/wall1..7.webp`, `floor1..7.webp`, `ceiling1..7.webp` *(21 neue WebPs)*
  - `src/config/chatgptArt.ts` *(generiert durch `build.py`)*
  - `src/art/props/icons.ts`, `src/art/props/index.ts` *(Fallback-Props `iconCrest`, `iconBook`)*
  - `docs/GRAFIK-AUSTAUSCHEN.md` *(generiert durch `node scripts/list-assets.ts`)*
- **Lobby & Keep Shop UI:**
  - `src/ui/html.ts`, `src/ui/style.css`, `src/ui/app.ts`
  - `src/ui/lobby/lobby.css`, `src/ui/lobby/lobby.ts`, `src/render/lobby/lobbyScene.ts`, `src/config/lobby.ts`
  - `src/ui/screens/keep.ts`, `src/ui/screens/keep.css`, `src/ui/screens/main.ts`, `src/ui/screens/prelevel.ts`, `src/ui/screens/won.ts`, `src/ui/screens/campaign.ts`
- **Dokumentation:**
  - `docs/ENTSCHEIDUNGEN.md` (Eintrag **E-090**), `docs/ui-lobby-shop/PLAN.md`, `docs/ui-lobby-shop/CLAUDE-GRAFIK-AUFTRAG.md`, `docs/ui-lobby-shop/BERICHT.md`

---

## 4. Prüfungen (alle grün)

- **Typ-Check & Production Build:** `npm run build` (`tsc --noEmit && vite build`) — grün.
- **Unit-Tests:** `npm test` — **43 Dateien, 641 Tests bestanden** (inkl. `assets.test.ts`, `lobby.test.ts`, `progress.test.ts`, `profile*.test.ts`).
- **Playwright E2E-Tests (Laptop, iPhone 16, OnePlus 8T):** alle relevanten Suiten grün — `art`, `assetSwap`, `campaign`, `castle-tiers`, `castleUpgrade`, `keep`, `lobby`, `mobile`, `options`, `painted-art`, `shop`, `smoke`, `storage` (`fondue.v5.*` & Schutz älterer Spielstände), `storybook`, `tutorial`, `won` (0 Fehler).

---

## 5. Was noch offen ist (für Claude / ChatGPT-Blätter)

Alle technischen Haken in `scripts/chatgpt/manifest.py`, `build.py` und `tiles.py` sind bereits fertig vorbereitet. Es fehlen nur noch die PNG-Blätter in `asset-inbox\chatgpt\sheets\` (der komplette Copy-Paste-Auftrag für Claude liegt in [`docs/ui-lobby-shop/CLAUDE-GRAFIK-AUFTRAG.md`](./CLAUDE-GRAFIK-AUFTRAG.md)):

1. **Pflicht – Großer Kessel (`props-cauldron.png`):** Schließt den letzten verbliebenen Stilbruch im Keep Shop und auf dem Schlachtfeld (`potMound`, `potRearBack/Front`, `cauldronBack/Front`).
2. **Empfohlen – Zusatz-UI-Icons (`props-ui-icons.png`):** Liefert ein eigenes feines `iconCrest` (aktuell übernimmt bereits das gemalte `trophyShield.webp` sehr passend) sowie ein gemaltes `iconBook` für das Storybuch.
3. **Optional – Spezialkacheln (`lobby-tile-marble.png`, `lobby-tile-logs.png`):** Werden von `tiles.py` automatisch erkannt, falls Stufe 7 (Marmor) und Stufe 1 (Rundholz) zusätzlich eigene Grundkacheln bekommen sollen.

Danach reicht ein einziger Lauf von `python scripts/chatgpt/build.py asset-inbox/chatgpt`, und die neuen WebPs sind ohne weitere Code-Änderung im Spiel.
