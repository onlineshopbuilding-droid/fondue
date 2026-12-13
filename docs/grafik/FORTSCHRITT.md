# Fortschritt: Fondue-Grafik (ChatGPT) & Code-Prüfung (Antigravity / Gemini)

Branch: `grafik-chatgpt` (PR #16)
Startzeit: 2026-12-13 01:56
Zuletzt aktualisiert: 2026-12-13 02:05

---

## Stash vor Start
- Vor dem Wechsel von `v0.4-dev` auf `grafik-chatgpt` lagen 101 geänderte Screenshot-Dateien (`docs/screenshots/...`) im Arbeitsverzeichnis.
- Gesichert als `git stash push -m "vor-antigravity 2026-12-13"` (nicht verworfen).
- Zwei ungetrackte Dateien (`docs/screenshots/v0.3/multitouch-iphone-16.png`, `docs/screenshots/v0.3/multitouch-oneplus-8t.png`) blieben unberührt und werden nicht committet.

---

## Etappen-Übersicht

| Etappe | Status | Notiz |
|---|---|---|
| 1. Sicher starten & Baseline | läuft | Branch ausgecheckt, `npm ci` (15s), Chromium installiert, `npm test` (630/630 grün), `npm run build` (grün), Baseline `npm run test:e2e` läuft im Hintergrund (18/117 bisher alle grün). |
| 2. Vorhandene Waffen-Blätter einbauen | wartet auf Baseline | Alle 5 Basis-Blätter + alle 5 Royal-Blätter liegen bereits fertig in `asset-inbox/chatgpt/sheets/`. Skripte (`build.py` Windows `npx.cmd`, `slice.py` ohne `numpy` nur mit Pillow) und `weaponUri` in `src/ui/html.ts` werden danach angepasst. |
| 3. Code-Prüfung & Bugfixes | Lektüre abgeschlossen | Alle 11 Bereiche systematisch gelesen; 15 Befunde in `docs/pruefung-gemini/BEFUNDE.md` erfasst. Behebung & Tests folgen nach Etappe 2. |
| 4. Neue ChatGPT-Blätter einbauen | läuft parallel | Claude-Sitzung hat um 02:04 alle 5 Royal-Waffen fertiggestellt und arbeitet an `lobby-door`. |
| 5. Lobby-Kacheln & Passive-Slot | geplant | Passive-Slot-Lösung bereits analysiert (Konsole/Halterung bei `imageKeep`). Lobby-Kacheln werden geprüft, sobald geliefert. |
| 6. Gesamtprüfung (ab spätestens 09:15) | offen | Alle 3 Geräte, Screenshots nach `docs/screenshots/chatgpt/`, Stilbruch-Prüfung, Perf-Test, volle Test-Suite. |
| 7. Doku, PR 16 & Bericht | offen | `GRAFIK-AUSTAUSCHEN.md`, `PROMPTS.md`, `ENTSCHEIDUNGEN.md`, `UEBERGABE.md`, `BERICHT.md`, PR-16-Text (kein Merge). |

---

## Stand der ChatGPT-Blätter

| Blatt | Claude-Status (`BILDER-STATUS.md`) | Eingebaut | Notiz |
|---|---|---|---|
| `weapons-damage` | fertig (vorab) | noch nicht | bereit für Etappe 2 |
| `weapons-slow` | fertig (vorab) | noch nicht | bereit für Etappe 2 |
| `weapons-support` | fertig (vorab) | noch nicht | bereit für Etappe 2 |
| `weapons-passive` | fertig (vorab) | noch nicht | bereit für Etappe 2 |
| `weapons-gate` | fertig (vorab) | noch nicht | bereit für Etappe 2 |
| `weapons-damage-royal` | fertig | noch nicht | bereit für Etappe 2 |
| `weapons-slow-royal` | fertig | noch nicht | bereit für Etappe 2 |
| `weapons-support-royal` | fertig | noch nicht | bereit für Etappe 2 |
| `weapons-passive-royal` | fertig | noch nicht | bereit für Etappe 2 |
| `weapons-gate-royal` | fertig | noch nicht | bereit für Etappe 2 |
| `lobby-door` | in Arbeit | noch nicht | |
| `lobby-window` | offen | noch nicht | |
| `lobby-cauldron` | offen | noch nicht | |
| `lobby-maptable` | offen | noch nicht | |
| `lobby-cooptable` | offen | noch nicht | |
| `lobby-endlesstable` | offen | noch nicht | |
| `lobby-props-a/b/c` | offen | noch nicht | |
| `props-shots-a/b` | offen | noch nicht | |
| `props-ui-a/b` | offen | noch nicht | |
| `props-eagle` | offen | noch nicht | |
| `lobby-tile-wall/floor/ceiling` | offen | noch nicht | Zusatz, Nahtlos-Prüfung in Etappe 5 |

---

## Nächster Schritt
1. Abschluss der Baseline `npm run test:e2e` abwarten und Ergebnis notieren.
2. `scripts/chatgpt/build.py` (Windows `npx.cmd` + lange Arg-Liste absichern) und `scripts/chatgpt/slice.py` (ohne `numpy`, reines Pillow) anpassen und committen.
3. `build.py` für alle fertigen Blätter laufen lassen, `weaponUri` in `src/ui/html.ts` auf `ASSET_OVERRIDES` umstellen, Kontaktblatt & Spiel-Screenshots prüfen, Tests laufen lassen, committen.
4. Echte Fehler aus `docs/pruefung-gemini/BEFUNDE.md` mit Regressionstests beheben.
