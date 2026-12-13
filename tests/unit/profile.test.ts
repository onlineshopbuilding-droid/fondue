import { describe, expect, it, vi } from 'vitest';
import { defaultFlags } from '../../src/config/flags';
import { TUNING_DEFAULT } from '../../src/config/tuning';
import {
  MemoryProfileStore, PROFILE_KEY, PROFILE_VERSION, Profile, STORAGE_PREFIX, V3_PROFILE_KEY, V4_PROFILE_KEY,
  type ProfileStore, type ScoreEntry,
} from '../../src/profile';
import { addCrests, addGold } from '../../src/modes/progress';

const LEGACY_SETTINGS = JSON.stringify({
  name: 'Tim',
  difficulty: 'hard',
  musicVolume: 0.2,
  sfxVolume: 0.4,
  muted: true,
  relayAddress: 'wss://relay.example',
  tuning: { gravity: 2000, knockOthers: true },
  flags: { dayEnd: 'retreat', cauldron: 'back', unknown: 'x' },
});

function score(points: number, extra: Partial<ScoreEntry> = {}): ScoreEntry {
  return { names: 'Tim', coop: false, wave: 3, score: points, kills: 10, difficulty: 'medium', date: '2026-11-11', ...extra };
}

const LEGACY_SCORES = JSON.stringify([score(500), score(900, { coop: true, names: 'Tim & Lenny' })]);

function storedProfile(store: MemoryProfileStore) {
  return JSON.parse(store.entries.get(PROFILE_KEY) ?? 'null');
}

function brokenKeys(store: MemoryProfileStore): string[] {
  return [...store.entries.keys()].filter((key) => key.startsWith(`${PROFILE_KEY}.broken.`));
}

describe('Profile: loading and saving', () => {
  it('starts fresh when nothing is stored', async () => {
    const store = new MemoryProfileStore();
    const profile = await Profile.load(store);
    const data = profile.data;
    expect(data.version).toBe(PROFILE_VERSION);
    expect(data.profileId.length).toBeGreaterThan(8);
    expect(data.name).toBe('');
    expect(data.format).toBe('fondue-profile');
    expect(data.wallet).toEqual({ cheese: 0, gold: 0, crests: 0 });
    expect(data.earned).toEqual({ cheese: 0, gold: 0, crests: 0 });
    expect(data.keep).toEqual({ castleTier: 1, handTier: 1, stations: { cauldron: 0, perch: 0 }, weapons: {}, loadout: [null, null, null, null, null] });
    expect(data.seen).toEqual({ tutorial: false, enemies: [], tips: [], slotIntros: [], v3Notice: false });
    expect(data.cheats).toEqual({ used: false, log: [] });
    expect(data.worlds).toEqual({});
    expect(data.pendingRun).toBeNull();
    expect(data.settings.tuning).toEqual(TUNING_DEFAULT);
    expect(data.settings.flags).toEqual(defaultFlags());
    expect(storedProfile(store).profileId).toBe(data.profileId);
  });

  it('saves changes and loads them again', async () => {
    const store = new MemoryProfileStore();
    const first = await Profile.load(store);
    first.setName('Lenny');
    addGold(first, 7);
    first.setWeaponTier('crossbow', 3);
    first.markLevelDone('fondue', 2);
    first.setPendingRun({ level: 3, seed: 42 });
    await first.flush();

    const second = await Profile.load(store);
    expect(second.data).toEqual(first.data);
    expect(second.data.name).toBe('Lenny');
    expect(second.weaponTier('crossbow')).toBe(3);
    expect(second.isLevelDone('fondue', 2)).toBe(true);
    expect(second.data.pendingRun).toEqual({ level: 3, seed: 42 });
  });

  it('writes once for several changes in the same tick', async () => {
    const store = new MemoryProfileStore();
    const profile = await Profile.load(store);
    const before = store.writeCount;
    profile.setName('Tim');
    addGold(profile, 3);
    profile.markSlotIntroSeen(1);
    profile.markTutorialDone();
    expect(store.writeCount).toBe(before);
    await profile.flush();
    expect(store.writeCount).toBe(before + 1);
    expect(storedProfile(store).wallet.gold).toBe(3);
  });

  it('saves a change that arrives while a write is running', async () => {
    const store = new MemoryProfileStore();
    const profile = await Profile.load(store);
    profile.setName('first');
    await Promise.resolve();
    profile.setName('second');
    await profile.flush();
    expect(storedProfile(store).name).toBe('second');
  });

  it('stamps updatedAt on a change', async () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
      const profile = await Profile.load(new MemoryProfileStore());
      const created = profile.data.updatedAt;
      vi.setSystemTime(new Date('2026-01-02T00:00:00Z'));
      addGold(profile, 1);
      expect(profile.data.updatedAt).not.toBe(created);
      expect(profile.data.updatedAt).toBe('2026-01-02T00:00:00.000Z');
      expect(profile.data.createdAt).toBe(created);
    } finally {
      vi.useRealTimers();
    }
  });

  it('tells listeners about changes until they unsubscribe', async () => {
    const profile = await Profile.load(new MemoryProfileStore());
    const seen: number[] = [];
    const stop = profile.onChange((data) => seen.push(data.wallet.gold));
    profile.onChange(() => { throw new Error('a broken listener'); });
    addGold(profile, 2);
    addGold(profile, 3);
    stop();
    addGold(profile, 4);
    expect(seen).toEqual([2, 5]);
  });
});

/** A store that writes down every key it is asked to read, write or remove. */
class RecordingStore extends MemoryProfileStore {
  readonly reads: string[] = [];
  readonly writes: string[] = [];
  readonly removes: string[] = [];

  override async read(key: string): Promise<string | null> {
    this.reads.push(key);
    return super.read(key);
  }

  override async write(key: string, value: string): Promise<void> {
    this.writes.push(key);
    return super.write(key, value);
  }

  override async remove(key: string): Promise<void> {
    this.removes.push(key);
    return super.remove(key);
  }

  touched(): string[] {
    return [...this.reads, ...this.writes, ...this.removes];
  }
}

describe('Profile: save data of earlier game versions', () => {
  // v0.2, v0.3, v0.4 and classic share one browser storage with v0.5. v0.5 only reads v0.4/v0.3 (import).
  /** Every touched key is v0.5's own, apart from reading the previous save once. */
  const ownOrV3Read = (store: RecordingStore) => {
    for (const key of [...store.writes, ...store.removes]) expect(key.startsWith(STORAGE_PREFIX)).toBe(true);
    for (const key of store.reads) expect(key.startsWith(STORAGE_PREFIX) || key === V4_PROFILE_KEY || key === V3_PROFILE_KEY).toBe(true);
  };
  const OLD_PROFILE = JSON.stringify({ version: 1, name: 'Tim', stars: 120, unlockedWeapons: ['crossbow'], handTier: 3 });
  const OLD: Record<string, string> = {
    'fondue.profile': OLD_PROFILE,
    'fondue.settings.v1': LEGACY_SETTINGS,
    'fondue.scores.v1': LEGACY_SCORES,
  };

  it('never reads them and leaves them byte for byte unchanged after load, change and save', async () => {
    const store = new RecordingStore(OLD);
    const profile = await Profile.load(store);
    expect(profile.data.name).toBe('');
    expect(profile.data.wallet.gold).toBe(0);
    expect(profile.data.worlds).toEqual({});

    profile.setName('Someone else');
    addGold(profile, 5);
    profile.addScore('fondue', score(5000));
    profile.updateSettings({ difficulty: 'easy', muted: true });
    await profile.flush();
    profile.reset();
    await profile.flush();

    // Loading once more must not reach the old keys either.
    const again = await Profile.load(store);
    expect(again.data.profileId).toBe(profile.data.profileId);

    for (const [key, value] of Object.entries(OLD)) expect(store.entries.get(key)).toBe(value);
    expect(store.reads).toContain(PROFILE_KEY);
    expect(store.writes).toContain(PROFILE_KEY);
    ownOrV3Read(store);
    for (const key of Object.keys(OLD)) expect(store.touched()).not.toContain(key);
  });

  it('sets a damaged v0.4 profile aside under a fondue.v4. key, still without touching old keys', async () => {
    const store = new RecordingStore({ ...OLD, [PROFILE_KEY]: '{oops' });
    const profile = await Profile.load(store);
    expect(profile.data.name).toBe('');
    for (const [key, value] of Object.entries(OLD)) expect(store.entries.get(key)).toBe(value);
    ownOrV3Read(store);
    for (const key of Object.keys(OLD)) expect(store.touched()).not.toContain(key);
    expect(brokenKeys(store)).toHaveLength(1);
  });
});

describe('Profile: damaged storage', () => {
  it.each([['broken JSON', '{"stars": 12, "name": '], ['a list', '[1,2,3]'], ['a bare value', '"hello"'], ['empty text', '']])(
    'sets %s aside and starts fresh',
    async (_label, text) => {
      const store = new MemoryProfileStore({ [PROFILE_KEY]: text });
      const profile = await Profile.load(store);
      expect(profile.data.wallet.gold).toBe(0);
      expect(profile.data.name).toBe('');
      const keys = brokenKeys(store);
      expect(keys).toHaveLength(1);
      expect(store.entries.get(keys[0])).toBe(text);
      expect(storedProfile(store).profileId).toBe(profile.data.profileId);
    },
  );

  it('keeps running when the storage refuses to write', async () => {
    const store = new MemoryProfileStore({}, { failWrites: true });
    const profile = await Profile.load(store);
    expect(profile.lastError).toBeInstanceOf(Error);
    addGold(profile, 5);
    await expect(profile.flush()).resolves.toBeUndefined();
    expect(profile.data.wallet.gold).toBe(5);
    expect(store.entries.has(PROFILE_KEY)).toBe(false);

    store.failWrites = false;
    addGold(profile, 1);
    await profile.flush();
    expect(profile.lastError).toBeNull();
    expect(storedProfile(store).wallet.gold).toBe(6);
  });

  it('survives a store that throws on every call', async () => {
    const hostile: ProfileStore = {
      read: () => { throw new Error('no read'); },
      write: () => { throw new Error('no write'); },
      remove: () => { throw new Error('no remove'); },
    };
    const profile = await Profile.load(hostile);
    profile.setName('Tim');
    await profile.flush();
    expect(profile.data.name).toBe('Tim');
    expect(profile.lastError).toBeInstanceOf(Error);
  });

  it('does not fail on a pending run that cannot be written as JSON', async () => {
    const store = new MemoryProfileStore();
    const profile = await Profile.load(store);
    const loop: Record<string, unknown> = {};
    loop.self = loop;
    profile.setPendingRun(loop);
    await profile.flush();
    expect(profile.lastError).toBeInstanceOf(Error);
    profile.clearPendingRun();
    await profile.flush();
    expect(profile.lastError).toBeNull();
    expect(storedProfile(store).pendingRun).toBeNull();
  });
});

describe('Profile: currencies and tiers', () => {
  it('adds gold and crests to the wallet and to the total ever earned', async () => {
    const profile = await Profile.load(new MemoryProfileStore());
    expect(addGold(profile, 10)).toBe(10);
    expect(addCrests(profile, 3)).toBe(3);
    expect(profile.data.wallet).toEqual({ cheese: 0, gold: 10, crests: 3 });
    expect(profile.data.earned).toEqual({ cheese: 0, gold: 10, crests: 3 });
  });

  it('ignores amounts that are no positive number', async () => {
    const profile = await Profile.load(new MemoryProfileStore());
    addGold(profile, 5);
    for (const bad of [-2, 0, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(addGold(profile, bad)).toBe(0);
      expect(addCrests(profile, bad)).toBe(0);
    }
    expect(profile.data.wallet.gold).toBe(5);
    expect(profile.data.earned.gold).toBe(5);
  });

  it('keeps weapon and hand tiers inside 1..7, and marks such cheats', async () => {
    const profile = await Profile.load(new MemoryProfileStore());
    expect(profile.weaponTier('never-owned')).toBe(1);
    expect(profile.hasWeapon('never-owned')).toBe(false);
    profile.setWeaponTier('crossbow', 4);
    expect(profile.weaponTier('crossbow')).toBe(4);
    profile.setWeaponTier('crossbow', 99);
    expect(profile.weaponTier('crossbow')).toBe(7);
    profile.setWeaponTier('crossbow', -1);
    expect(profile.weaponTier('crossbow')).toBe(1);
    profile.setHandTier(2);
    expect(profile.data.keep.handTier).toBe(2);
    profile.setHandTier(9);
    expect(profile.data.keep.handTier).toBe(7);
    profile.setHandTier(0);
    expect(profile.data.keep.handTier).toBe(1);
    expect(profile.data.cheats.used).toBe(true);
    expect(profile.data.cheats.log.length).toBeGreaterThan(0);
  });

  it('merges settings and cleans wrong values', async () => {
    const profile = await Profile.load(new MemoryProfileStore());
    profile.updateSettings({ musicVolume: 3, difficulty: 'easy', tuning: { gravity: 1234 }, flags: { secondHand: 'on' } });
    expect(profile.data.settings.flags).toEqual({ ...defaultFlags(), secondHand: 'on' });
    profile.updateSettings({ muted: true, flags: { secondHand: 'nonsense', cauldron: 'back' } });
    const settings = profile.data.settings;
    expect(settings.musicVolume).toBe(1);
    expect(settings.difficulty).toBe('easy');
    expect(settings.muted).toBe(true);
    expect(settings.tuning).toEqual({ ...TUNING_DEFAULT, gravity: 1234 });
    expect(settings.flags).toEqual(defaultFlags());
  });
});

describe('Profile: progress', () => {
  it('marks levels once and knows the highest', async () => {
    const profile = await Profile.load(new MemoryProfileStore());
    expect(profile.highestLevelDone('fondue')).toBe(0);
    expect(profile.isLevelDone('fondue', 3)).toBe(false);
    expect(profile.markLevelDone('fondue', 3)).toBe(true);
    expect(profile.markLevelDone('fondue', 3)).toBe(false);
    expect(profile.markLevelDone('fondue', 1)).toBe(true);
    expect(profile.isLevelDone('fondue', 3)).toBe(true);
    expect(profile.highestLevelDone('fondue')).toBe(3);
    expect(profile.highestLevelDone('another-world')).toBe(0);
    expect(profile.data.worlds['another-world']).toBeUndefined();
  });

  it('creates a world on demand', async () => {
    const profile = await Profile.load(new MemoryProfileStore());
    const world = profile.world('glacier');
    expect(world).toEqual({ levelsDone: [], cheese: {}, storyRead: [], scores: [], endlessBest: {} });
    expect(profile.world('glacier')).toBe(world);
  });

  it('pays every one-time reward only once', async () => {
    const profile = await Profile.load(new MemoryProfileStore());
    expect(profile.claimRun('run-a')).toBe(true);
    expect(profile.claimRun('run-a')).toBe(false);
    expect(profile.markEnemySeen('raider')).toBe(true);
    expect(profile.markEnemySeen('raider')).toBe(false);
    expect(profile.markTipSeen('shake')).toBe(true);
    expect(profile.markTipSeen('shake')).toBe(false);
    expect(profile.markStoryRead('fondue', 'page-1')).toBe(true);
    expect(profile.markStoryRead('fondue', 'page-1')).toBe(false);
    expect(profile.markSlotIntroSeen(3)).toBe(true);
    expect(profile.markSlotIntroSeen(3)).toBe(false);
    expect(profile.markV3NoticeSeen()).toBe(true);
    expect(profile.markV3NoticeSeen()).toBe(false);
    expect(profile.noteEndlessBest('fondue', 'hard', 10)).toBe(true);
    expect(profile.noteEndlessBest('fondue', 'hard', 8)).toBe(false);
    expect(profile.noteEndlessBest('fondue', 'easy', 4)).toBe(true);
    expect(profile.world('fondue').endlessBest).toEqual({ hard: 10, easy: 4 });
  });

  it('does not write again when a one-time method changes nothing', async () => {
    const store = new MemoryProfileStore();
    const profile = await Profile.load(store);
    profile.claimRun('run-a');
    await profile.flush();
    const writes = store.writeCount;
    profile.claimRun('run-a');
    profile.markEnemySeen('grunt');
    profile.markEnemySeen('grunt');
    await profile.flush();
    expect(store.writeCount).toBe(writes + 1);
  });

  it('remembers only the last 200 runs', async () => {
    const profile = await Profile.load(new MemoryProfileStore());
    for (let i = 0; i < 250; i++) profile.claimRun(`run-${i}`);
    expect(profile.data.claimedRuns).toHaveLength(200);
    expect(profile.data.claimedRuns[0]).toBe('run-50');
    expect(profile.data.claimedRuns[199]).toBe('run-249');
    expect(profile.claimRun('run-249')).toBe(false);
    expect(profile.claimRun('run-0')).toBe(true);
  });

  it('keeps the leaderboard sorted and at 30 entries', async () => {
    const profile = await Profile.load(new MemoryProfileStore());
    for (let i = 1; i <= 35; i++) profile.addScore('fondue', score(i * 10, { mode: 'endless' }));
    const list = profile.addScore('fondue', score(175));
    expect(list).toHaveLength(30);
    expect(list[0].score).toBe(350);
    expect(list.map((entry) => entry.score)).toEqual([...list.map((entry) => entry.score)].sort((a, b) => b - a));
    expect(list.some((entry) => entry.score === 175 && entry.mode === undefined)).toBe(true);
    expect(profile.scores('fondue')).toEqual(list);
    expect(profile.scores('glacier')).toEqual([]);
  });

  it('switches the tutorial on and off', async () => {
    const profile = await Profile.load(new MemoryProfileStore());
    profile.markTutorialDone();
    expect(profile.data.seen.tutorial).toBe(true);
    profile.resetTutorial();
    expect(profile.data.seen.tutorial).toBe(false);
  });

  it('keeps and clears an interrupted level', async () => {
    const profile = await Profile.load(new MemoryProfileStore());
    profile.setPendingRun({ level: 5 });
    expect(profile.data.pendingRun).toEqual({ level: 5 });
    profile.clearPendingRun();
    expect(profile.data.pendingRun).toBeNull();
  });
});

describe('Profile: developer ratings', () => {
  it('stores ratings and exports them as text', async () => {
    const profile = await Profile.load(new MemoryProfileStore());
    expect(profile.ratingsAsText({ crossbow: 'Crossbow' })).toBe('No ratings yet.');
    profile.setRating('level-3', { verdict: 'bad', note: '  too many raiders ' });
    profile.setRating('crossbow', { checked: true });
    profile.setRating('crossbow', { verdict: 'good' });
    expect(profile.data.devRatings.crossbow).toEqual({ checked: true, verdict: 'good', note: '' });
    const text = profile.ratingsAsText({ crossbow: 'Crossbow', catapult: 'Catapult' });
    expect(text).toBe('[x] Crossbow: good\n[ ] level-3: bad - too many raiders');
  });
});

describe('Profile: reset, export and import', () => {
  it('resets to a fresh profile with a new id', async () => {
    const store = new MemoryProfileStore();
    const profile = await Profile.load(store);
    const oldId = profile.data.profileId;
    profile.setName('Tim');
    addGold(profile, 9);
    profile.markLevelDone('fondue', 1);
    profile.reset();
    await profile.flush();
    expect(profile.data.profileId).not.toBe(oldId);
    expect(profile.data.name).toBe('');
    expect(profile.data.wallet.gold).toBe(0);
    expect(profile.data.worlds).toEqual({});
    expect(storedProfile(store)).toEqual(profile.data);
  });

  it('replaces everything on import and keeps nothing of the old state', async () => {
    const source = await Profile.load(new MemoryProfileStore());
    source.setName('Jörg 🧀');
    addGold(source, 12);
    source.markLevelDone('fondue', 4);
    const code = source.exportCode();

    const store = new MemoryProfileStore();
    const target = await Profile.load(store);
    target.setWeaponTier('only-here', 2);
    target.markLevelDone('glacier', 9);
    target.importCode(code);
    await target.flush();
    expect(target.data).toEqual(source.data);
    expect(target.hasWeapon('only-here')).toBe(false);
    expect(storedProfile(store)).toEqual(source.data);
  });

  it('keeps the profile when an imported code is broken', async () => {
    const profile = await Profile.load(new MemoryProfileStore());
    profile.setName('Tim');
    expect(() => profile.importCode('FONDUE1.abc.00000000')).toThrow(Error);
    expect(profile.data.name).toBe('Tim');
  });
});
