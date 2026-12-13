# Abschlussbericht: Fondue-Grafik (ChatGPT) & Code-Prüfung

Branch: **`grafik-chatgpt`** (Pull Request #16)
Stand: **13.12.2026, 03:38 Uhr**

---

## 1. Ergebnis in drei Sätzen

1. **Der Branch `grafik-chatgpt` ist komplett fertig und bereit zum Testen durch Tim und Lenny** — alle 19 Pflicht-Blätter aus ChatGPT sind eingebaut, alle Unit-, E2E-, Balance- und Performance-Tests sind grün, und alles ist auf `grafik-chatgpt` gepusht (PR #16 ist **nicht** gemergt).
2. **Die Grafik wirkt über das ganze Spiel hinweg sehr einheitlich und deutlich wertiger:** Burgen, Landschaften, alle 25 Waffen (in normaler und königlicher Gold-Fassung), alle 59 Lobby-Objekte sowie Geschosse, Hände, HUD-Symbole, Wellenbanner und Adler stammen jetzt aus einem Guss; den früher frei schwebenden Passive-Slot hält nun eine passende Holz-Eisen-Konsole am Burgturm.
3. **Bei der systematischen Prüfung des gesamten Codes wurden 15 echte Fehler gefunden und mit Regressionstests behoben** — darunter fehlende ChatGPT-Waffen im Shop, ein feststeckender Balloonist nach Stun, eine hängenbleibende Bombe beim Ablauf der Helping Hand, ein Relay-Reconnect-Fehler im Koop, verlorene unterbrochene Kampagnen-Speicherstände bei Dev-Läufen sowie DOM-Listener- und Effekt-Lecks zwischen Runden.

---

## 2. Grafik: Was neu gemalt ist

Insgesamt liegen **285 WebP-Dateien (6,92 MB)** unter `public/assets/chatgpt/` (28 aus dem früheren PR-Stand + **257 neu eingebaut** aus allen 19 Pflicht-Blättern, die parallel von der Claude-Code-Sitzung erzeugt wurden). Die Dateien werden je nach Bedarf in Gruppen nachgeladen; der GPU-Performance-Test hält selbst bei **200 gleichzeitigen Gegnern und Effekten 56,8 FPS** (Median 16,8 ms/Frame).

### Bereiche und Screenshots (`docs/screenshots/chatgpt/`)
- **Burgen & Landschaften (7 Burg-Stufen, 4 Landschaften bei Tag/Dämmerung/Nacht):**
  - `meadow-day-tier1.jpg`, `meadow-day-tier4.jpg`, `meadow-day-tier7.jpg`
  - `canyon-day-tier1.jpg`, `canyon-dusk-tier5-cracked.jpg`, `marsh-night-tier5-cracked.jpg`, `snowpine-night-tier5-cracked.jpg`
- **Alle 25 Waffen (175 WebPs: Stufen 1–3 normal, Stufen 4–7 königlich/gold) + Passive-Slot-Konsole (E-087):**
  - Niedrige Stufen + gemaltes Wellenbanner: `review-battle-low-banner-laptop.jpg`
  - Königliche Stufen (Tier 7) + Adlerhaken & schnappender Adler: `review-battle-royal-eagle-laptop.jpg`, `review-battle-royal-eagle-iphone-16.jpg`, `review-battle-royal-eagle-oneplus-8t.jpg`
  - Keep Shop mit gemalten Waffen (inkl. Royal-Upgrade-Vorschau) und Passive-Slot-Konsole: `review-shop-laptop.jpg`, `review-shop-iphone-16.jpg`, `review-shop-oneplus-8t.jpg`
- **Komplette Lobby-Einrichtung (59 WebPs: Türen 1–7, Fenster 1–7, Kessel 1–7, Karten-/Koop-/Endlos-Tische inkl. kaputt, König, Wachen, Throne, Schilder, Kronleuchter, Deko):**
  - `review-lobby-tier1-laptop.jpg`, `review-lobby-tier1-iphone-16.jpg`, `review-lobby-tier1-oneplus-8t.jpg`
  - `review-lobby-tier4-laptop.jpg`
  - `review-lobby-tier7-laptop.jpg`, `review-lobby-tier7-iphone-16.jpg`, `review-lobby-tier7-oneplus-8t.jpg`
- **Spiel-, UI- und Adler-Requisiten (23 WebPs):** Geschosse (`wheel`, `comet`, `bomb`, `snowball`, `pinecone`, `stone`, `shell`, `hornet` nach rechts gespiegelt, `swingLog`), halbtransparenter `iceBlock` (72 % Deckkraft, damit eingefrorene Räuber sichtbar bleiben), weiße Handschuhe (`handOpen`/`handClosed`), König (`king`/`kingTalk`), HUD-Symbole (`crestToken`, `iconPause`, `iconLocked`, `iconCastle`), Wellenbanner, Adlerhaken, Kette und Adlerkopf (offen/geschlossen).
- **Kampagnenkarte & Siegbildschirm (alle 3 Geräte):**
  - `review-campaign-laptop.jpg`, `review-campaign-iphone-16.jpg`, `review-campaign-oneplus-8t.jpg`
  - `review-victory-laptop.jpg`, `review-victory-iphone-16.jpg`, `review-victory-oneplus-8t.jpg`

### Stilbruch-Prüfung (wo gemalt neben eingebaut steht)
- **Räuber-Figuren (`rig:*`):** Bleiben planmäßig die eingebauten gegliederten Figuren (für flüssige Lauf- und Wurf-Animationen). Dank gleicher dunkelbrauner Kontur und warmer Farbpalette passen sie gut auf die gemalte Straße.
- **Großer Kessel im Kampf & im Keep Shop (`potMound`, `potRearBack/Front`, `cauldronBack/Front`):** Ist noch eine eingebaute Zeichnung und wirkt neben der gemalten Burg (und neben den gemalten Lobby-Kesseln) etwas flacher — nicht störend, aber der deutlichste verbleibende Stilunterschied, falls später noch ein Blatt ergänzt werden soll.
- **Lobby-Wände, -Böden und -Decken (`wall1..7`, `floor1..7`, `ceiling1..7`):** Bleiben bewusst eingebaut (Entscheidung E-086, siehe unten), harmonieren aber sehr gut mit den 59 gemalten Lobby-Objekten.
- **Kleine Neben-Deko & Effekte:** Heuballen/Fässer/Kerzenständer/Wimpel in der Lobby, Partikel (`spark`, `dust`, `flame`, `splat`, `steam`), Wolken, Käse-/Schnee-Zonen und die Wallet-Emojis in den HTML-Menüs bleiben eingebaut und fallen nicht negativ auf.

---

## 3. Code-Prüfung

Alle elf Spielbereiche wurden systematisch gelesen und zusätzlich per `npm run balance` (alle 100 Kampagnen-Level + Endlos mit Bots) sowie GPU-Performance-Test geprüft. Alle Details mit Fundstellen, Auslösern und Commit-Hashes stehen in [`docs/pruefung-gemini/BEFUNDE.md`](../pruefung-gemini/BEFUNDE.md).

### Behobene Fehler (15 von 15 echten Fehlern)
- **Shop & Grafik (G-01):** `weaponUri()` ignorierte `ASSET_OVERRIDES` — Keep Shop und Level-Karte zeigten sonst weiter die alten SVG-Waffen. Behoben + Unit-Test (`03d4801`).
- **Simulation & Waffen (G-02 bis G-05):**
  - Balloonist lief nach einem Stun/Frost zu Fuß statt wieder zu fliegen (`fa3fc6a`).
  - `freeze()` löste gehaltene Gegner nicht sauber aus der Hand und ignorierte gehakte/fliehende Zustände; `stun()` übernahm bei Pogo Bandits eine fremde Pausenzeit (`fa3fc6a`).
  - Ablauf der `Helping Hand` ließ eine von der zweiten Hand gehaltene Bombe hängen (`fa3fc6a`).
  - Niedrigstufiges Alphorn startete den Cooldown auch ohne wirksames Ziel (`fa3fc6a`).
- **Koop & Netzwerk (G-06 bis G-09):**
  - Bei Koop-Neustart räumte `GuestSession` verzögerte Events, Helping-Hand-Zeitfenster und Zweithand-Status nicht ab (`1f03f8f`).
  - Bei „Continue alone“ oder Reconnect nach Verbindungsabbruch blieb ein während der Pause losgelassener Räuber in der Hand hängen (`1f03f8f`).
  - Im Relay-Transport schloss das Aufräumen eines alten Gast-Links nach Reconnect versehentlich den *neuen* Gast-Link; fehlendes `try/catch` um `JSON.parse` und hängendes `join()` bei frühem Close behoben (`1f03f8f`).
  - `CoopRoom.reset()` / `reopenRoom()` leerten alte Gast-Burgstufen nicht (`1f03f8f`).
- **Speichern & Kampagne (G-10):** Ein Entwickler-Lauf löschte ein echtes unterbrochenes Kampagnen-Level (`clearPendingRun`); zudem prüft `pendingRun()` jetzt auf vollständige Daten gegen beschädigtes JSON (`1f03f8f`).
- **Rendering, Speicherlecks, Lobby & Eingabe (G-11 bis G-15):**
  - Neustart einer Runde räumt jetzt `Effects` (inkl. Schneewehen/Käsepfützen, Partikel, Decals, Floating-Texte), `Stations`-Ringe und `Hud`-Zähler sauber auf (`a5445cc`).
  - `ScreenManager` entfernte `window`-Listener beim Schließen von Overlays nie (Speicherleck über lange Sitzungen) und schützte `setSelectionRange` nicht (`a5445cc`).
  - Schnelles Doppeltippen in der Lobby vergrößerte/verzerrte Stationen und den König dauerhaft und konnte Stationen doppelt öffnen (`a5445cc`).
  - Keep Shop räumt Modul-Zustand und Bau-Timer jetzt auch über `onHide()` sauber auf (`a5445cc`).
  - `toWorld()` schützt gegen Division durch 0 bei 0-px-Canvas; Keg Hauler lassen sich jetzt auch mit der zweiten Hand schütteln (`a5445cc`).

### Offene Vorschläge (bewusst nicht geändert)
- **Crowcaller-Verwandlung (G-16):** Laut GDD kommt der Crowcaller „nach dem ersten Tod als Krähe zurück“. Im Code passiert das aktuell nur bei tödlichem Wurf-Aufprall, nicht bei Tod durch Waffen (z. B. Rolling Wheel). Da dies eine Spiel-/Balance-Entscheidung ist, wurde nichts geändert — Tim und Lenny können entscheiden, ob es so bleiben soll.
- **Großer Kessel (Grafik):** Ein einzelnes weiteres ChatGPT-Blatt für den Schlachtfeld-Kessel (`potMound`, `potRearBack/Front`, `cauldronBack/Front`) würde den letzten auffälligen Stilunterschied auf dem Schlachtfeld schließen.

---

## 4. Was nicht geklappt hat oder offen ist

- **Lobby-Kacheln (Entscheidung E-086):** Die Claude-Sitzung hat drei nahtlose Zusatzkacheln (`lobby-tile-wall.png` Stein, `lobby-tile-floor.png` warmes Holz, `lobby-tile-ceiling.png` Holzbalken) geliefert, die technisch sauber kacheln. Sie wurden **bewusst nicht eingebaut**, weil die Lobby sieben stark unterschiedliche Burg-Stufen besitzt (Holzhalle mit Stroh → Stein → roter Teppich → Runenstein → weißer Marmor mit Schachbrettboden). Mit nur einem Kachel-Satz wären die sieben Hallen-Stufen optisch verloren gegangen. Die drei Dateien liegen weiter in `asset-inbox/chatgpt/sheets/`.
- **Vorbestehender Arbeitsstand vor Beginn:** Beim Start lagen auf `v0.4-dev` 101 geänderte Screenshot-Dateien, die sicher als `git stash push -m "vor-antigravity 2026-12-13"` abgelegt wurden (unverändert vorhanden).
- **Testergebnis-Hinweis:** Nachdem `weaponUri()` auf WebP umgestellt war, öffnete sich der Keep Shop so schnell, dass zwei bestehende E2E-Tests (`shop.spec.ts` und `castleUpgrade.spec.ts`) die Schaltflächenhöhe während der 180-ms-Einblend-Animation (`scale(0.94 → 1)`) maßen. `waitScreen()` in `tests/e2e/helpers.ts` und `fits()` in `tests/e2e/shop.spec.ts` warten jetzt das Ende dieser Animation ab (ohne jede Abschwächung der Größenprüfung).

---

## 5. So testet Tim den Branch

### Auf dem Laptop
```powershell
git checkout grafik-chatgpt
npm ci
npm run dev
```
Danach die angezeigte Adresse (meist `http://localhost:5173`) im Browser öffnen.

### Auf dem iPhone (im selben WLAN)
```powershell
npm run dev -- --host
```
Die von Vite angezeigte **Network**-Adresse (z. B. `http://192.168.x.x:5173`) auf dem iPhone in Safari öffnen und das Handy quer halten.

### Was du dir besonders ansehen solltest
1. **Lobby über mehrere Burg-Stufen** (über Entwickler-Menü: Logo lange gedrückt halten bzw. `F1` am Laptop): Stufen 1, 4 und 7 — wirken die 59 gemalten Objekte vor den eingebauten 7-Stufen-Wänden stimmig?
2. **Keep Shop:** Gemalte Waffen in den Karten, normale vs. königliche (Gold-)Vorschau ab Stufe 4, und die neue **Holz-Eisen-Konsole unter dem Passive-Slot**.
3. **Eine Runde mit allen 5 Waffen-Slots** (einmal Stufe 1–3, einmal Stufe 4–7 königlich): Sitz der Waffen an der Burg, Konsole unter dem Passive-Slot, Wellenbanner, gefrorener Räuber im halbtransparenten Eisblock, fliegende Hornissen (fliegen nach rechts), und **Adlerhaken mit schnappendem Adler**.
4. **Vergleich zum Großen Kessel** auf dem Schlachtfeld: Stört es dich, dass der Kessel noch eingebaut gezeichnet ist, oder passt es dir so?

---

## 6. Zum Veröffentlichen fehlt

- **Merge von Pull Request 16 nach `main` durch Tim oder Lenny.** Erst danach geht die neue Grafik über GitHub Pages automatisch live.

---

## 7. Zeitverlauf und Entscheidungen

- **01:56** Start (Etappe 1): Stash gesichert, `grafik-chatgpt` ausgecheckt, `npm ci`, Chromium installiert, Baseline (`npm test`, `build`, `test:e2e`) komplett grün.
- **02:05** Code-Prüfung aller 11 Bereiche abgeschlossen (`docs/pruefung-gemini/BEFUNDE.md`, `d465345`); `slice.py`/`boxes.ts`/`build.py` Windows-/Pillow-tauglich gemacht (`bec7423`).
- **02:35 – 02:49** Etappen 2 & 4: Alle 254 Waffen-, Lobby- und Requisiten-Assets gebaut, Kontaktblätter & In-Game-Screenshots geprüft, `hornet`-Ausrichtung & `iceBlock`-Transparenz angepasst (`ac29531`, `f8452c0`), `weaponUri` gefixt (`03d4801`), danach `props-eagle` eingebaut (`2fde64c`). Um 02:51 meldete Claude `GESAMT: FERTIG`.
- **02:50 – 02:55** Etappe 3: Alle Befunde G-02 bis G-15 mit Regressionstests behoben (`fa3fc6a`, `1f03f8f`, `a5445cc`); `npm run balance` komplett grün (74 s, bitgenau).
- **02:55 – 02:57** Etappe 5: Lobby-Kacheln geprüft (E-086), Passive-Slot-Konsole eingebaut und im Kampf & Shop geprüft (`35aacb2`, E-087).
- **02:57 – 03:38** Etappen 6 & 7: GPU-Perf-Test grün (56,8 FPS), 20 Review-Screenshots auf Laptop, iPhone 16 und OnePlus 8T geprüft, volle 117-Test-E2E-Suite grün (`113 bestanden, 4 übersprungen, 0 fehlgeschlagen`), Doku & Bericht fertiggestellt, Branch gepusht und PR #16 aktualisiert.

Alle getroffenen Entscheidungen stehen in [`docs/ENTSCHEIDUNGEN.md`](../ENTSCHEIDUNGEN.md) unter **E-086**, **E-087** und **E-088**.
