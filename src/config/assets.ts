/**
 * Swaps single pieces of art for image files (PNG or WebP) without touching game logic or scenes.
 *
 * How to use it:
 * 1. Look up the asset's name, size and anchor in docs/GRAFIK-AUSTAUSCHEN.md (e.g. `rig:grunt:body`).
 * 2. Put the image into `public/assets/`, e.g. `public/assets/grunt-body.png`. Vite serves `public/`
 *    as it is, in development and in the built game.
 * 3. Add a line below: `'rig:grunt:body': assetUrl('grunt-body.png'),`
 *
 * Always build the URL with `assetUrl`: it starts at `import.meta.env.BASE_URL`, so the file is also
 * found on GitHub Pages, where the game lives under `/fondue/`.
 *
 * The image is drawn into the same box as the built-in art (width x height in world pixels), and the
 * anchor stays where it was. If the file cannot be loaded, the game warns in the console and shows
 * the built-in art instead.
 *
 * For a quick try without editing this file, add `?asset=<name>=<url>` to the address (may be given
 * several times), e.g. `?asset=rig:grunt:body=/assets/grunt-body.png`.
 */

import { CHATGPT_ART } from './chatgptArt';

/** URL of a file in `public/assets/`, correct under any base path. */
// Outside Vite (Playwright specs and scripts under plain Node import the asset directory) there is no
// import.meta.env; the root path stands in there.
export const assetUrl = (file: string): string => `${import.meta.env?.BASE_URL ?? '/'}assets/${file}`;

/** Asset name -> URL of the image shown instead of the built-in art (docs/GRAFIK-AUSTAUSCHEN.md, section 7). */
export const ASSET_OVERRIDES: Record<string, string> = {
  // ChatGPT art (Dec 2026): coin, cheese, weapon icons, the seven keep stages and the landscape strips.
  // Files live in public/assets/chatgpt/ (WebP). Figures (rig:*) keep their built-in art.
  'prop:coin': assetUrl('chatgpt/coin.webp'),
  'prop:cheese': assetUrl('chatgpt/cheese.webp'),
  'prop:iconWheel': assetUrl('chatgpt/iconWheel.webp'),
  'prop:iconStomper': assetUrl('chatgpt/iconStomper.webp'),
  'prop:iconComet': assetUrl('chatgpt/iconComet.webp'),
  'prop:iconMortar': assetUrl('chatgpt/iconMortar.webp'),
  'prop:iconFrost': assetUrl('chatgpt/iconFrost.webp'),
  'prop:iconBellows': assetUrl('chatgpt/iconBellows.webp'),
  'prop:iconBolter': assetUrl('chatgpt/iconBolter.webp'),
  'prop:keep0': assetUrl('chatgpt/keep0.webp'),
  'prop:keep1': assetUrl('chatgpt/keep1.webp'),
  'prop:keep2': assetUrl('chatgpt/keep2.webp'),
  'prop:keep3': assetUrl('chatgpt/keep3.webp'),
  'prop:keep4': assetUrl('chatgpt/keep4.webp'),
  'prop:keep5': assetUrl('chatgpt/keep5.webp'),
  'prop:keep6': assetUrl('chatgpt/keep6.webp'),
  'land:meadow:far': assetUrl('chatgpt/meadow-far.webp'),
  'land:meadow:mid': assetUrl('chatgpt/meadow-mid.webp'),
  'land:meadow:near': assetUrl('chatgpt/meadow-near.webp'),
  'land:canyon:far': assetUrl('chatgpt/canyon-far.webp'),
  'land:canyon:mid': assetUrl('chatgpt/canyon-mid.webp'),
  'land:canyon:near': assetUrl('chatgpt/canyon-near.webp'),
  'land:marsh:far': assetUrl('chatgpt/marsh-far.webp'),
  'land:marsh:mid': assetUrl('chatgpt/marsh-mid.webp'),
  'land:marsh:near': assetUrl('chatgpt/marsh-near.webp'),
  'land:snowpine:far': assetUrl('chatgpt/snowpine-far.webp'),
  'land:snowpine:mid': assetUrl('chatgpt/snowpine-mid.webp'),
  'land:snowpine:near': assetUrl('chatgpt/snowpine-near.webp'),
  // Weapons, lobby and props, cut from ChatGPT sheets by scripts/chatgpt/build.py.
  ...Object.fromEntries(Object.entries(CHATGPT_ART).map(([name, file]) => [name, assetUrl(`chatgpt/${file}`)])),
};
