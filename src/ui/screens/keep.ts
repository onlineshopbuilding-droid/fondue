// The keep shop (decision E-064: it replaces the old Armoury and keeps its screen id 'armoury').
// The keep is seen from outside, built from the same pictures as the battlefield: the castle stage of the
// current castle tier, the gate, and the weapon worn in each of the five slots at its place on the wall.
// Every slot, the gate (castle), the hand and the two stations are large spots to tap; the panel on the
// right shows what can be done there. All buying and wearing goes through src/modes/progress.ts.
import { CURRENCIES } from '../../config/currencies';
import { HANDS } from '../../config/hand';
import { CASTLE_TIERS, STATIONS, STATION_IDS, type StationId } from '../../config/keep';
import { SLOTS, SLOT_COUNT, slotOfRole } from '../../config/slots';
import { TIER_CAP_BY_LEVEL, TIER_MAX } from '../../config/tiers';
import { weaponById, type WeaponDef } from '../../config/weapons';
import { weaponUnlockLevel } from '../../config/worlds/fondue/unlocks';
import { ASSETS, landscapeKey } from '../../art/registry';
import { PROPS } from '../../art/props';
import {
  buy, castleTierBuyableAt, equip, levelsReached, quote, slotCastleTier, slotIntro, slotOpen, slotRole, unlockLevelOf,
  weaponsForRole, type Price, type Quote, type Target,
} from '../../modes';
import { BACK_BUTTON, currencyIconHtml, esc, pipsHtml, propImage, propUri, uiIconHtml, weaponUri } from '../html';
import { KEEP_IMAGE } from '../../art/castle/keepImage';
import { finishFirstUpgrade, firstUpgradeDue, markIntroSeen, pendingIntros } from '../../modes/tutorial';
import { CASTLE_BUILD, FIRST_UPGRADE } from '../../config/tutorial';
import { CASTLE_BUILT_LINES, FIRST_UPGRADE_LINES } from '../../config/worlds/fondue/story';
import type { ScreenContext } from './context';
import { kingSaysHtml } from './won';
import type { Screen } from './screen';
import './keep.css';

/** A spot of the keep: one of the five slots, the castle (the gate), the hand or a station. */
export type SpotId = `slot${number}` | 'castle' | 'hand' | StationId;

/** The part of the world the keep picture shows (world units, as on the battlefield). */
const VIEW = { x: -60, y: 100, w: 480, h: 590 } as const;
/** Where the hand and the two stations are drawn beside the keep, on the road (world units). */
const SIDE_SPOTS: Record<'hand' | StationId, { x: number; y: number }> = {
  perch: { x: 342, y: 202 },
  cauldron: { x: 342, y: 374 },
  hand: { x: 342, y: 548 },
};
/** The gate's centre: the spot to build the castle (shifted slightly right for clean separation from Damage). */
const GATE_SPOT = { x: 158, y: 562 };
/** Pure visual X nudges for slot buttons in the shop so adjacent 48+ px spots never touch on compact phones. */
const SHOP_SLOT_NUDGE: readonly { dx: number; dy: number }[] = [
  { dx: -10, dy: 0 }, // Damage
  { dx: -6, dy: 2 },  // Slow
  { dx: 6, dy: 0 },   // Gate
  { dx: -11, dy: 0 }, // Support
  { dx: 13, dy: -2 }, // Passive
];

let selected: SpotId = 'slot0';
/** The guided first upgrade (D4): it opened the damage slot once; the King praises the purchase until the shop is left. */
let guideStarted = false;
let guidePraise = false;
/** What the King says right after a castle tier was built: his line and the introduction of each slot it opened. */
let castleNews: string[] = [];
/** The castle tier being built right now (the short rise of the keep, A5), or 0. */
let building = 0;
let buildTimer: ReturnType<typeof setTimeout> | undefined;
/** Slots opened by the castle tier just built: their spots stay marked until another spot is tapped. */
let freshSlots: number[] = [];
/** Visual micro-feedback: recently purchased card key and wallet pulse flag (cleared on next render). */
let justBought = '';
let walletPulse = false;
let spotSwitched = false;
const GLOW = 'box-shadow:0 0 0 4px #ffd34d,0 0 22px 8px rgba(255,211,77,0.85)';

/** The tutorial's hook: the King's line on top of the panel, the glowing wheel spot and its upgrade button. */
function guideHtml(ctx: ScreenContext, panel: string): { king: string; panel: string; due: boolean } {
  const due = firstUpgradeDue(ctx.profile, ctx.world);
  if (guidePraise) return { king: kingSaysHtml([FIRST_UPGRADE_LINES.done], 'shopGuide'), panel, due };
  if (!due) return { king: '', panel, due };
  const onWheel = selected === `slot${slotOfRole('damage')}`;
  const button = `data-a="buy" data-kind="weapon" data-id="${FIRST_UPGRADE.weapon}"`;
  return {
    king: kingSaysHtml([onWheel ? FIRST_UPGRADE_LINES.buy : FIRST_UPGRADE_LINES.pickSlot], 'shopGuide'),
    panel: onWheel ? panel.replace(button, `${button} id="guideBuy" style="${GLOW}"`) : panel,
    due,
  };
}

const pct = (v: number, from: number, size: number) => `${(((v - from) / size) * 100).toFixed(2)}%`;
const isSpot = (s: string): s is SpotId => s === 'castle' || s === 'hand' || (STATION_IDS as string[]).includes(s) || /^slot[0-4]$/.test(s);
const slotOf = (s: SpotId) => (s.startsWith('slot') ? Number(s.slice(4)) : -1);

export function priceHtml(p: Price): string {
  const parts: string[] = [];
  if (p.cheese) parts.push(`<span class="pr-part">${currencyIconHtml('cheese', 'ui-ico pr-ico')}${p.cheese}</span>`);
  if (p.gold) parts.push(`<span class="pr-part">${currencyIconHtml('gold', 'ui-ico pr-ico')}${p.gold.toLocaleString('en-US')}</span>`);
  if (p.crests) parts.push(`<span class="pr-part">${currencyIconHtml('crests', 'ui-ico pr-ico')}${p.crests}</span>`);
  return parts.join(' ') || 'free';
}

/** The wallet: cheese, gold and Raider Crests, always at the top. */
export function walletHtml(ctx: ScreenContext, pulse = false): string {
  const w = ctx.profile.data.wallet;
  const chip = (id: string, cur: 'cheese' | 'gold' | 'crests', n: number, title: string) =>
    `<span class="wal-chip" title="${esc(title)}">${currencyIconHtml(cur, 'ui-ico wal-ico')}<span class="wal-num" id="${id}">${n.toLocaleString('en-US')}</span></span>`;
  return `<div class="wallet${pulse ? ' wal-bump' : ''}" id="wallet" aria-label="Your cheese, gold and Raider Crests">`
    + `${chip('walletCheese', 'cheese', w.cheese, CURRENCIES.cheese.name)}`
    + `${chip('walletGold', 'gold', w.gold, CURRENCIES.gold.name)}`
    + `${chip('walletCrests', 'crests', w.crests, CURRENCIES.crests.name)}</div>`;
}

/** The won level from which the tier cap allows `tier`; null when only the Eagle Perch opens it. */
function capLevel(tier: number): number | null {
  for (const step of TIER_CAP_BY_LEVEL) if (step.cap >= tier) return step.afterLevel;
  return null;
}

/** Why something cannot be bought, in words a player understands. */
function whyNot(ctx: ScreenContext, q: Quote): string {
  const w = ctx.profile.data.wallet;
  if (q.target.kind === 'castle') {
    // The castle is the shop's main goal: one plain sentence of what is missing.
    if (q.reason === 'gold') return `You need ${(q.price.gold - w.gold).toLocaleString('en-US')} more gold.`;
    if (q.reason === 'crests') return `You need ${q.price.crests - w.crests} more Raider Crests.`;
  }
  switch (q.reason) {
    case 'cheese': return `Need ${q.price.cheese - w.cheese} more cheese. Win levels and their challenges.`;
    case 'gold': return `Need ${(q.price.gold - w.gold).toLocaleString('en-US')} more gold. Every level and endless run pays gold.`;
    case 'crests': return `Need ${q.price.crests - w.crests} more Raider Crests. Fling raiders onto the Eagle Perch.`;
    case 'cap': {
      const level = capLevel(q.toTier);
      return level === null ? `Tier ${q.toTier} needs the Eagle Perch.` : `Win level ${level} to build tier ${q.toTier}.`;
    }
    case 'level': return `Win level ${castleTierBuyableAt(q.toTier)} to build this.`;
    case 'locked': return 'The campaign has not reached it yet.';
    case 'max': return 'Top tier reached.';
    default: return '';
  }
}

function targetAttrs(t: Target): string {
  return t.kind === 'weapon' || t.kind === 'station' ? `data-kind="${t.kind}" data-id="${t.id}"` : `data-kind="${t.kind}"`;
}

/** The buy button of a quote, with the reason below when it cannot be bought. */
function buyBlock(ctx: ScreenContext, q: Quote, label: string): string {
  if (q.reason === 'max') return '<span class="sh-max">Top tier</span>';
  const btn = `<button class="small buy" data-a="buy" ${targetAttrs(q.target)} ${q.allowed ? '' : 'disabled'}><span class="btn-lbl">${esc(label)}</span><span class="sh-price">${priceHtml(q.price)}</span></button>`;
  return `${btn}${q.allowed ? '' : `<div class="sh-why">${esc(whyNot(ctx, q))}</div>`}`;
}

// --- The keep picture ------------------------------------------------------------------------

function image(name: string, x: number, y: number, origin: 'bottomLeft' | 'centre', size?: number): string {
  const a = PROPS[name];
  const uri = propUri(name);
  if (!a || !uri) return '';
  const w = size ?? a.w;
  const h = size ? (a.h / a.w) * size : a.h;
  const left = origin === 'centre' ? x - w / 2 : x;
  const top = origin === 'centre' ? y - h / 2 : y - h;
  return `<image href="${uri}" x="${left}" y="${top}" width="${w}" height="${h}"/>`;
}

/**
 * The keep stage with its gate. A painted stage (an image file) has its own door and is placed like
 * the keep in the fight (KEEP_IMAGE); the built-in drawing gets the separate gate picture.
 */
function keepStage(stage: number): string {
  if (!propImage(`keep${stage}`)) return image(`keep${stage}`, -40, 640, 'bottomLeft') + image(`gate${stage}`, 111, 620, 'bottomLeft');
  const a = PROPS[`keep${stage}`];
  const w = a.w * KEEP_IMAGE.scale;
  const h = a.h * KEEP_IMAGE.scaleY;
  return `<image href="${propUri(`keep${stage}`)}" x="${KEEP_IMAGE.x}" y="${KEEP_IMAGE.footY - h}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
}

function passiveBracketSvg(stage: number): string {
  if (!propImage(`keep${stage}`)) return '';
  const { x, y } = SLOTS[4];
  const deckY = y + 32;
  const left = x - 62;
  const right = x + 36;
  const w = right - left;
  return `<g class="passive-bracket">
    <line x1="${left + 6}" y1="${deckY + 42}" x2="${right - 18}" y2="${deckY + 6}" stroke="#2b2118" stroke-width="13" stroke-linecap="round"/>
    <line x1="${left + 6}" y1="${deckY + 42}" x2="${right - 18}" y2="${deckY + 6}" stroke="#5c391f" stroke-width="7" stroke-linecap="round"/>
    <line x1="${left + 6}" y1="${deckY + 40}" x2="${right - 19}" y2="${deckY + 4}" stroke="#8c5b34" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="${left - 2}" y="${deckY}" width="15" height="49" rx="4" fill="#2b2118"/>
    <rect x="${left + 1}" y="${deckY + 3}" width="9" height="43" rx="2" fill="#5c391f"/>
    <rect x="${left - 2}" y="${deckY - 2}" width="${w + 4}" height="15" rx="5" fill="#2b2118"/>
    <rect x="${left + 1}" y="${deckY + 1}" width="${w - 2}" height="9" rx="3" fill="#5c391f"/>
    <rect x="${left + 1}" y="${deckY + 1}" width="${w - 2}" height="6" rx="2" fill="#8c5b34"/>
    <rect x="${left + 3}" y="${deckY + 1.5}" width="${w - 6}" height="2.5" rx="1" fill="#b87e4b"/>
    <rect x="${left + 15}" y="${deckY - 2}" width="10" height="15" fill="#2b2118"/><rect x="${left + 17}" y="${deckY}" width="6" height="11" fill="#636c76"/><circle cx="${left + 20}" cy="${deckY + 5.5}" r="1.6" fill="#c8d0d8"/>
    <rect x="${right - 15}" y="${deckY - 2}" width="10" height="15" fill="#2b2118"/><rect x="${right - 13}" y="${deckY}" width="6" height="11" fill="#636c76"/><circle cx="${right - 10}" cy="${deckY + 5.5}" r="1.6" fill="#c8d0d8"/>
  </g>`;
}

/** Painted alpine mountain backdrop behind the keep so the shop lives in the same world as the battle. */
function alpineBackdropSvg(): string {
  const far = ASSETS[landscapeKey('meadow', 'far')]?.art.image;
  const mid = ASSETS[landscapeKey('meadow', 'mid')]?.art.image;
  const near = ASSETS[landscapeKey('meadow', 'near')]?.art.image;
  if (!far && !mid) return '';
  return `<g opacity="0.88">
    ${far ? `<image href="${far}" x="-280" y="340" width="1180" height="292" preserveAspectRatio="none"/>` : ''}
    ${mid ? `<image href="${mid}" x="-320" y="395" width="1180" height="245" preserveAspectRatio="none"/>` : ''}
    ${near ? `<image href="${near}" x="-260" y="455" width="1100" height="190" preserveAspectRatio="none" opacity="0.72"/>` : ''}
  </g>`;
}

/** Soft parchment-and-wood medallions behind the three right-hand stations so they never float in empty sky. */
function sideMedallionSvg(x: number, y: number): string {
  return `<g>
    <circle cx="${x}" cy="${y + 4}" r="54" fill="#2b2118" opacity="0.28"/>
    <circle cx="${x}" cy="${y}" r="52" fill="#fff6df" fill-opacity="0.78" stroke="#2b2118" stroke-width="4.5"/>
    <circle cx="${x}" cy="${y}" r="45" fill="none" stroke="#8a5a33" stroke-width="2" stroke-opacity="0.45"/>
  </g>`;
}

function keepPicture(ctx: ScreenContext): string {
  const p = ctx.profile;
  const k = p.data.keep;
  const stage = Math.max(0, Math.min(CASTLE_TIERS.length, k.castleTier) - 1);
  const weapons = SLOTS.map((s, i) => {
    const id = k.loadout[i];
    if (!id || !slotOpen(p, ctx.world, i)) return '';
    return `<image href="${weaponUri(id, p.weaponTier(id) || 1)}" x="${s.x - 60}" y="${s.y - 60}" width="120" height="120"/>`;
  }).join('');
  const medallions = [SIDE_SPOTS.perch, SIDE_SPOTS.cauldron, SIDE_SPOTS.hand].map((pt) => sideMedallionSvg(pt.x, pt.y)).join('');
  const side = [
    image('handOpen', SIDE_SPOTS.hand.x, SIDE_SPOTS.hand.y, 'centre', 72),
    image('cauldronBack', SIDE_SPOTS.cauldron.x, SIDE_SPOTS.cauldron.y + 4, 'centre', 90) + image('cauldronFront', SIDE_SPOTS.cauldron.x, SIDE_SPOTS.cauldron.y + 4, 'centre', 90),
    image('perchHook', SIDE_SPOTS.perch.x, SIDE_SPOTS.perch.y, 'centre', 68),
  ].join('');
  // What the picture shows, so a redraw that changes nothing here keeps the drawn picture (screen.ts).
  const sig = [stage, ...SLOTS.map((_, i) => (k.loadout[i] && slotOpen(p, ctx.world, i) ? `${k.loadout[i]}:${p.weaponTier(k.loadout[i]!) || 1}` : ''))].join('|');
  return `<svg id="shopPic" data-keep-node="${esc(sig)}" class="sh-svg" viewBox="${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      ${alpineBackdropSvg()}
      <rect x="${VIEW.x}" y="628" width="${VIEW.w}" height="70" fill="#6f8f43"/>
      <path d="M185 628 L${VIEW.x + VIEW.w} 620 L${VIEW.x + VIEW.w} 662 L185 668 Z" fill="#cfa96c" opacity="0.88"/>
      ${image('keepGround_meadow', -40, 670, 'bottomLeft')}
      ${keepStage(stage)}
      ${passiveBracketSvg(stage)}
      ${weapons}
      ${medallions}
      ${side}
    </svg>`;
}

interface SpotView { id: SpotId; x: number; y: number; label: string; state: '' | 'locked' | 'empty' | 'ready' }

function spots(ctx: ScreenContext): SpotView[] {
  const p = ctx.profile;
  const out: SpotView[] = SLOTS.map((s, i) => {
    const open = slotOpen(p, ctx.world, i);
    const worn = p.data.keep.loadout[i];
    const nudge = SHOP_SLOT_NUDGE[i] ?? { dx: 0, dy: 0 };
    const role = slotRole(i);
    const canBuyWeapon = open && !!role && weaponsForRole(role).some((w) => quote(p, { kind: 'weapon', id: w.id }, ctx.world).allowed);
    const state: SpotView['state'] = !open ? 'locked' : !worn ? 'empty' : canBuyWeapon ? 'ready' : '';
    return { id: `slot${i}` as SpotId, x: s.x + nudge.dx, y: s.y + nudge.dy, label: `${s.name} slot`, state };
  });
  const castle = quote(p, { kind: 'castle' }, ctx.world);
  out.push({ id: 'castle', x: GATE_SPOT.x, y: GATE_SPOT.y, label: `Castle ${castle.fromTier}`, state: castle.allowed ? 'ready' : '' });
  const hand = quote(p, { kind: 'hand' }, ctx.world);
  out.push({ id: 'hand', x: SIDE_SPOTS.hand.x, y: SIDE_SPOTS.hand.y, label: 'Hand', state: hand.allowed ? 'ready' : '' });
  for (const s of STATION_IDS) {
    const q = quote(p, { kind: 'station', id: s }, ctx.world);
    const owned = (p.data.keep.stations[s] ?? 0) > 0;
    out.push({ id: s, x: SIDE_SPOTS[s].x, y: SIDE_SPOTS[s].y, label: STATIONS[s].name, state: q.allowed ? 'ready' : !owned && q.reason === 'locked' ? 'locked' : '' });
  }
  return out;
}

function spotButton(s: SpotView): string {
  const fresh = s.id.startsWith('slot') && freshSlots.includes(slotOf(s.id)) ? 'fresh' : '';
  const badge = s.state === 'locked' ? `<span class="sh-badge lock" aria-hidden="true">${uiIconHtml('lock', 'sh-badge-ico')}</span>`
    : s.state === 'empty' ? '<span class="sh-badge plus" aria-hidden="true">+</span>'
      : s.state === 'ready' ? '<span class="sh-badge new" aria-hidden="true">!</span>' : '';
  return `<button class="sh-spot ${s.id === selected ? 'sel' : ''} ${s.state} ${fresh}" data-a="spot" data-spot="${s.id}" id="spot-${s.id}"
      style="left:${pct(s.x, VIEW.x, VIEW.w)};top:${pct(s.y, VIEW.y, VIEW.h)}" aria-label="${esc(s.label)}"><span class="sh-spot-name">${esc(s.label.replace(' slot', ''))}</span>${badge}</button>`;
}

// --- The panel of the chosen spot ------------------------------------------------------------

function weaponRow(ctx: ScreenContext, def: WeaponDef, slot: number): string {
  const p = ctx.profile;
  const owned = p.hasWeapon(def.id);
  const tier = owned ? p.weaponTier(def.id) : 0;
  const worn = p.data.keep.loadout[slot] === def.id;
  const open = slotOpen(p, ctx.world, slot);
  const q = quote(p, { kind: 'weapon', id: def.id }, ctx.world);
  const boughtCls = justBought === `weapon:${def.id}` ? ' bought' : '';
  const unlockReadyCls = !owned && q.allowed ? ' unlockable' : '';
  let state = '';
  let acts = '';
  if (!owned) {
    if (q.reason === 'locked') {
      const level = weaponUnlockLevel(def.id) ?? unlockLevelOf(ctx.world, 'weapon', def.id);
      const why = level === null ? 'Not in the campaign yet'
        : levelsReached(p, ctx.world) < level ? `Unlocks after winning level ${level}`
        : `Its slot opens with castle tier ${slotCastleTier(slot)}`;
      state = `<div class="sw-state lock">${uiIconHtml('lock', 'ui-ico sw-lock-ico')}<span>${why}</span></div>`;
    } else {
      state = `<div class="sw-state">Unlock with cheese, then upgrade with gold.</div>`;
      acts = `<div class="sw-main-act">${buyBlock(ctx, q, 'Unlock')}</div>`;
    }
  } else {
    if (q.reason === 'max') state = '<div class="sw-state top">Tier 7: the very best it gets.</div>';
    else state = `<div class="sw-next"><img class="sw-now" src="${weaponUri(def.id, q.fromTier)}" alt=""><span class="sw-arrow">→</span><img class="sw-then" src="${weaponUri(def.id, q.toTier)}" alt=""><span class="sw-next-txt"><b>Tier ${q.fromTier} → ${q.toTier}:</b> ${esc(q.note || 'Stronger.')}</span></div>`;
    const wear = open
      ? worn ? `<button class="small secondary" data-a="unequip" data-slot="${slot}" id="unequip-${def.id}">Take off</button>`
        : `<button class="small secondary" data-a="equip" data-slot="${slot}" data-id="${def.id}" id="equip-${def.id}">Wear</button>`
      : '';
    // The upgrade is the main action (first, large); wearing or taking off comes second and smaller (I-10).
    acts = `<div class="sw-main-act">${buyBlock(ctx, q, `Tier ${q.toTier}`)}</div>${wear}`;
  }
  return `<div class="sw-row ${owned ? 'owned' : 'locked'} ${worn ? 'worn' : ''}${unlockReadyCls}${boughtCls}" data-weapon-card="${def.id}">
      <div class="sw-pic-box"><img class="sw-pic" src="${weaponUri(def.id, tier || 1)}" alt=""></div>
      <div class="sw-main">
        <div class="sw-name"><span>${esc(def.name)}</span> ${owned ? pipsHtml(tier, TIER_MAX) : ''}${worn ? '<span class="sw-worn">Worn</span>' : ''}</div>
        <div class="sw-desc">${esc(def.desc)}</div>
        ${state}
      </div>
      ${acts ? `<div class="sw-acts">${acts}</div>` : ''}
    </div>`;
}

function slotPanel(ctx: ScreenContext, slot: number): string {
  const def = SLOTS[slot];
  const role = slotRole(slot);
  const open = slotOpen(ctx.profile, ctx.world, slot);
  const tier = slotCastleTier(slot);
  const head = open
    // The King introduces the slot once, right after the castle tier that opens it is built; here only what to do with it.
    ? `<p class="sh-lead">Pick the weapon that sits here. Tiers stay when you swap.</p>`
    : `<p class="sh-lead lock">${uiIconHtml('lock', 'ui-ico sw-lock-ico')} This slot opens with castle tier ${tier} (${esc(CASTLE_TIERS[tier - 1]?.name ?? '')}). You can look already.</p>`;
  const list = role ? weaponsForRole(role).map((w) => weaponRow(ctx, w, slot)).join('') : '';
  return `<div class="sh-sec-head"><h3 class="sh-title">${esc(def.name)} slot</h3>${head}</div><div class="sw-list">${list}</div>`;
}

/** The gold bar toward the next castle tier ("Gold 250 / 400"), while gold is what is still missing. */
function goldBar(ctx: ScreenContext, q: Quote): string {
  if (q.allowed || q.reason === 'max' || q.reason === 'level' || q.price.gold <= 0) return '';
  const have = Math.min(ctx.profile.data.wallet.gold, q.price.gold);
  const share = Math.round((have / q.price.gold) * 100);
  return `<span class="cg-bar" id="castleGoalBar" role="img" aria-label="Gold ${have} of ${q.price.gold}"><i style="width:${share}%"></i><b>${currencyIconHtml('gold', 'ui-ico cg-bar-ico')} Gold ${have.toLocaleString('en-US')} / ${q.price.gold.toLocaleString('en-US')}</b></span>`;
}

/**
 * The castle as the shop's main goal (A4): its tier and name always on top, the next tier, and either
 * its build button (highlighted) or the one thing still missing, with a gold bar toward it.
 */
function castleGoalHtml(ctx: ScreenContext): string {
  const q = quote(ctx.profile, { kind: 'castle' }, ctx.world);
  const now = CASTLE_TIERS[q.fromTier - 1];
  const next = CASTLE_TIERS[q.fromTier];
  const head = `<span class="cg-now">Castle tier ${q.fromTier} · <b>${esc(now?.name ?? '')}</b></span>`;
  if (!next || q.reason === 'max') {
    return `<div class="castle-goal top" id="castleGoal">${uiIconHtml('castle', 'ui-ico cg-ico')}<div class="cg-body">${head}<span class="cg-next">The finest castle in the mountains.</span></div><span class="cg-chev" aria-hidden="true">›</span></div>`;
  }
  const what = `Next: <b>${esc(next.name)}</b>${ctx.profile.data.keep.castleTier < SLOT_COUNT ? ', a new slot' : ''}.`;
  const act = q.allowed
    ? `<button class="small buy cg-build" data-a="buyCastle" id="castleGoalBuy"><span class="btn-lbl">Build ${esc(next.name)}</span><span class="sh-price">${priceHtml(q.price)}</span></button>`
    : `<span class="cg-why" id="castleGoalWhy">${esc(whyNot(ctx, q))}</span>`;
  return `<div class="castle-goal ${q.allowed ? 'ready' : ''}" id="castleGoal">${uiIconHtml('castle', 'ui-ico cg-ico')}<div class="cg-body"><div class="cg-row">${head}<span class="cg-next">${what}</span></div>${goldBar(ctx, q)}${act}</div><span class="cg-chev" aria-hidden="true">›</span></div>`;
}

function castlePanel(ctx: ScreenContext): string {
  const q = quote(ctx.profile, { kind: 'castle' }, ctx.world);
  const now = CASTLE_TIERS[q.fromTier - 1];
  const next = CASTLE_TIERS[q.fromTier];
  const boughtCls = justBought === 'castle' ? ' bought' : '';
  let showcase = '';
  let body = '';
  if (next && q.reason !== 'max') {
    const opens = SLOTS.findIndex((_, i) => slotCastleTier(i) === q.toTier);
    showcase = `<div class="sh-showcase"><span class="sh-stages" aria-hidden="true"><img src="${propUri(`keep${q.fromTier - 1}`)}" alt=""><span class="sw-arrow">→</span><img src="${propUri(`keep${q.toTier - 1}`)}" alt=""></span></div>`;
    body = `<p class="sh-lead"><b>${esc(now?.name ?? '')}</b> (castle tier ${q.fromTier}): ${esc(now?.desc ?? '')}</p>
      <div class="sh-change" id="castleChange">Tier ${q.fromTier} → ${q.toTier}: gate strength <b>${q.before}</b> → <b>${q.after}</b></div>
      <p class="sh-lead">Next: <b>${esc(next.name)}</b>. ${esc(next.desc)}${opens >= 0 ? ` It opens the ${esc(SLOTS[opens]!.name)} slot.` : ' A grander hall, too.'}</p>
      ${goldBar(ctx, q)}`;
  } else {
    showcase = `<div class="sh-showcase"><span class="sh-stages" aria-hidden="true"><img src="${propUri(`keep${q.fromTier - 1}`)}" alt=""></span></div>`;
    body = `<p class="sh-lead"><b>${esc(now?.name ?? '')}</b> (castle tier ${q.fromTier}): ${esc(now?.desc ?? '')}</p>
      <div class="sh-change" id="castleChange">Gate strength <b>${q.before}</b></div>`;
  }
  return `<div class="sh-detail-card${boughtCls}">
    <div class="sh-detail-head"><h3 class="sh-title">Castle ${pipsHtml(q.fromTier, TIER_MAX)}</h3></div>
    <div class="sh-detail-grid">${showcase}<div class="sh-detail-info">${body}<div class="sh-buy">${buyBlock(ctx, q, `Build tier ${q.toTier}`)}</div></div></div>
  </div>`;
}

function handPanel(ctx: ScreenContext): string {
  const q = quote(ctx.profile, { kind: 'hand' }, ctx.world);
  const now = HANDS[q.fromTier - 1];
  const boughtCls = justBought === 'hand' ? ' bought' : '';
  const change = q.reason !== 'max'
    ? `<div class="sh-change" id="handChange">Tier ${q.fromTier} → ${q.toTier}: strength <b>×${q.before}</b> → <b>×${q.after}</b>. ${esc(q.note)}</div>`
    : `<div class="sh-change" id="handChange">Top strength <b>×${q.before}</b></div>`;
  return `<div class="sh-detail-card${boughtCls}">
    <div class="sh-detail-head"><h3 class="sh-title">Hand ${pipsHtml(q.fromTier, TIER_MAX)}</h3></div>
    <div class="sh-detail-grid">
      <div class="sh-detail-art"><img src="${propUri('handOpen')}" alt=""></div>
      <div class="sh-detail-info">
        <p class="sh-lead">Your hand, tier ${q.fromTier}: ${esc(now?.note ?? '')} Stronger hands throw heavy raiders further.</p>
        ${change}
        <div class="sh-buy">${buyBlock(ctx, q, `Train tier ${q.toTier}`)}</div>
      </div>
    </div>
  </div>`;
}

function stationArtHtml(id: StationId): string {
  if (id === 'cauldron') {
    return `<div class="sh-detail-art sh-art-cauldron"><img src="${propUri('cauldronBack')}" alt=""><img src="${propUri('cauldronFront')}" alt=""></div>`;
  }
  return `<div class="sh-detail-art"><img src="${propUri('perchHook')}" alt=""></div>`;
}

function stationPanel(ctx: ScreenContext, id: StationId): string {
  const def = STATIONS[id];
  const q = quote(ctx.profile, { kind: 'station', id }, ctx.world);
  const owned = (ctx.profile.data.keep.stations[id] ?? 0) > 0;
  const boughtCls = justBought === `station:${id}` ? ' bought' : '';
  const locked = !owned && q.reason === 'locked';
  let detail = '';
  if (locked) detail = `<div class="sh-why sh-lock-line">${uiIconHtml('lock', 'ui-ico sw-lock-ico')}<span>Can be unlocked after winning level ${def.unlockLevel}.</span></div>`;
  else if (!owned) detail = `<div class="sh-change">Unlock: ${esc(q.note)}</div>`;
  else if (q.reason !== 'max') detail = `<div class="sh-change">Tier ${q.fromTier} → ${q.toTier}: ${esc(q.note)}</div>`;
  else detail = '<div class="sh-change">Top tier reached.</div>';
  return `<div class="sh-detail-card${locked ? ' locked' : ''}${boughtCls}">
    <div class="sh-detail-head"><h3 class="sh-title">${esc(def.name)} ${owned ? pipsHtml(q.fromTier, def.tiers.length) : ''}</h3></div>
    <div class="sh-detail-grid">
      ${stationArtHtml(id)}
      <div class="sh-detail-info">
        <p class="sh-lead">${esc(def.desc)}</p>
        ${detail}
        ${locked ? '' : `<div class="sh-buy">${buyBlock(ctx, q, owned ? `Tier ${q.toTier}` : 'Unlock')}</div>`}
      </div>
    </div>
  </div>`;
}

function panelFor(ctx: ScreenContext, spot: SpotId): string {
  const slot = slotOf(spot);
  if (slot >= 0) return slotPanel(ctx, slot);
  if (spot === 'castle') return castlePanel(ctx);
  if (spot === 'hand') return handPanel(ctx);
  return stationPanel(ctx, spot as StationId);
}

function targetOf(el: HTMLElement): Target | null {
  const kind = el.dataset.kind;
  const id = el.dataset.id ?? '';
  if (kind === 'weapon' && weaponById(id)) return { kind, id };
  if (kind === 'station' && (STATION_IDS as string[]).includes(id)) return { kind, id: id as StationId };
  if (kind === 'castle' || kind === 'hand') return { kind };
  return null;
}

/**
 * A castle tier was just built (A5): the keep rises for a moment (a tap skips it), then the King's
 * line and the introduction of every slot it opened (each shown once, here and nowhere else), and the
 * new slot's spot is marked. The intros count as seen at once, so leaving mid-rise loses nothing.
 */
function castleBuilt(ctx: ScreenContext, tier: number): void {
  const lines = [CASTLE_BUILT_LINES[tier] ?? ''];
  freshSlots = [];
  for (const intro of pendingIntros(ctx.profile, ctx.world)) {
    if (intro.kind !== 'slot') continue;
    lines.push(slotIntro(intro.slot));
    markIntroSeen(ctx.profile, intro);
    freshSlots.push(intro.slot);
  }
  ctx.profile.flushSync();
  castleNews = lines.filter((l) => l !== '');
  building = tier;
  clearTimeout(buildTimer);
  // The King's picture is a large SVG that decodes on first use; decode it during the rise, so his
  // bubble does not appear with an empty space where he stands.
  preloadKing();
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  buildTimer = setTimeout(() => endBuild(ctx), reduced ? CASTLE_BUILD.reducedMs : CASTLE_BUILD.ms);
}

/** A King bubble is (or, after the rise, will be) on the shop's panel. */
function kingSpeaks(ctx: ScreenContext): boolean {
  return guidePraise || castleNews.length > 0 || firstUpgradeDue(ctx.profile, ctx.world);
}

let kingDecoded = false;
function preloadKing(): void {
  if (kingDecoded || typeof Image !== 'function') return;
  const uri = propUri('kingTalk') || propUri('king');
  if (!uri) return;
  const img = new Image();
  img.src = uri;
  img.decode?.().then(() => { kingDecoded = true; }, () => undefined);
}

/** The rise is over (or skipped): the King speaks. Only redraws while the shop is still showing. */
function endBuild(ctx: ScreenContext): void {
  clearTimeout(buildTimer);
  buildTimer = undefined;
  if (building === 0) return;
  building = 0;
  if (ctx.query('#shop')) ctx.show('armoury');
}

/** The overlay over the keep while it rises: dust, sparkles and the new tier's name. Tapping it skips. */
function buildOverlay(): string {
  if (building === 0) return '';
  const def = CASTLE_TIERS[building - 1];
  const dust = Array.from({ length: 7 }, (_, i) => `<i class="cb-dust" style="left:${8 + i * 13}%;animation-delay:${(i % 3) * 0.12}s"></i>`).join('');
  const stars = Array.from({ length: 6 }, (_, i) => `<i class="cb-star" style="left:${14 + i * 14}%;top:${18 + (i % 3) * 14}%;animation-delay:${0.25 + i * 0.1}s">✦</i>`).join('');
  return `<button class="castle-build" id="castleBuild" data-a="skipBuild" data-tier="${building}" aria-label="Castle tier ${building} built. Tap to go on.">
      ${dust}${stars}<span class="cb-name">Castle tier ${building}<b>${esc(def?.name ?? '')}</b></span><span class="cb-skip">Tap to go on</span></button>`;
}

export const keepScreen: Screen = {
  id: 'armoury',
  render(ctx, arg) {
    if (arg && isSpot(arg)) selected = arg;
    if (slotOf(selected) >= SLOT_COUNT) selected = 'slot0';
    if (!guideStarted && firstUpgradeDue(ctx.profile, ctx.world)) { guideStarted = true; selected = `slot${slotOfRole('damage')}`; }
    const pulse = walletPulse;
    const switched = spotSwitched;
    const guide = guideHtml(ctx, panelFor(ctx, selected));
    justBought = '';
    walletPulse = false;
    spotSwitched = false;
    // While the keep rises the King waits; his line comes once the rise is over or skipped.
    const news = castleNews.length > 0 && building === 0 ? kingSaysHtml(castleNews, 'castleNews') : '';
    const goal = selected === 'castle' ? '' : castleGoalHtml(ctx);
    const wheelSpot = `id="spot-slot${slotOfRole('damage')}"`;
    const spotsHtml = spots(ctx).map(spotButton).join('');
    return `<div class="panel shop" id="shop">
      <div class="sh-top">
        <div class="sh-back">${BACK_BUTTON}</div>
        <h2>Keep Shop</h2>
        ${walletHtml(ctx, pulse)}
      </div>
      <div class="sh-body">
        <div class="sh-keep ${building ? 'building' : ''}" id="shopKeep">
          <div class="sh-stage">
            ${keepPicture(ctx)}
            ${guide.due ? spotsHtml.replace(wheelSpot, `${wheelSpot} data-guide="1"`).replace(/(data-guide="1"[^>]*style=")/, `$1${GLOW};`) : spotsHtml}
          </div>
          ${buildOverlay()}
        </div>
        <div class="sh-side${switched ? ' sh-fade' : ''}" id="shopSide" data-keep-scroll data-spot="${selected}">
          ${news}${guide.king}${goal}${guide.panel}
        </div>
      </div>
    </div>`;
  },
  onShow(ctx) {
    ctx.query<HTMLElement>('#shopSide')?.scrollTo({ top: 0 });
    preloadKing();
  },
  onHide() {
    guideStarted = false;
    guidePraise = false;
    castleNews = [];
    freshSlots = [];
    justBought = '';
    walletPulse = false;
    spotSwitched = false;
    building = 0;
    clearTimeout(buildTimer);
    buildTimer = undefined;
  },
  onClick(target, ctx) {
    // Tapping the castle goal banner (outside its build button) jumps straight to the castle details.
    if (target.closest('#castleGoal') && !target.closest('button')) {
      selected = 'castle';
      castleNews = [];
      freshSlots = [];
      spotSwitched = true;
      ctx.audio.resume();
      ctx.audio.play('uiClick');
      ctx.show('armoury');
      ctx.query<HTMLElement>('#shopSide')?.scrollTo({ top: 0 });
      return true;
    }
    return false;
  },
  onAction(action, el, ctx) {
    const p = ctx.profile;
    switch (action) {
      case 'spot': {
        const s = el.dataset.spot ?? '';
        if (isSpot(s)) {
          spotSwitched = selected !== s;
          selected = s;
          castleNews = [];
          freshSlots = [];
          building = 0;
          clearTimeout(buildTimer);
          ctx.show('armoury');
          ctx.query<HTMLElement>('#shopSide')?.scrollTo({ top: 0 });
        }
        break;
      }
      case 'skipBuild': endBuild(ctx); break;
      case 'buyCastle':
      case 'buy': {
        const target = action === 'buyCastle' ? { kind: 'castle' as const } : targetOf(el);
        if (!target) return;
        const guided = firstUpgradeDue(p, ctx.world);
        const q = buy(p, target, ctx.world);
        if (q.allowed) {
          ctx.audio.play('buy');
          walletPulse = true;
          justBought = target.kind === 'weapon' || target.kind === 'station' ? `${target.kind}:${target.id}` : target.kind;
          // The first purchase ends the tutorial's guide, whatever was bought.
          if (guided && finishFirstUpgrade(p)) guidePraise = true;
          if (target.kind === 'castle') castleBuilt(ctx, q.toTier);
          // The King's news of an earlier castle tier is done once something else is bought.
          else castleNews = [];
          // Toast and King bubble never cover each other (O-01): when the King speaks about this
          // purchase (guide praise, castle news), his words are the news and no toast comes.
          if (!kingSpeaks(ctx)) ctx.toast(q.action === 'unlock' ? `${q.name} unlocked!` : `${q.name}: tier ${q.toTier}!`);
        }
        ctx.show('armoury');
        break;
      }
      case 'equip': {
        const def = weaponById(el.dataset.id ?? '');
        if (def) equip(p, Number(el.dataset.slot), def.id, ctx.world);
        p.flushSync();
        ctx.show('armoury');
        break;
      }
      case 'unequip': {
        equip(p, Number(el.dataset.slot), null, ctx.world);
        p.flushSync();
        ctx.show('armoury');
        break;
      }
      case 'main':
        guidePraise = false; castleNews = []; freshSlots = []; building = 0; clearTimeout(buildTimer);
        ctx.show('main');
        break;
    }
  },
};
