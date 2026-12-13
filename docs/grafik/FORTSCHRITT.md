# Fortschritt: Fondue-Grafik (ChatGPT) & Code-Prüfung (Antigravity / Gemini)

Branch: `grafik-chatgpt` (PR #16)
Startzeit: 2026-12-13 01:56
Abgeschlossen: 2026-12-13 03:38

---

## Stash vor Start
- Vor dem Wechsel von `v0.4-dev` auf `grafik-chatgpt` lagen 101 geänderte Screenshot-Dateien (`docs/screenshots/...`) im Arbeitsverzeichnis.
- Gesichert als `git stash push -m "vor-antigravity 2026-12-13"` (nicht verworfen).
- Zwei ungetrackte Dateien (`docs/screenshots/v0.3/multitouch-iphone-16.png`, `docs/screenshots/v0.3/multitouch-oneplus-8t.png`) blieben unberührt und wurden nicht committet.

---

## Etappen-Übersicht

| Etappe | Status | Ergebnis |
|---|---|---|
| 1. Sicher starten & Baseline | erledigt | Stash angelegt, `grafik-chatgpt` ausgecheckt, `npm ci`, Chromium installiert, Baseline komplett grün (`npm test` 630/630, `npm run build`, `npm run test:e2e` 113 bestanden / 4 übersprungen). |
| 2. Vorhandene Waffen-Blätter einbauen | erledigt | `slice.py` (reines Pillow ohne `numpy`), `boxes.ts` (Cache) und `build.py` (Windows `npx.cmd`, inkrementell, `hornet`-Spiegelung, `iceBlock`-Transparenz) angepasst (`bec7423`, `ac29531`). Alle 10 Waffen-Blätter + erste Lobby-/Requisiten-Serie gebaut, Kontaktblätter & Spiel geprüft (`f8452c0`), `weaponUri()` in `src/ui/html.ts` gefixt (`03d4801`). |
| 3. Code-Prüfung & Bugfixes | erledigt | Alle 11 Code-Bereiche geprüft; 15 echte Fehler (G-01 bis G-15) mit Regressionstests behoben (`03d4801`, `fa3fc6a`, `1f03f8f`, `a5445cc`); 1 Design-Vorschlag (G-16) dokumentiert. `npm run balance` bitgenau grün (74 s). Vollständige Liste in `docs/pruefung-gemini/BEFUNDE.md`. |
| 4. Neue ChatGPT-Blätter einbauen | erledigt | Claude-Sitzung erreichte um 02:51 `GESAMT: FERTIG` (19/19 Pflicht-Blätter + 3 Zusatzkacheln). `props-shots-b`, `props-ui-a`, `props-ui-b` und `props-eagle` komplett eingebaut (`f8452c0`, `2fde64c`) und visuell geprüft. Alle neuen Prompts aus `PROMPTS-NEU.md` nach `docs/grafik/PROMPTS.md` übernommen. |
| 5. Lobby-Kacheln & Passive-Slot | erledigt | **Lobby-Kacheln (E-086):** Die 3 nahtlosen Kacheln wurden geprüft; die eingebauten 7 Hallen-Stufen bleiben erhalten, um die 7 Burg-Stufen nicht einzuebnen. **Passive-Slot (E-087):** Holz-Eisen-Konsole in `CastleView` und `keep.ts` eingebaut (`35aacb2`) und im Kampf & Keep Shop visuell verifiziert. |
| 6. Gesamtprüfung | erledigt | Kompletter Screenshot-Satz auf Laptop, iPhone 16 und OnePlus 8T in `docs/screenshots/chatgpt/` erzeugt und durchgesehen. Stilbruch-Inventar erstellt. GPU-Perf-Test grün (56,8 FPS bei 200 Gegnern; 285 WebPs = 6,92 MB). Alle Tests grün (`npm test` 640/640, `npm run build`, `npm run test:e2e` 113 bestanden / 4 übersprungen / 0 fehlgeschlagen; `waitScreen`-Pop-Animation stabilisiert). |
| 7. Doku, PR 16 & Bericht | erledigt | `GRAFIK-AUSTAUSCHEN.md` Abschnitt 7, `PROMPTS.md`, `ENTSCHEIDUNGEN.md`, `UEBERGABE.md`, `BEFUNDE.md` und `BERICHT.md` aktualisiert, Branch gepusht, PR #16 aktualisiert (**nicht** gemergt). |

---

## Stand der ChatGPT-Blätter (Endstand: 19/19 Pflicht-Blätter eingebaut)

| Blatt | Claude-Status | Eingebaut | Notiz |
|---|---|---|---|
| `weapons-damage` / `-royal` | fertig | ja (`f8452c0`) | Stufen 1–3 normal, 4–7 königlich |
| `weapons-slow` / `-royal` | fertig | ja (`f8452c0`) | Stufen 1–3 normal, 4–7 königlich |
| `weapons-support` / `-royal` | fertig | ja (`f8452c0`) | Stufen 1–3 normal, 4–7 königlich |
| `weapons-passive` / `-royal` | fertig | ja (`f8452c0`) | Stufen 1–3 normal, 4–7 königlich |
| `weapons-gate` / `-royal` | fertig | ja (`f8452c0`) | Stufen 1–3 normal, 4–7 königlich |
| `lobby-door` / `window` / `cauldron` / `maptable` | fertig | ja (`f8452c0`) | alle 7 Ausbaustufen |
| `lobby-cooptable` / `endlesstable` | fertig | ja (`f8452c0`) | kaputt + Stufen 1–7 |
| `lobby-props-a` / `b` / `c` | fertig | ja (`f8452c0`) | König, Wache, Throne, Deko, Schilder |
| `props-shots-a` / `b` | fertig | ja (`f8452c0`) | `hornet` nach rechts gespiegelt, `iceBlock` 72 % Deckkraft |
| `props-ui-a` / `b` | fertig | ja (`f8452c0`) | Hände, HUD-Icons, König (Mund zu/auf), Haken & Kette |
| `props-eagle` | fertig | ja (`2fde64c`) | Wellenbanner, Adlerkopf offen & geschlossen |
| `lobby-tile-wall` / `floor` / `ceiling` (Zusatz) | fertig | bewusst nicht (E-086) | Technisch nahtlos, aber nur 1 Satz für 7 verschiedene Hallen-Stufen |
