# UI-Verbesserungsplan: Lobby & Keep Shop

Branch: **`ui-lobby-shop`** (von `main`, Stand v0.5)
Vorher-Screenshots: [`docs/ui-lobby-shop/vorher/`](./vorher/)

---

## 1. Bestandsaufnahme & größte Schwächen (Vorher-Analyse)

Die Vorher-Screenshots wurden auf **iPhone 16 quer (852 × 393)**, **OnePlus 8T quer (915 × 412)**, **iPhone 16 hochkant (393 × 852, mit und ohne `#rotate`-Sperre)** sowie **Laptop (1280 × 720)** aufgenommen und vermessen (`docs/ui-lobby-shop/vorher/`).

### 1.1 Lobby (`LobbyScene`, `lobby.css`, `main.ts`)

| Bereich | Beobachtete Schwäche (mit Beleg) |
|---|---|
| **Stilbruch Hallen-Hülle (E-086)** | Die 59 gemalten ChatGPT-Objekte (Türen, Fenster, Tische, König, Wachen, Kessel, Deko) stehen vor den alten flachen SVG-Wänden, -Böden und -Decken (`lobby-handy-quer-tier1.png`, `tier3.png`, `tier4.png`, `tier7.png`). Besonders stark fällt das auf Stufe 1 (einfache Balken mit Punkten), Stufe 3 (flache graue Vektor-Steine) und Stufe 4 (rote SVG-Wandbanner hinter der Tür und hinter grünen gemalten Bannern) auf. Die drei nahtlosen ChatGPT-Kacheln in `asset-inbox/chatgpt/sheets/` liegen bisher ungenutzt. |
| **Menü-/HUD-Emojis** | Der Chip oben links (`main.ts`) nutzt System-Emojis (`🧀`, `🪙`) statt der bereits vorhandenen gemalten Icons (`cheese.webp`, `coin.webp`). In `LobbyScene` nutzen gesperrte Tische (`Co-op 🔒`, `Endless 🔒`) das System-Emoji `🔒` statt des gemalten `iconLocked.webp`. |
| **Lobby-HUD & Lesbarkeit** | `.lobby-chip` ist eine flache, halbtransparente schwarze Pille ohne Holz-/Goldrahmen-Bezug zum übrigen Spiel. Die Versionszeile (`v0.5 · build …`) schwebt kontrastarm über den Deckenbalken und ist auf Stufe 7 (weiße Marmor-Decke, `lobby-handy-quer-tier7.png`) kaum lesbar. Im Hochkant-Format bricht der Chip unschön auf zwei Zeilen um (`Level` / `19/100`). |
| **Stations-Schilder & Hierarchie** | Alle Stationen (`Endless`, `Co-op`, `Campaign`, `Shop`, `Options`) tragen identische graue halbtransparente Rechtecke (`0x2b2118`, Alpha 0.6). Es fehlt eine klare visuelle Abstufung zwischen Hauptaktionen (`Campaign`, `Shop`) und Nebenstationen sowie ein „Bereit!“-Hinweis am Shop, wenn ein Burg-Ausbau oder Upgrade kaufbar ist. |
| **Überlappungen & Detail-Mängel** | Auf Stufe 4 (`lobby-oneplus-quer-tier4.png`) überlappt das mittlere grüne Banner die roten Fenstervorhänge, das Trophäenschild (`footB`) klebt hinter dem Shop-Ständer, und das alte rote SVG-Wandbanner sitzt hinter der Tür. Die 25 winzigen Waffen-Haken (`WEAPON_PEGS`, y = 104) kollidieren auf Stufe 4 und 7 direkt mit Wimpelkette und Kronleuchtern (`lobby-handy-quer-tier7.png`). Im `NAME_BANNER` klebt `Castle tier X` sehr eng auf der unteren Goldlinie. |
| **Hochkant-Darstellung** | `#rotate` (`Turn your phone sideways to play`) ist ein karger CSS-Kasten ohne Fondue-Stil. Blendet man ihn aus (`lobby-handy-hochkant.png`), schrumpft die Halle auf ein winziges Querband mit 60 % leerem Rand oben/unten. |

### 1.2 Keep Shop (`keep.ts`, `keep.css`, `style.css`)

| Bereich | Beobachtete Schwäche (mit Beleg) |
|---|---|
| **Stilbruch Großer Kessel** | Im Keep Shop (`shop-handy-quer-cauldron.png`) und auf dem Schlachtfeld (`src/render/stations.ts`) sind `cauldronBack/Front`, `potRearBack/Front` und `potMound` noch flache alte SVG-Zeichnungen — der auffälligste Stilbruch direkt neben der gemalten Burg, den gemalten Waffen, dem gemalten Adlerhaken und der gemalten Hand. |
| **Wallet- & Spot-Emojis** | Das Wallet oben rechts (`shop-handy-quer-slot.png`) zeigt System-Emojis (`🧀`, `🪙` und ein grellblaues Windows-Schild `🛡️`, das farblich völlig herausfällt). Gesperrte Burg-Spots zeigen ein Emoji-Schloss `🔒` im weißen Kreis statt `iconLocked.webp`. |
| **Kollidierende Spots & Unruhe auf der Burg** | Auf Handy quer (852 × 393, Vermessung `shop-iphone-quer-slot0`) überlappen `spot-slot3` (`Support`, x = 53..103) und `spot-slot4` (`Passive`, x = 100..150) um **3 px**; `spot-slot0` (`Damage`, x = 56..106) und `spot-castle` (`Castle 3`, x = 106..156) stoßen direkt ohne Abstand aneinander. Alle 8 nicht-ausgewählten Spots tragen weiße gestrichelte Kreise mit gleichzeitig pulsierendem gelbem Glow — das überdeckt das Burg-Artwork und nimmt der Auswahl Fokus. Rechts schweben `Eagle Perch`, `Great Cauldron` und `Hand` lose vor einem nackten blauen CSS-Gradienten. |
| **Hochkant-Layout kaputt (kritischer Bug)** | In `shop-handy-hochkant-slot.png` (393 × 852): (1) Das Wallet wird rechts abgeschnitten (`Gold` und `Crests` verschwinden komplett). (2) `.sh-keep` wird auf 157 × 636 px gequetscht; da das SVG mit `preserveAspectRatio="xMidYMax meet"` unten klebt, die Spot-Buttons aber prozentual auf die gesamten 636 px Höhe positioniert sind, **fliegen alle 9 Spot-Buttons komplett von ihren Grafiken weg** in den leeren Himmel! (3) `#shopSide` ist nur 156 px breit, Text bricht wortweise um, Buttons werden abgeschnitten. |
| **Platzverschwendung in Waffen-Karten (Handy quer)** | In `shop-handy-quer-slot.png` (iPhone quer, 547 px breites Panel) bläst `keep.css` den Upgrade-Button (`Tier 4 2,400`) auf die volle Breite (~430 px) auf. Dadurch passen vertikal nur **1,4 Waffen-Karten** ins Sichtfeld, obwohl horizontal reichlich Platz wäre. |
| **Leere Detail-Seiten (Castle, Hand, Stations)** | `shop-handy-quer-castle.png` und `shop-handy-quer-cauldron.png` zeigen nackten Text und lose Elemente direkt auf dem Pergament ohne Karten-Rahmen, klare Wert-Gegenüberstellung oder visuelle Verankerung. |
| **Burg-Ziel-Banner (`#castleGoal`)** | Wirkt wie eine einfache Hinweis-Box ohne eigenes Burg-Icon und ohne erkennbare Klickbarkeit (Tippen auf das Banner könnte direkt den `castle`-Spot öffnen). |
| **Typografie & Kleinschriften** | Spot-Namen sind am Handy quer nur `10 px`, `.sh-why` `11.5 px`, Upgrade-Mini-Icons nur `24 × 24 px` — schwer erfassbar bei Bewegung oder grellem Licht. |

---

## 2. Konkreter Verbesserungsplan

Alle Änderungen halten strikt die Regeln ein: **keine Änderung an Spiellogik, Balancing, Preisen, Freischaltungen oder `fondue.v5.*`-Speicherständen**; alle DOM-IDs und Verträge der bestehenden Unit- und E2E-Tests bleiben intakt.

### 2.1 Grafik-Pipeline & Stil-Einheit (die 4 bekannten Baustellen)

#### Baustelle A: Lobby-Wände, -Böden und -Decken aus den 3 fertigen ChatGPT-Kacheln (E-086 auflösen)
Die drei nahtlosen ChatGPT-Kacheln in `asset-inbox/chatgpt/sheets/` (`lobby-tile-wall.png`, `lobby-tile-floor.png`, `lobby-tile-ceiling.png`) werden über die Pipeline `scripts/chatgpt/` (neues Modul `scripts/chatgpt/tiles.py`, eingebunden in `scripts/chatgpt/build.py`) als WebP-Texturen für **alle sieben Burg-Stufen** (`public/assets/chatgpt/lobby/wall1..7.webp`, `floor1..7.webp`, `ceiling1..7.webp`) erzeugt und über `src/config/chatgptArt.ts` eingebunden.

Damit die **sieben Burg-Stufen unverwechselbar und klar steigernd bleiben** (Test `tests/unit/lobby.test.ts` und `tests/e2e/lobby.spec.ts`), erhält jede Stufe aus den gemalten Grundkacheln eine eigene Material-, Farb- und Architektur-Ausarbeitung:

| Stufe | Halle | Wand (`wallN.webp`) | Boden (`floorN.webp`) | Decke (`ceilingN.webp`) |
|---|---|---|---|---|
| **1** | Oak Gate | Rustikale dunkle Holzbohlen (aus `lobby-tile-floor`, dunkelbraun & kräftig kontrastiert) | Dunkler erdiger Dielen-/Holzboden mit warmem Stroh-Ton | Dunkles grobes Walnuss-Gebälk (`lobby-tile-ceiling`, abgedunkelt) |
| **2** | Iron-Bound Gate | Vertikale Eichenplanken (90° gedreht aus `lobby-tile-floor`) + geschmiedete dunkle Eisenbänder & Nieten | Natur-Eichenplanken (`lobby-tile-floor`, original warmes Honigbraun) | Eichen-Balkendecke mit eisernen Querbeschlägen |
| **3** | Stone Keep | Naturstein-Mauerwerk (`lobby-tile-wall`, warmes Grau-Beige) | Dunklerer kühler Kopfstein-/Steinplattenboden (aus `lobby-tile-wall`, abgedunkelt & perspektivisch verdichtet) | Warmes Eichen-Gebälk (`lobby-tile-ceiling`) |
| **4** | Bannered Keep | Warmer goldener Sandstein (aus `lobby-tile-wall`, ohne störendes doppeltes SVG-Banner hinter der Tür!) | Eichenplanken (`lobby-tile-floor`) + durchlaufender tiefroter Königsteppich mit gemalter Goldborte & Rauten | Warmes Gebälk mit sauberer Abschlußleiste |
| **5** | Gilded Keep | Honigfarbener Sandstein oben + dunkle Holzvertäfelung unten (aus `lobby-tile-floor`) + goldene Zierleiste dazwischen | Poliertes rötlich-warmes Edelholz (aus `lobby-tile-floor`, reicher Kontrast & Glanz) | Dunkle Walnuss-Decke mit goldener Zierleiste |
| **6** | Runic Fortress | Dunkler blau-grauer Festungsstein (aus `lobby-tile-wall`) mit sanft leuchtenden Cyan-Runen in einzelnen Blöcken | Dunkler Schieferboden (aus `lobby-tile-wall`) mit schmalem leuchtendem Cyan-Runenband | Dunkle Schiefer-/Holzdecke mit feiner Cyan-Lichtkante |
| **7** | Alpine Citadel | Heller creme-elfenbeinfarbener Marmorstein (aus `lobby-tile-wall`, aufgehellt & entsättigt) mit vergoldeten Pilaster-Akzenten & Sockelleiste | Edles Creme- & Burgunder-Schachbrett-Muster über der gemalten Steinstruktur mit Goldfugen | Helle Creme-Gold-Kassettendecke mit Goldkante |

*Zusätzlich:* Eine sanfte, per `LobbyScene` gezeichnete Raum-Tiefe (weicher Schattenstreifen am Übergang Decke→Wand und Wand→Boden sowie dezentes warmes Licht um Fenster und Kessel) bindet die 59 gemalten Objekte organisch in den Raum ein.
*(Optional liegen in Abschnitt 3 zwei Zusatz-Prompts für eigene Marmor-/Rundholz-Kacheln bei, falls Tim diese später noch feiner ersetzen möchte.)*

#### Baustelle B: Großer Kessel im Keep Shop & auf dem Schlachtfeld (`potMound`, `potRear*`, `cauldron*`)
- **Neues ChatGPT-Blatt nötig (`props-cauldron.png`)** — der fertige Prompt inklusive Vorlagen-Befehl steht in **Abschnitt 3.1**.
- Die Pipeline (`scripts/chatgpt/manifest.py` und `build.py`) wird direkt so vorbereitet, dass das Blatt `asset-inbox/chatgpt/sheets/props-cauldron.png` mit einem einzigen Lauf von `python scripts/chatgpt/build.py asset-inbox/chatgpt` automatisch alle 5 Assets erzeugt und in `chatgptArt.ts` einträgt:
  - `prop:potMound` → `props/potMound.webp`
  - `prop:potRearBack` + `prop:cauldronBack` → `props/potRearBack.webp` / `props/cauldronBack.webp`
  - `prop:potRearFront` + `prop:cauldronFront` → `props/potRearFront.webp` / `props/cauldronFront.webp`
- **Bis das neue Blatt vorliegt** (falls Tim erst nach dem UI-Umbau generieren will): Im Keep Shop wird der Kessel-Spot bereits mit einem sauberen runden Medaillon-Rahmen eingefasst, sodass der Übergang deutlich ruhiger wirkt; sobald das Blatt da ist, tauscht `build.py` den Kessel im Shop **und** auf dem Schlachtfeld nahtlos aus. *(Ideal: Wenn Tim mir das Blatt direkt nach Plan-Freigabe in `asset-inbox/chatgpt/sheets/props-cauldron.png` ablegt, baue ich es noch in derselben Umsetzung ein!)*

#### Baustelle C: Menü- und Wallet-Emojis durch gemalte ChatGPT-Icons ersetzen
Zentraler Helper in `src/ui/html.ts` (`currencyIconHtml(currency, size)` und `uiIconHtml(name, alt)`):

| Bisheriges Emoji | Neues gemaltes Icon | Datei / Quelle | Wo verwendet |
|---|---|---|---|
| `🧀` (Cheese) | `prop:cheese` | `public/assets/chatgpt/cheese.webp` *(vorhanden)* | Wallet, Preise (`priceHtml`), Lobby-HUD, HTML-Menü, Win-Screen, Kampagnenkarte-Header & -Karte |
| `🪙` (Gold) | `prop:coin` | `public/assets/chatgpt/coin.webp` *(vorhanden)* | Wallet, Preise (`priceHtml`), Gold-Balken (`#castleGoalBar`), Lobby-HUD |
| `🛡️` (Raider Crests) | `lobby:trophyShield` *(sofort)* → optional `prop:iconCrest` *(Blatt 2)* | `public/assets/chatgpt/lobby/trophyShield.webp` *(vorhanden — gemalter Holzschild mit Maus-Ritterhelm!)* | Wallet, Preise (`priceHtml`), Lobby-HUD (sobald Wappen > 0) |
| `🔒` (Locked) | `prop:iconLocked` | `public/assets/chatgpt/props/iconLocked.webp` *(vorhanden)* | Keep-Shop-Spots, Pre-Level Loadout (`prelevel.ts`), Lobby-Canvas (gesperrte Tische statt Text-Emoji!), HTML-Menü |
| `🏰` (Castle) | `prop:iconCastle` | `public/assets/chatgpt/props/iconCastle.webp` *(vorhanden)* | Keep-Shop `#castleGoal`, Kampagnenkarte-Header & -Karte, Win-Screen Banner |
| `📖` (Storybook) | optional `prop:iconBook` *(Blatt 2)* | `public/assets/chatgpt/props/iconBook.webp` *(Prompt in Abschnitt 3.2)* | Kampagnenkarte Storybook-Button |

> **Hinweis zu bestehenden Tests:** `tests/e2e/shop.spec.ts` Zeile 148 prüft auf der Kampagnenkarte exakt `expect(page.locator('.cm-st[data-level="2"] .cm-got')).toHaveText('3🧀')`. Dieses winzige Map-Stations-Badge `.cm-got` bleibt entweder kompatibel oder wir passen es nur an, wenn alle Tests strikt ohne Abschwächung grün bleiben. In Lobby, Keep Shop, Wallet, Preisen und Loadout gibt es keine solchen Emoji-Text-Assertions — dort werden **100 % der Emojis** durch gemalte Icons ersetzt!

---

### 2.2 Lobby-UI Redesign (`LobbyScene`, `lobby.css`, `main.ts`, `config/lobby.ts`)

1. **Hochwertiges Lobby-HUD (`.lobby-hud` / `.lobby-chip`):**
   - Statt einer flachen schwarzen Pille eine **geschnitzte dunkle Holztafel** im exakt gleichen Stil wie das Keep-Shop-Wallet (Holz-Verlauf `#7a4d2a → #462a16`, 3 px `--ink`-Rahmen, warmes Oberlicht, feiner Gold-Innenrand).
   - Klare visuelle Chips im HUD: **Käse** (`cheese.webp`), **Gold** (`coin.webp`), optional **Räuberwappen** (`trophyShield.webp`, wenn > 0) und rechts daneben als eigener abgesetzter Pergament-/Holz-Chip **Level X/100**.
   - **Kein Zeilenumbruch auf schmalen Displays**, saubere `tabular-nums`, volle Safe-Area-Unterstützung (`env(safe-area-inset-top/left)`).
   - **Versions-Label** als dezente, jederzeit lesbare kleine dunkle Plakette unten links (oder mit eigenem dunklem Hintergrund-Pill neben dem HUD), damit es auch auf Stufe 7 (weißer Marmor) sauber lesbar bleibt und nicht mit den Deckenbalken/Waffen-Haken kollidiert.
2. **Edle Stations-Schilder & klare visuelle Hierarchie (`LobbyScene`):**
   - Statt flacher grauer `fillRoundedRect`-Boxen erhalten alle Stationen **gemalte Holz-/Pergament-Schilder** mit dunklem Ink-Rahmen, oberer Lichtkante, unterer Schattenlippe und kleinen Nieten-Punkten.
   - **Hierarchie:**
     - **Campaign** (Hauptaktion): größeres Schild mit warmem Gold-Rahmen/Akzent.
     - **Shop**: klares Schild + **dynamisches goldenes „Bereit!“-Funkeln / Badge** (wenn der Spieler sich im Shop einen Burg-Ausbau, eine neue Waffe oder ein günstiges Upgrade leisten kann — berechnet direkt über `quote()` aus `src/modes/progress.ts`, keine doppelte Logik!).
     - **Continue** (wenn unterbrochener Lauf aktiv): warmes Gold-/Teal-Schild an der Tür.
     - **Co-op / Endless**: dezentere Schilder; wenn noch gesperrt, mit gemaltem `prop:iconLocked`-Sprite links am Schild statt Emoji `🔒`.
     - **Options**: sauberes kompaktes Schild unter dem Zahnrad in der Ecke.
3. **Aufräumen von Überlappungen in der Halle:**
   - **Tier 4 Dekor (`HALL_LOOK[3]`):** `trophyShield` von `footB` (hinter dem Shop-Ständer) an eine freie Wandstelle verlegen; mittleres Banner (`wallB`) etwas höher/kleiner oder so platzieren, dass die Fenster-Vorhänge nicht verdeckt werden.
   - **Waffen-Haken (`WEAPON_PEGS`):** Entweder sauber als geordnetes **Waffen-Regalband** auf einer freien Wandzone (ohne Kollision mit Wimpeln/Kronleuchtern auf Tier 4 & 7) oder leicht nach unten verschoben mit einheitlicher Holzleiste dahinter, damit die kleinen freigeschalteten Waffen wie echte Trophäen wirken.
   - **Name-Banner (`NAME_BANNER`):** Text-Positionierung (`bannerName` y-14, `bannerTier` y+18, leicht kleinere Schrift für den Untertitel) sauber innerhalb der Goldlinien des gemalten Banners ausrichten.
4. **Feedback & Animationen:**
   - **Desktop-Hover**: Subtiles Aufhellen/Leicht-Anheben der Station unter dem Mauszeiger + `pointer`-Cursor über anklickbaren Stationen und König.
   - **Tap-Feedback**: Knackiger Squash-and-Stretch + kurzer warmer Gold-Aufblitzring beim Antippen.
   - **Raum-Atmosphäre**: Sanfte Decken-/Boden-Kontakt-Vignette und warmes, sehr dezentes Flackern am Kessel-Feuer (respektiert `prefers-reduced-motion`).
5. **Hochkant-Screen (`#rotate`):**
   - Aufwertung des `#rotate`-Hinweises im echten Fondue-Stil (warmes Pergament-Emblem, Fondue-Titel, gemaltes König-Icon, flüssige Dreh-Animation) — siehe auch offene Frage in Abschnitt 4 zu Hochkant-Nutzung von Lobby & Shop.

---

### 2.3 Keep Shop Redesign (`keep.ts`, `keep.css`, `style.css`)

#### 1. Struktureller Fix: Exakte Spot-Verankerung + echtes Hochkant-Layout
- **Innerer Bühnen-Container (`.sh-stage`)** innerhalb von `.sh-keep` mit exakt festem Seitenverhältnis `aspect-ratio: 480 / 590`:
  - Sowohl das `<svg id="shopPic">` als auch alle 9 `.sh-spot`-Buttons sitzen **gemeinsam** in `.sh-stage`.
  - Dadurch liegen alle Spots auf **jeder Bildschirmgröße und jedem Seitenverhältnis** (Laptop, iPhone 16 quer, OnePlus 8T quer, iPhone SE, iPad, Hochkant) pixelgenau über ihrer Grafik — der Hochkant-Verrutsch-Bug verschwindet vollständig!
- **Responsive Hochkant-Modus (`@media (max-width: 640px) and (orientation: portrait)` bzw. `@media (max-width: 600px)`):**
  - **Kopfzeile (`sh-top`)**: Umbruch in zwei saubere Zeilen — Zeile 1: `Back`-Button + `Keep Shop`-Titel; Zeile 2: komplettes Wallet zentriert mit 100 % Sichtbarkeit aller drei Währungen (kein Abschneiden!).
  - **Körper (`sh-body`)**: Vertikales Stacking (`flex-direction: column`):
    - Oben eine kompakte Burg-Übersicht (`height: ~34vh`, mit zentrierter `.sh-stage` + sauber ablesbaren ≥ 44 px Spots — oder horizontale Schnell-Spot-Leiste + Burg-Vorschau).
    - Unten das `#shopSide`-Panel über die **volle Bildschirmbreite (360+ px)** mit großzügigen, perfekt lesbaren Waffen- und Upgrade-Karten.

#### 2. Keep-Vorschau (`.sh-keep`) beruhigen & veredeln
- **Hintergrund:** Statt flachem CSS-Verlauf + grünem Rechteck wird die gemalte Alpen-Landschaft (`meadow-far.webp`, `meadow-mid.webp`, `meadow-near.webp` — bereits im Repo!) sanft hinter die Burg gelegt, sodass die Shop-Burg in derselben Welt steht wie auf dem Schlachtfeld.
- **Side-Spots (`Eagle Perch`, `Great Cauldron`, `Hand`):** Statt lose im Himmel zu schweben, stehen sie in der rechten Spalte auf dezenten, halbdurchsichtigen **Holz-/Pergament-Medaillons** mit klarem Bezug zum Burg-Stil.
- **Kein Spot-Überlappen auf Handy quer (852 × 393):**
  - `VIEW` und die Spot-Positionen im Shop (`SIDE_SPOTS` / Shop-Darstellungs-Offsets für `Support`/`Passive` und `Damage`/`Castle`) werden um wenige Welt-Einheiten entzerrt (rein visuell im Shop, `src/config/slots.ts` bleibt **unverändert**!), sodass zwischen **allen** 9 Spots (jeweils ≥ 48 × 48 px Touch-Fläche) mind. **6–8 px Luft** liegt — kein Überschneiden mehr!
- **Ruhige Spot-Hierarchie:**
  - Standard-Spot: dezenter, dünner warmer Rand (`rgba(255, 246, 223, 0.55)`) ohne Dauer-Pulsieren — die gemalten Waffen sind klar sichtbar!
  - Ausgewählter Spot (`.sel`): kräftiger goldener Doppelring (`var(--mustard)` + `var(--ink)`), leichter Lift (`scale(1.06)`) und warmer Schein.
  - Bereit-Spot (`.ready`, z. B. Burg-Ausbau oder neue Station kaufbar): dezentes goldenes Atmen + rundes Gold-Badge (`!`).
  - Neu-geöffneter Spot (`.fresh`): smaragdgrünes Atmen.
  - Gesperrter Spot (`.locked`): gedimmter Ring + gemaltes `iconLocked.webp`-Badge (kein Emoji).
  - **Lesbare Spot-Labels**: Mindestens `11 px` (Handy quer) / `13 px` (Laptop), hoher Kontrast auf dunkler Holz-Pille mit feiner Gold-/Cream-Kontur.

#### 3. Kopfzeile & Wallet (`.sh-top`, `.wallet`)
- Einheitliche, griffige Kopfzeile mit mindestens `44 × 44 px` Back-Button links, klarem Titel `Keep Shop` und einem aufgewerteten **3-Chip-Wallet** rechts:
  - Jede Währung (`Cheese`, `Gold`, `Raider Crests`) in einer leicht abgesetzten dunklen Mulde mit ihrem gemalten ChatGPT-Icon (`cheese.webp`, `coin.webp`, `trophyShield.webp`), fetten `tabular-nums`-Zahlen und leichtem Pop-Highlight beim Kauf.
  - Auf Handy quer bleibt die Wallet-Höhe harmonisch (`40–44 px`), kompakt und ohne Platz zu rauben.

#### 4. Burg-Ziel-Banner (`#castleGoal`) als klare Fortschritts-Karte
- Gemaltes `iconCastle.webp` links als Anker.
- Klare zweizeilige Struktur:
  - Links: **Castle tier X · Name** + `Next: Name (+ new slot)`
  - Darunter / rechts: Entweder der polierte Gold-Fortschrittsbalken (`#castleGoalBar` mit `coin.webp`), der klare Hinweis (`Win level 20 to build this.`) oder — wenn bereit — der goldene, hervorgehobene CTA-Button `#castleGoalBuy`.
- **Interaktion:** Tippen auf das Banner (außer auf den Buy-Button) wählt direkt den `castle`-Spot aus, mit dezentem Pfeil-Hinweis `›`.

#### 5. Kompakte, scannbare Waffen-Karten (`.sw-row`) — besonders für Handy quer!
- **Problem behoben:** Auf Handy quer (547–595 px Panel-Breite) werden Aktions-Buttons **nicht** mehr auf 430 px Breite unter den Text gequetscht!
  - Stattdessen klares, ausgewogenes **2-Zonen-Layout** innerhalb jeder Karte:
    - **Links (flex: 1):** Waffen-Bild (`56 × 56 px` Handy quer / `68 × 68 px` Laptop) in einem dezenten gerahmten Icon-Feld + Name + klar lesbare **Tier-Pips** (Stufe 7 gold-akzentuiert) + `Worn`-Badge + Beschreibung + eine saubere, hell abgesetzte **Next-Tier-Pill** (`30 × 30 px` Vorher → Nachher + fetter Upgrade-Effekt).
    - **Rechts (feste ergonomische Breite ~148–176 px):** Primärer Buy/Upgrade-Button (`min-height: 46 px`, klarer Preis mit gemaltem Icon) + sekundärer `Wear` / `Take off`-Button (`min-height: 44 px`, direkt darunter oder kompakt daneben), beide garantiert ≥ 44 × 44 px!
  - **Ergebnis am Handy quer:** Statt 1,4 abgeschnittener Karten sind nun **2+ komplette Waffen-Karten** klar und luftig im Sichtfeld!
  - **Worn-Karte:** 4 px starker linker Teal-Akzentbalken + sanft getönter Hintergrund (`#eefaf4`), sofort auf einen Blick erkennbar.
  - **Gesperrte Waffe:** Leicht abgedunkelte Karte, gemaltes `iconLocked.webp` vor der Freischalt-Bedingung (`Unlocks after winning level 29`).
  - **Kaufbare Freischaltung (Cheese):** Warmes Gold-Akzent-Highlight, damit man sofort sieht, was neu mit Käse freigeschaltet werden kann.

#### 6. Aufgewertete Detail-Karten für Burg, Hand, Kessel & Adlerhaken
- `castlePanel`, `handPanel` und `stationPanel` bekommen eine gemeinsame, wertige **Detail-Karte (`.sh-detail-card`)**:
  - **Hero-Zeile:** Großes gemaltes Artwork (bei Burg: Vorher → Nachher auf kleinem Himmel-/Wiesen-Podest; bei Hand: `handOpen.webp`; bei Kessel: gemalter Kessel; bei Adlerhaken: `perchHook.webp` + `eagleHeadOpen.webp`) neben Titel + großen Tier-Pips.
  - **Stat-Box:** Gut lesbarer, hervorgehobener Wert-Vergleich (`Gate strength 1,900 → 2,800`, `Strength ×1.0 → ×1.35`, `Melts a raider in 1 second`).
  - **Footer-Aktion:** Großer, griffiger Kauf-Button (≥ 48 px hoch) mit gemalten Preis-Icons, Gold-Fortschrittsbalken und verständlicher Fehlermeldung darunter.

#### 7. Feedback, Animationen & Typografie
- **Kauf-Feedback:** Nach erfolgreichem Kauf kurzer goldener Schein-Impuls auf der gekauften Karte / den neuen Pips und kurzer Scale-Pop auf dem veränderten Wallet-Chip (`@keyframes wal-bump`, 260 ms).
- **Spot-Wechsel:** Sanfter Panel-Wechsel (`@keyframes sh-fade`, 120 ms, `opacity + translateY(4px)`).
- **Reduced Motion:** Sämtliche neuen Animationen werden unter `@media (prefers-reduced-motion: reduce)` deaktiviert.
- **Typografie-Standards:**
  - Überschriften/Zahlen/Buttons: `Lilita One` mit fein abgestimmtem Text-Shadow (kein verschwommenes Über-Stroken bei kleinen Größen).
  - Fließtext/Status/Preise: `Nunito` 700/800, Mindestschriftgrößen am Handy quer: `11–12 px` für Spot-Pills, `13 px` für Beschreibungen/Hinweise, `15–16 px` für Kartentitel & Buttons.

---

## 3. Fertige ChatGPT-Prompts für fehlende Grafik-Blätter

Alle Prompts folgen exakt dem Stil und den Schnitt-Regeln aus `docs/grafik/PROMPTS.md` (`scripts/chatgpt/slice.py` + `build.py`).

### 3.1 Pflicht-Blatt: Großer Kessel (`props-cauldron.png`) — schließt den größten Stilbruch

**Vorlagen-Blatt erzeugen (optional zum Anhängen an ChatGPT):**
```powershell
npx vite-node scripts/chatgpt/sheet.ts docs/grafik/vorlagen/props-cauldron.html prop:potMound prop:potRearBack prop:potRearFront prop:cauldronBack prop:cauldronFront
```
*(Als Bild zusammen mit dem gewohnten Stil-Streifen oder direkt im Chat „Create Sprite Sheet“ mit einem bestehenden Blatt als Stil-Referenz abschicken; Ergebnis speichern unter `asset-inbox\chatgpt\sheets\props-cauldron.png`.)*

**Prompt (Englisch, 1:1 kopierbar):**
> Next sprite sheet for the same game, same painted style as all your sheets in this chat. Create one image: redraw the Great Fondue Cauldron of the battlefield and shop as 3 separate modular pieces stacked cleanly with wide empty space between them (in this reading order: 2 objects in the top row, 1 wide object centered in the bottom row).
>
> 1) TOP LEFT — `potBack`: the BACK half of a wide, heavy hammered black iron fondue cauldron seen slightly from above, showing ONLY the curved back rim, the warm lit inner back wall, and the bright bubbling melted yellow-gold cheese surface inside with a few glossy cheese bubbles (no front iron belly, no legs, no stones — the bottom edge cuts cleanly across the middle of the cheese so a character can be layered in front of it).
> 2) TOP RIGHT — `potFront`: the FRONT half of the EXACT SAME hammered black iron fondue cauldron at the EXACT SAME width and perspective, showing ONLY the curved front rim lip, the rounded hammered dark iron belly with metallic highlights and soot at the bottom, two thick drips of melted yellow cheese running down over the front rim, and a low ring of glowing orange embers and small grey hearth stones tucked tightly under the bottom belly (completely transparent above the front rim so the back piece shows through when layered behind it).
> 3) BOTTOM CENTER — `potMound`: a low rounded earthy hillside mound with a few tiny stones and small green grass tufts on the sides, topped with a flat circular grey stone plinth platform where the cauldron sits (no cauldron on top, empty flat stone platform).
>
> Draw them exactly in the painted cartoon style of the castles, coin and cheese in this game: bold dark brown outlines, rich painted shading, light from the upper left, warm saturated colors, slightly chunky proportions. Very wide empty space between the 3 objects (at least a third of an object's width) so nothing touches. Do not draw any reference row, white cards or labels. Fully transparent background, no text, no frames, no cast shadows on the background. Square image.

---

### 3.2 Empfohlenes Blatt: Fehlende Menü- & Wallet-Icons (`props-ui-icons.png`)

*(Hinweis: `cheese.webp`, `coin.webp`, `iconLocked.webp`, `iconCastle.webp` und `trophyShield.webp` existieren bereits! Dieses Blatt ergänzt ein extra knackiges Wappen-Icon für kleine Wallet-Größen, das Storybook-Buch und ein paar nützliche UI-Embleme. Speichern unter `asset-inbox\chatgpt\sheets\props-ui-icons.png`.)*

**Prompt (Englisch, 1:1 kopierbar):**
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

### 3.3 Optionales Blatt: Zusätzliche Lobby-Spezialkacheln (nur falls gewünscht)

Falls die aus den 3 vorhandenen Kacheln veredelten Hallen-Stufen 1 (`Oak Gate`) und 7 (`Alpine Citadel`) später noch ganz eigene gemalte Ausgangs-Kacheln bekommen sollen:

- **Tier 7 Marmorwand (`lobby-tile-marble.png`):**
> Same painted style and seamless tile rules as `lobby-tile-wall`: the inner cream-white marble wall of a grand royal alpine palace hall. Large staggered rectangular slabs of warm ivory and cream marble with delicate soft grey-gold veins, thin warm gold-beige mortar lines and subtle painted upper-left highlights. Flat, evenly lit, straight-on view, no perspective, no vignette, no light gradient across the image, no pillars, no windows, no objects, no text, no frame. Must tile seamlessly left-to-right and top-to-bottom. Fully opaque, square image.

- **Tier 1 Rundholzwand (`lobby-tile-logs.png`):**
> Same painted style and seamless tile rules as `lobby-tile-floor`: the inner rough horizontal timber log wall of a cozy rustic alpine wooden keep. Stacked horizontal round oak logs in warm medium-dark brown with painted bark grain, a few knots and dark chinking seams between logs. Flat, evenly lit, straight-on view, no perspective, no vignette, no light gradient across the image, no nails, no windows, no objects, no text, no frame. Must tile seamlessly left-to-right and top-to-bottom. Fully opaque, square image.

---

## 4. Offene Entscheidungen vor der Umsetzung (kurzes OK erbeten)

Bevor ich umbaue, gib mir bitte kurz Bescheid zu diesen 3 Punkten:

1. **Gesamtplan & Prioritäten:** Passt der Plan oben so für Lobby & Keep Shop, oder möchtest du irgendwo einen anderen Schwerpunkt?
2. **Hochkant-Verhalten auf Handys (`#rotate`):**
   - **Option A (Empfohlen):** Der Keep Shop bekommt auf jeden Fall das reparierte Hochkant-Layout (für schmale Fenster / Tablets / Split-Screen), und die `#rotate`-Sperre bleibt für echte Handys hochkant wie bisher im ganzen Spiel aktiv (aber optisch im Fondue-Stil aufgewertet).
   - **Option B:** Lobby & Keep Shop sind auch auf echten Handys hochkant direkt bedienbar; `#rotate` erscheint erst beim Start einer Runde (Kampf).
3. **Fehlende ChatGPT-Blätter (`props-cauldron.png` und optional `props-ui-icons.png`):**
   - Möchtest du `props-cauldron.png` (und ggf. `props-ui-icons.png`) jetzt kurz mit den Prompts aus Abschnitt 3 erzeugen und in `asset-inbox\chatgpt\sheets\` ablegen, damit ich sie sofort in diesem PR mit einbaue — oder soll ich jetzt schon mit den 3 Lobby-Kacheln + den vorhandenen Icons (`cheese`, `coin`, `trophyShield`, `iconLocked`, `iconCastle`) und dem kompletten UI-Umbau starten und die Pipeline für `props-cauldron.png` fertig vorbereiten?

Sobald du dein OK gibst, setze ich alles auf dem Branch `ui-lobby-shop` um, prüfe Unit- und E2E-Tests, erstelle alle Nachher-Screenshots in `docs/ui-lobby-shop/nachher/`, schreibe `docs/ui-lobby-shop/BERICHT.md` und öffne den PR (ohne Merge).
