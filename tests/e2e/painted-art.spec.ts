import { expect, test, type Page } from '@playwright/test';
import { LAND_NAMES } from '../../src/art/registry';
import { CASTLE_ART_TIERS } from '../../src/art/castle/tiers';
import { DEVICES, LAPTOP, openGame, startEndless } from './helpers';

/**
 * The painted art (docs/GRAFIK-AUSTAUSCHEN.md, section 7): every landscape with its painted strips
 * and every painted keep stage, with all five slots filled. Checks that the keep and the strips really
 * come from their image files, that the painted door stands in for the gate picture, and takes the
 * pictures for the pull request and the documents.
 */

// JPEG, so that the pictures stay small in the repository.
const OUT = 'docs/screenshots/chatgpt';
const SLOTS_FILLED: Record<number, string> = { 0: 'wheel', 1: 'stomper', 2: 'mortar', 3: 'comet', 4: 'bolter' };

async function stage(page: Page, land: string, share: number, night: boolean, cracked = false) {
  await page.evaluate(([l, k, n, slots, c]) => {
    const sim = (window as any).__fondue.session.sim;
    const s = sim.s;
    const meta = s.meta;
    s.spawnQueue = [];
    s.enemies = [];
    s.projectiles = [];
    sim.freezeWaves();
    s.wave = Math.floor((k as number) * 8) + 1;
    meta.wave = { ...meta.wave, landscape: l, night: n };
    for (const [i, id] of Object.entries(slots as Record<string, string>)) {
      meta.rules.slotsOpen[Number(i)] = true;
      meta.loadout.slotWeapon[Number(i)] = id;
      meta.loadout.weaponTier[id] = meta.loadout.weaponTier[id] ?? 1;
    }
    s.cooldowns = s.cooldowns.map(() => 0);
    s.gateHp = c ? s.gateMax * 0.2 : s.gateMax;
    if (sim.setTuning) sim.setTuning({ ...sim.tuning, walkSpeed: 0.0001 });
    for (const x of [236, 330, 470, 640]) sim.spawnEnemy('grunt', x);
    meta.rev++;
  }, [land, share, night, SLOTS_FILLED, cracked] as const);
}

async function show(page: Page, tier: number, land: string) {
  await page.evaluate((t) => { (window as any).__fondue.scene.castle.previewTier = t; }, tier);
  await page.waitForFunction(([t, l]) => {
    const a = (window as any).__fondue;
    return a.scene.castle.keep.texture.key === `prop:keep${(t as number) - 1}` && a.scene.bg.shown === l;
  }, [tier, land] as const, { timeout: 90_000 });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));
}

test('laptop: every painted keep stage in every painted landscape', async ({ browser }) => {
  test.setTimeout(420_000);
  const { context, page, errors } = await openGame(browser, LAPTOP, '?menu=1&seed=51');
  await startEndless(page);
  await page.addStyleTag({ content: '#enemyPopup, .enemy-popup, .toast { display: none !important; }' });
  for (const land of LAND_NAMES) {
    await stage(page, land, 0.2, false);
    for (let t = 1; t <= CASTLE_ART_TIERS; t++) {
      await show(page, t, land);
      const state = await page.evaluate(() => {
        const c = (window as any).__fondue.scene.castle;
        return { imageKeep: c.imageKeep, gate: c.gate.visible, glow: c.glow.alpha, weather: c.weather.visible };
      });
      expect(state, `${land} tier ${t}`).toEqual({ imageKeep: true, gate: false, glow: 0, weather: false });
      if (t === 1 || t === 7 || (t === 4 && land === 'meadow')) await page.screenshot({ path: `${OUT}/${land}-day-tier${t}.jpg`, quality: 82 });
    }
  }
  // Dusk and night with a battered gate: the cracks sit on the painted door.
  for (const [land, name, share, night] of [['canyon', 'dusk', 0.75, false], ['marsh', 'night', 0.95, true], ['snowpine', 'night', 0.95, true]] as const) {
    await stage(page, land, share, night, true);
    await show(page, 5, land);
    expect(await page.evaluate(() => (window as any).__fondue.scene.castle.cracks.visible)).toBe(true);
    await page.screenshot({ path: `${OUT}/${land}-${name}-tier5-cracked.jpg`, quality: 82 });
  }
  expect(errors).toEqual([]);
  await context.close();
});

for (const d of DEVICES.filter((x) => x !== LAPTOP)) {
  test(`${d.name}: the painted keep keeps every slot on screen`, async ({ browser }) => {
    test.setTimeout(300_000);
    const { context, page, errors } = await openGame(browser, d, '?menu=1&seed=51');
    await startEndless(page);
    await page.addStyleTag({ content: '#enemyPopup, .enemy-popup, .toast { display: none !important; }' });
    await stage(page, 'meadow', 0.2, false);
    for (const t of [1, 7]) {
      await show(page, t, 'meadow');
      for (let i = 0; i < 5; i++) {
        const c = await page.evaluate((n) => (window as any).__fondue.scene.slotCss(n) as { x: number; y: number }, i);
        expect(c.x, `tier ${t} slot ${i}`).toBeGreaterThanOrEqual(0);
        expect(c.y, `tier ${t} slot ${i}`).toBeLessThanOrEqual(d.height);
      }
      if (t === 7) await page.screenshot({ path: `${OUT}/${d.name}-meadow-tier${t}.jpg`, quality: 82 });
    }
    expect(errors).toEqual([]);
    await context.close();
  });
}
