import { addMonths } from '../src/core/cal';
import type { Game } from '../src/core/types';
/** Cho hai người ở sẵn có cọc và hợp đồng, để thử các luật về cọc */
export function coCoc(g: Game) { for (const [c, t] of [[g.con[0], 12], [g.con[1], 6]] as const) { c.dep = c.rent; c.term = t; c.end = addMonths(c.start, t); for (const k of ['cash', 'cash0', 'esc', 'esc0'] as const) g[k] += c.dep; } return g; }
