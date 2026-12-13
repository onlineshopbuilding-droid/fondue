# Übergabe: ganzes Spiel im ChatGPT-Stil (Stand 13.12.2026)

Abgeschlossen auf Branch `grafik-chatgpt` (PR #16), bereit für Tims eigene Prüfung und Entscheidung über den Merge nach `main`.

## Was fertig ist

- **Komplette ChatGPT-Grafikserie eingebaut (285 WebP-Dateien, 6,92 MB in `public/assets/chatgpt/`):**
  - Burg-Stufen 1–7 (`keep0..6`), 12 Landschaftsebenen (`meadow`, `canyon`, `marsh`, `snowpine`), Münze, Käse, 7 Waffen-Icons (aus PR-Startstand).
  - Alle 25 Waffen in allen 7 Stufen (175 WebPs: Stufen 1–3 normal, Stufen 4–7 königlich/gold).
  - Alle 59 Lobby-Objekte (Türen 1–7, Fenster 1–7, Kessel 1–7, Karten-, Koop- und Endlos-Tische inkl. kaputtem Zustand, König, Wachen, Throne, Schilder, Deko).
  - Alle 23 Spiel-, UI- und Adler-Requisiten (Geschosse, Eisblock mit 72 % Deckkraft, gespiegelte Hornisse, Hände, König mit geschlossenem/offenem Mund, HUD-Icons, Wellenbanner, Adlerhaken, Kette, Adlerkopf offen/geschlossen).
- **Entscheidungen umgesetzt (`docs/ENTSCHEIDUNGEN.md`, E-086 bis E-088):**
  - **Passive-Slot (E-087):** Holz-Eisen-Konsole in `CastleView` und `keep.ts` verankert den Passive-Slot sauber am Turm.
  - **Lobby-Kacheln (E-086):** Die 3 nahtlosen ChatGPT-Zusatzkacheln wurden geprüft; die eingebauten 7-Stufen-Hüllen bleiben erhalten, damit der visuelle Fortschritt über alle sieben Burg-Stufen bestehen bleibt.
- **Pipeline & Code:**
  - `scripts/chatgpt/slice.py`, `boxes.ts`, `build.py` laufen unter Windows und Linux ohne `numpy` (reines Pillow), inkrementell gecacht, inkl. `hornet`-Spiegelung und `iceBlock`-Transparenz.
  - `src/ui/html.ts` (`weaponUri`) nutzt `ASSET_OVERRIDES` (G-01).
  - 15 Code-Befunde aus der Gesamtprüfung behoben und mit Regressionstests abgesichert (`docs/pruefung-gemini/BEFUNDE.md`).
- **Doku & Screenshots:**
  - `docs/GRAFIK-AUSTAUSCHEN.md` Abschnitt 7, `docs/grafik/PROMPTS.md`, `docs/ENTSCHEIDUNGEN.md`, `docs/grafik/BERICHT.md` auf aktuellem Stand.
  - Kompletter Screenshot-Satz auf Laptop, iPhone 16 und OnePlus 8T in `docs/screenshots/chatgpt/`.

## Was zum Veröffentlichen fehlt

- Tim testet den Branch lokal (Laptop & iPhone im WLAN, Anleitung in `docs/grafik/BERICHT.md`).
- Merge von Pull Request 16 nach `main` durch Tim oder Lenny (geht danach direkt über GitHub Pages live).
