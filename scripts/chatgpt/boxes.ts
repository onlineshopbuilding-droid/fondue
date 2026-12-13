/**
 * Measures where the built-in picture of each asset sits inside its texture, so a painted
 * replacement can be fitted into the same spot (same size, same feet). Usage:
 *   npx vite-node scripts/chatgpt/boxes.ts <out.json> <name> [<name> ...]
 * Writes { name: { w, h, box: [x0, y0, x1, y1] } } in texture pixels (world size x TEX_SCALE 2;
 * lobby walls, floors and ceilings are not measured). Uses Playwright's Chromium.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { buildAssets } from '../../src/art/registry';

const SCALE = 2;
const [out, ...rawArgs] = process.argv.slice(2);
const names = rawArgs.flatMap((arg) =>
  arg.startsWith('@') ? readFileSync(arg.slice(1), 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean) : [arg],
);
const existing: Record<string, { w: number; h: number; box: number[] }> = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {};
const assets = buildAssets();
const missing = names.filter((n) => !existing[n]);
const list = missing.map((n) => {
  const a = assets[n];
  if (!a) throw new Error(`unknown asset ${n}`);
  return { name: n, w: a.art.w * SCALE, h: a.art.h * SCALE, svg: a.art.svg };
});

if (list.length > 0) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const measured = await page.evaluate(async (items) => {
    const res: Record<string, { w: number; h: number; box: number[] }> = {};
    for (const it of items) {
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(it.svg)}`;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = it.w; c.height = it.h;
      const g = c.getContext('2d')!;
      g.drawImage(img, 0, 0, it.w, it.h);
      const d = g.getImageData(0, 0, it.w, it.h).data;
      let x0 = it.w, y0 = it.h, x1 = -1, y1 = -1;
      for (let y = 0; y < it.h; y++) for (let x = 0; x < it.w; x++) {
        if (d[(y * it.w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      res[it.name] = { w: it.w, h: it.h, box: [x0, y0, x1 + 1, y1 + 1] };
    }
    return res;
  }, list);
  await browser.close();
  Object.assign(existing, measured);
}
writeFileSync(out, JSON.stringify(existing, null, 1));
console.log(`${Object.keys(existing).length} boxes (${list.length} measured) -> ${out}`);
