# Übergabe: ganzes Spiel im ChatGPT-Stil (Stand 07.12.2026, 23:05)

Angehalten auf Tims Wunsch (Usage für eine andere Session). So geht es weiter.

## Was fertig ist

- PR 16 (Branch `grafik-chatgpt`): gemalte Burg 0-6, Landschaften, Münze, Käse, Waffen-Icons (läuft, getestet).
- Vorlagen für ChatGPT in `docs/grafik/vorlagen/`: 5 Waffen-Blätter (`waffen-*.jpg`), Lobby
  (`lobby-door/window/cauldron/maptable/cooptable/endlesstable/props-a/b/c.jpg`),
  Spiel-Requisiten (`props-shots-a/b`, `props-ui-a/b`, `props-eagle.jpg`).
- Skripte in `scripts/chatgpt/`:
  - `sheet.ts` + `compose.py`: Vorlagen-Blatt bauen (alte SVGs + Stilstreifen oben).
  - `manifest.py`: welches Blatt welche Objekte enthält und welches Asset sie ersetzen.
  - `slice.py`: Blatt in Einzelobjekte schneiden (getestet: alle 25 Waffen sauber getrennt).
  - `boxes.ts`: misst, wo die eingebaute Grafik in ihrer Textur sitzt.
  - `build.py`: schneidet, passt jedes Bild in genau diese Stelle ein (Größe, Füße), speichert WebP
    unter `public/assets/chatgpt/<gruppe>/` und schreibt `src/config/chatgptArt.ts`
    (wird in `ASSET_OVERRIDES` eingelesen; im Moment leer).
- `docs/grafik/PROMPTS.md`: Ablauf und Prompts.

## Bilder auf Tims Laptop

`Documents\Fondue\asset-inbox\chatgpt\sheets\`: `weapons-damage/slow/support/passive/gate.png`
(fertig, gut). In ChatGPT (Chat "Create Sprite Sheet") lief zuletzt noch `weapons-gate-royal`
(Gold-Version der Tor-Waffen); falls fertig: als `fondue-weapons-gate-royal.png` herunterladen.

## Nächste Schritte

1. Blätter nach `/tmp/inbox/sheets/` holen, `python3 scripts/chatgpt/build.py /tmp/inbox`
   (dauert einige Minuten, `boxes.ts` misst 175 Waffenbilder; im Hintergrund laufen lassen).
2. Ergebnis ansehen (Kontaktblatt der WebPs), Unit-Tests + `tests/e2e/painted-art.spec.ts`, Screenshots.
3. Royal-Blätter für die anderen 4 Slots (Prompt "fully upgraded royal version" in PROMPTS.md
   ergänzen), dann Lobby-Blätter, dann Requisiten. Reihenfolge der Objekte: siehe `manifest.py`.
4. Doku: GRAFIK-AUSTAUSCHEN Abschnitt 7 + ENTSCHEIDUNGEN, PR-16-Text, Vorschau-Artefakt neu.

Offen zu entscheiden: Wand/Boden/Decke der Lobby sind Kacheln, die wiederholt werden; gemalt
nur mit nahtlosen Texturen sinnvoll (noch nicht angefangen).
