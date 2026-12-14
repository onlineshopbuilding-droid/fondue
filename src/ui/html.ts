// Small HTML building blocks shared by the screens: escaping, art as image addresses and the
// standard back button. Screens build their markup as strings, so everything dynamic goes through `esc`.
import { RIGS } from '../art/characters';
import { LOBBY_ART, lobbyKey } from '../art/lobby';
import { PROPS } from '../art/props';
import { weaponArt } from '../art/weapons';
import { ASSETS, propKey, weaponKey } from '../art/registry';
import type { Currency } from '../config/currencies';
import type { EnemyType } from '../config/enemies';

/** Makes any text safe to place inside HTML or an attribute. */
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const svgUri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/**
 * A drawing as a short object address where the browser has them (a data address otherwise). The
 * Keep Shop redraws its markup on every tap; with data addresses that markup was over half a
 * megabyte and every picture was looked up by its whole text again. Only for pictures shown on the
 * page itself: a drawing inside another SVG image may only use data addresses (rigUri's parts).
 */
const pageUri = (svg: string): string => {
  if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function' || typeof Blob === 'undefined') return svgUri(svg);
  return URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
};

/** The image file that replaces a prop (src/config/assets.ts), or undefined if it shows its drawing. */
export const propImage = (name: string): string | undefined => ASSETS[propKey(name)]?.art.image;

/** The image file that replaces a lobby piece, or undefined if it shows its drawing. */
export const lobbyImage = (name: string): string | undefined => ASSETS[lobbyKey(name)]?.art.image;

/** A prop drawing (or the image file that replaces it) as an address an <img> can show. */
export const artUri = (name: string) => propImage(name) ?? svgUri(PROPS[name].svg);

const lobbyCache = new Map<string, string>();

/** A lobby piece (or the painted image replacing it) as an address an <img> can show. */
export function lobbyUri(name: string): string {
  let uri = lobbyCache.get(name);
  if (uri === undefined) { uri = LOBBY_ART[name] ? lobbyImage(name) ?? pageUri(LOBBY_ART[name].svg) : ''; lobbyCache.set(name, uri); }
  return uri;
}

/** Painted icon for one of the three lasting currencies (Cheese, Gold, Raider Crests). */
export function currencyIconHtml(currency: Currency, cls = 'ui-ico'): string {
  const src = currency === 'cheese'
    ? propUri('cheese')
    : currency === 'gold'
      ? propUri('coin')
      : propImage('iconCrest') ?? lobbyUri('trophyShield') ?? propUri('iconCrest');
  return `<img class="${cls} ui-ico-${currency}" src="${src}" alt="" aria-hidden="true">`;
}

/** Painted UI icon replacing system emojis in menus, badges and headers. */
export function uiIconHtml(kind: 'lock' | 'castle' | 'book', cls = 'ui-ico'): string {
  const prop = kind === 'lock' ? 'iconLocked' : kind === 'castle' ? 'iconCastle' : 'iconBook';
  return `<img class="${cls} ui-ico-${kind}" src="${propUri(prop)}" alt="" aria-hidden="true">`;
}

const weaponCache = new Map<string, string>();

/** A weapon's picture at a tier (1 to 7) (or the image file that replaces it) as an address an <img> can show. */
export function weaponUri(id: string, tier = 1): string {
  const t = Math.max(1, Math.min(7, Math.round(tier)));
  const image = ASSETS[weaponKey(id, t)]?.art.image;
  if (image) return image;
  const key = `${id}:${t}`;
  let uri = weaponCache.get(key);
  if (!uri) { uri = pageUri(weaponArt(id, t).svg); weaponCache.set(key, uri); }
  return uri;
}

const propCache = new Map<string, string>();

/**
 * A prop drawing (or the image file that replaces it) as an address, cached (the keep stages are
 * large). Empty if the prop is unknown.
 */
export function propUri(name: string): string {
  let uri = propCache.get(name);
  if (uri === undefined) { uri = PROPS[name] ? propImage(name) ?? pageUri(PROPS[name].svg) : ''; propCache.set(name, uri); }
  return uri;
}

/** Tier pips: one filled dot per tier reached, out of `max`. */
export const pipsHtml = (tier: number, max: number) =>
  `<span class="pips" aria-label="Tier ${tier} of ${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < tier ? 'on' : ''}${i === max - 1 ? ' top' : ''}"></i>`).join('')}</span>`;

const rigCache = new Map<string, string>();

/** A whole raider, its parts put together in their resting pose, as an address an <img> can show. */
export function rigUri(type: EnemyType): string {
  const cached = rigCache.get(type);
  if (cached) return cached;
  const parts = RIGS[type].parts;
  let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity;
  for (const p of parts) {
    x0 = Math.min(x0, p.x - p.art.px); y0 = Math.min(y0, p.y - p.art.py);
    x1 = Math.max(x1, p.x - p.art.px + p.art.w); y1 = Math.max(y1, p.y - p.art.py + p.art.h);
  }
  const w = Math.ceil(x1 - x0); const h = Math.ceil(y1 - y0);
  const images = parts.map((p) => `<image href="${svgUri(p.art.svg)}" x="${p.x - p.art.px - x0}" y="${p.y - p.art.py - y0}" width="${p.art.w}" height="${p.art.h}"/>`).join('');
  const uri = svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${images}</svg>`);
  rigCache.set(type, uri);
  return uri;
}

/** Leads back to the main menu from any menu page. */
export const BACK_BUTTON = '<button class="secondary" data-a="main">Back</button>';

/**
 * The bottom line of a page: going back on the left, going on on the right. Every screen and
 * dialog uses this order.
 */
export const navRow = (back: string, forward = '') => `<div class="row navrow"><div class="nav-back">${back}</div><div class="nav-forward">${forward}</div></div>`;
