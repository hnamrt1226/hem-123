import type { Game } from './types';
import { rnd } from './rng';
import { season, ymd } from './cal';
/** 0 không mưa, 1 mưa rào, 2 mưa lớn. Theo seed và tháng, giả lập khí hậu Sài Gòn. */
export function rainOn(g: Pick<Game, 'seed'>, d: number): 0 | 1 | 2 { const m = ymd(d).m, p = [.03, .02, .05, .14, .42, .5, .52, .54, .58, .55, .3, .1][m - 1], r = rnd(g.seed, 'rain', d); return r < p * .22 ? 2 : r < p ? 1 : 0; }
export function rainHours(g: Pick<Game, 'seed'>, d: number): [number, number] | null { const k = rainOn(g, d); if (!k) return null; const s = 13 + Math.floor(rnd(g.seed, 'rh', d) * 5); return [s, s + (k === 2 ? 5 : 2)]; }
export const raining = (g: Pick<Game, 'seed'>, d: number, h: number) => { const r = rainHours(g, d); return !!r && h >= r[0] && h < r[1]; };
export const hot = (d: number) => season(d) === 'nang';
