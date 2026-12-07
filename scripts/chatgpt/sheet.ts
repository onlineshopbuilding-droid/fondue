/**
 * Writes an HTML contact sheet of built-in art, as a reference to show ChatGPT what each picture
 * must contain (docs/GRAFIK-CHATGPT.md). Usage:
 *   npx vite-node scripts/chatgpt/sheet.ts <out.html> <pattern> [<pattern> ...]
 * A pattern is an asset name with `*` as wildcard, e.g. `weapon:*:1` or `lobby:wall1`.
 * The sheet always shows the built-in SVG, never an override, so it shows what the game meant.
 */
import { writeFileSync } from 'node:fs';
import { buildAssets } from '../../src/art/registry';

const [out, ...patterns] = process.argv.slice(2);
if (!out || patterns.length === 0) {
  console.error('usage: npx vite-node scripts/chatgpt/sheet.ts <out.html> <pattern> [...]');
  process.exit(1);
}
const match = (p: string) => new RegExp(`^${p.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`);
const res = patterns.map(match);
const assets = Object.values(buildAssets()).filter((a) => res.some((r) => r.test(a.name)));
const cells = assets.map((a) => {
  const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(a.art.svg)}`;
  const s = Math.min(1, 220 / Math.max(a.art.w, a.art.h)) * 1.4;
  return `<figure><img src="${uri}" width="${Math.round(a.art.w * s)}" height="${Math.round(a.art.h * s)}"><figcaption>${a.name.replace(/^(prop|weapon|lobby):/, '').replace(/:1$/, '')}</figcaption></figure>`;
}).join('\n');
writeFileSync(out, `<!doctype html><meta charset="utf-8"><style>
body{margin:0;padding:16px;background:#e8e2d4;font:600 15px/1.2 sans-serif;display:flex;flex-wrap:wrap;gap:14px;align-items:flex-end}
figure{margin:0;padding:8px;background:#fff;border-radius:8px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px}
</style>${cells}`);
console.log(`${assets.length} assets -> ${out}`);
