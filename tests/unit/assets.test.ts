import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { RIGS } from '../../src/art/characters';
import { CLOUDS, LANDSCAPE_ART } from '../../src/art/landscapes';
import { PROPS } from '../../src/art/props';
import { LOBBY_ART, LOBBY_HALL_ART, lobbyKey } from '../../src/art/lobby';
import {
  ASSETS, applyOverrides, assetsOfGroup, buildAssets, cloudKey, landscapeKey, listAssets, parseAssetParams, partKey, propKey, weaponKey,
} from '../../src/art/registry';
import { MAX_TIER, WEAPONS } from '../../src/config/weapons';
import { WEAPON_ART_BY_SLOT, WEAPON_ART_IDS, WEAPON_ART_TIERS, weaponArt } from '../../src/art/weapons';
import { ASSET_OVERRIDES } from '../../src/config/assets';
import { propUri, weaponUri } from '../../src/ui/html';
import { assetTables, DOC, withTables } from '../../scripts/list-assets';

/** Every texture name the game asks for, built from the art sources themselves. */
function expectedNames(): string[] {
  const names: string[] = [];
  for (const [rig, { parts }] of Object.entries(RIGS)) for (const part of parts) names.push(partKey(rig, part.name));
  for (const name of Object.keys(PROPS)) names.push(propKey(name));
  for (const id of WEAPON_ART_IDS) for (let tier = 1; tier <= WEAPON_ART_TIERS; tier++) names.push(weaponKey(id, tier));
  for (const land of Object.keys(LANDSCAPE_ART)) for (const layer of ['far', 'mid', 'near', 'ground']) names.push(landscapeKey(land, layer));
  CLOUDS.forEach((_, i) => names.push(cloudKey(i)));
  for (const name of Object.keys(LOBBY_ART)) names.push(lobbyKey(name));
  for (const name of Object.keys(LOBBY_HALL_ART)) names.push(lobbyKey(name));
  return names;
}

describe('asset directory', () => {
  it('holds every figure part, prop, weapon tier, landscape layer and cloud under its texture name', () => {
    const expected = expectedNames();
    expect(expected.length).toBeGreaterThan(150);
    expect(Object.keys(ASSETS).sort()).toEqual([...expected].sort());
    for (const [name, entry] of Object.entries(ASSETS)) expect(entry.name).toBe(name);
  });

  it('has no name twice', () => {
    const expected = expectedNames();
    expect(new Set(expected).size).toBe(expected.length);
    const names = listAssets().map((a) => a.name);
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBe(expected.length);
  });

  it('gives every asset a size, a scale, an anchor and its picture', () => {
    for (const a of listAssets()) {
      expect(a.art.w, a.name).toBeGreaterThan(0);
      expect(a.art.h, a.name).toBeGreaterThan(0);
      expect(a.scale, a.name).toBeGreaterThan(0);
      expect(Number.isFinite(a.art.px) && Number.isFinite(a.art.py), a.name).toBe(true);
      expect(a.art.svg.startsWith('<svg'), a.name).toBe(true);
    }
  });

  it('points at the very art objects of the sources and describes the joints of figure parts', () => {
    // The directory before overrides holds the very source objects; ASSETS adds only the image URL.
    const plain = buildAssets();
    expect(plain[propKey('coin')].art).toBe(PROPS.coin);
    expect(plain[landscapeKey('marsh', 'near')].art).toBe(LANDSCAPE_ART.marsh.near);
    expect(ASSETS[propKey('coin')].art).toEqual({ ...PROPS.coin, image: ASSET_OVERRIDES[propKey('coin')] });
    expect(ASSETS[landscapeKey('marsh', 'near')].art).toEqual({ ...LANDSCAPE_ART.marsh.near, image: ASSET_OVERRIDES[landscapeKey('marsh', 'near')] });
    const body = RIGS.grunt.parts.find((p) => p.name === 'body')!;
    expect(ASSETS['rig:grunt:body']).toMatchObject({ kind: 'rigPart', group: 'boot', scale: 2, joint: { x: body.x, y: body.y, anim: body.anim } });
    expect(ASSETS['rig:grunt:body'].art).toBe(body.art);
    for (const a of listAssets()) expect(a.joint !== undefined, a.name).toBe(a.kind === 'rigPart');
  });

  it('sorts assets into the loading groups', () => {
    expect(ASSETS['prop:coin'].group).toBe('boot');
    expect(ASSETS['prop:keep0'].group).toBe('boot');
    expect(ASSETS['prop:keep3'].group).toBe('keepStages');
    expect(ASSETS['prop:keepGlow1'].group).toBe('keepStages');
    expect(ASSETS['prop:foot_marsh'].group).toBe('marsh');
    expect(ASSETS['prop:keepWeather_snowpine_2'].group).toBe('snowpine');
    expect(ASSETS['land:canyon:far'].group).toBe('canyon');
    expect(ASSETS['cloud:0'].group).toBe('boot');
    // The lobby's pictures of each castle tier are made when that hall is first shown.
    expect(ASSETS['lobby:king'].group).toBe('boot');
    expect(ASSETS['lobby:wall3'].group).toBe('lobbyHalls');
    expect(ASSETS['lobby:mapTable7'].group).toBe('lobbyHalls');
    // Weapons: tier 1 is there before the first market, the higher tiers load in the background.
    expect(ASSETS['weapon:wheel:1'].group).toBe('boot');
    expect(ASSETS['weapon:wheel:5'].group).toBe('weaponTiers');
    expect(ASSETS['weapon:log:7'].group).toBe('weaponTiers');
    // A landscape's strips are made first, then its props; every asset is in exactly one group.
    expect(assetsOfGroup('meadow').slice(0, 4).map((a) => a.name)).toEqual(['land:meadow:far', 'land:meadow:mid', 'land:meadow:near', 'land:meadow:ground']);
    const grouped = (['boot', 'keepStages', 'weaponTiers', 'lobbyHalls', 'meadow', 'canyon', 'marsh', 'snowpine'] as const).flatMap((g) => assetsOfGroup(g));
    expect(grouped.length).toBe(listAssets().length);
  });

  it('has a picture for every weapon of the game at every tier it can reach', () => {
    for (const w of WEAPONS) for (let tier = 1; tier <= MAX_TIER; tier++) expect(ASSETS[weaponKey(w.id, tier)], `${w.id} ${tier}`).toBeDefined();
  });

  it('draws 25 weapons, five per slot, in seven tiers that all look different and use no masks or filters', () => {
    expect(WEAPON_ART_TIERS).toBe(7);
    expect(WEAPON_ART_IDS.length).toBe(25);
    expect(new Set(WEAPON_ART_IDS).size).toBe(25);
    for (const ids of Object.values(WEAPON_ART_BY_SLOT)) expect(ids.length).toBe(5);
    for (const id of ['snowdrift', 'cowbell', 'helper', 'grip', 'mender', 'catapult', 'hive', 'cascade', 'log']) expect(WEAPON_ART_IDS).toContain(id);
    // Ids are made fresh for every picture and every tier is drawn a little bigger, so compare the
    // pictures without ids and without the overall scale: each tier must change what is drawn.
    const plain = (svg: string) => svg.replace(/\b(id="|url\(#)[a-z]+[0-9a-z]*/g, '$1').replace(/scale\([0-9.]+\)/g, '');
    for (const id of WEAPON_ART_IDS) {
      const pics = new Set<string>();
      for (let tier = 1; tier <= WEAPON_ART_TIERS; tier++) {
        const svg = ASSETS[weaponKey(id, tier)].art.svg;
        expect(svg, `${id} ${tier}`).not.toMatch(/<mask|<filter/);
        pics.add(plain(svg));
      }
      expect(pics.size, id).toBe(WEAPON_ART_TIERS);
    }
    // Higher tiers draw more parts: tier 4 more than tier 1, tier 7 the most.
    for (const id of WEAPON_ART_IDS) {
      const len = (tier: number) => weaponArt(id, tier).svg.length;
      expect(len(4), id).toBeGreaterThan(len(1));
      for (let tier = 1; tier < WEAPON_ART_TIERS; tier++) expect(len(WEAPON_ART_TIERS), `${id} ${tier}`).toBeGreaterThan(len(tier));
    }
    // Tiers outside 1 to 7 fall back to the nearest one; an unknown id gets a placeholder.
    expect(weaponArt('wheel', 9).svg.length).toBe(weaponArt('wheel', 7).svg.length);
    expect(weaponArt('noSuchWeapon', 3).svg.startsWith('<svg')).toBe(true);
  });

  it('ships the painted art as overrides: known names, files that exist, figures stay built-in', () => {
    // Since the ChatGPT art (Dec 2026) the game shows image files for coin, cheese, weapon icons,
    // keep stages and landscape strips (docs/GRAFIK-AUSTAUSCHEN.md, section 7).
    const names = Object.keys(ASSET_OVERRIDES);
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(ASSETS[name], name).toBeDefined();
      expect(name.startsWith('rig:'), name).toBe(false);
      const url = ASSET_OVERRIDES[name];
      expect(url.startsWith(import.meta.env.BASE_URL + 'assets/'), name).toBe(true);
      // The file is served from public/ and must be in the repository.
      expect(() => readFileSync(new URL(`../../public/${url.slice(import.meta.env.BASE_URL.length)}`, import.meta.url)), name).not.toThrow();
    }
    // Every keep stage and every painted landscape layer comes as a whole set, never half and half.
    const keeps = names.filter((n) => /^prop:keep\d$/.test(n));
    expect(keeps.length === 0 || keeps.length === 7).toBe(true);
    // Only overridden names carry an image.
    for (const a of listAssets()) expect(a.art.image, a.name).toBe(ASSET_OVERRIDES[a.name]);
    // Screen helpers serve painted overrides for both props and weapons (normal and royal tiers).
    expect(propUri('coin')).toBe(ASSET_OVERRIDES['prop:coin']);
    expect(weaponUri('wheel', 1)).toBe(ASSET_OVERRIDES['weapon:wheel:1']);
    expect(weaponUri('wheel', 4)).toBe(ASSET_OVERRIDES['weapon:wheel:4']);
    expect(weaponUri('wheel', 9)).toBe(ASSET_OVERRIDES['weapon:wheel:7']);
  });

  it('an override sets the image and leaves size, anchor, SVG and the source art alone', () => {
    const assets = buildAssets();
    const before = { ...assets['rig:grunt:body'].art };
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    applyOverrides(assets, { 'rig:grunt:body': '/assets/grunt-body.png', 'prop:noSuchThing': '/assets/x.png' });
    expect(assets['rig:grunt:body'].art).toEqual({ ...before, image: '/assets/grunt-body.png' });
    expect(assets['rig:grunt:head'].art.image).toBeUndefined();
    expect(RIGS.grunt.parts.find((p) => p.name === 'body')!.art.image).toBeUndefined();
    expect(assets['prop:noSuchThing']).toBeUndefined();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0][0])).toContain('prop:noSuchThing');
    warn.mockRestore();
  });

  it('reads overrides from the address, also several and with "=" inside the URL', () => {
    const data = 'data:image/png;base64,AAAA+/8=';
    const search = `?seed=4&asset=${encodeURIComponent(`rig:grunt:body=${data}`)}&asset=prop:coin=/assets/coin.webp?v=2&asset=broken`;
    expect(parseAssetParams(search)).toEqual({ 'rig:grunt:body': data, 'prop:coin': '/assets/coin.webp?v=2' });
    expect(parseAssetParams('')).toEqual({});
  });

  it('docs/GRAFIK-AUSTAUSCHEN.md lists the assets as they are now (run: node scripts/list-assets.ts)', () => {
    const doc = readFileSync(DOC, 'utf8').replace(/\r\n/g, '\n');
    expect(withTables(doc, assetTables(listAssets()))).toBe(doc);
    for (const a of listAssets()) expect(doc, a.name).toContain(`\`${a.name}\``);
  });
});
