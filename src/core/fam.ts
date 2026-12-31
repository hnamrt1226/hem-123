import { NATION } from '../content/foreign';
import { TYPES } from '../content/people';
import type { Game, HH } from './types';
/** Hộ khách: đủ tên từng người và kiểu khách, luôn khớp với số người đang ở thật */
const typeOf = (h: HH) => { const t = TYPES.find((x) => x.id === h.type); return t && t.s === h.mem.length ? t : undefined; };
export const kindOf = (h: HH) => typeOf(h)?.k ?? (h.mem.length < 2 ? 'Một mình' : 'Gia đình');
export const kindLine = (h: HH) => typeOf(h)?.n ?? (h.mem.length < 2 ? 'ở một mình' : `${h.mem.length} người trong nhà`);
export const famName = (g: Game, h: HH) => { const N = h.mem.map((i) => g.people[i]?.n).filter(Boolean); return N.length < 2 || (h.cast && / – | và |^Đội /.test(h.name)) ? h.name : N.length === 2 ? N.join(' và ') : `${N.slice(0, -1).join(', ')} và ${N[N.length - 1]}`; };
/** Tên nước của khách nước ngoài, rỗng nếu cả nhà là người Việt */
export const natOf = (g: Game, h: HH) => { const f = h.mem.map((i) => g.people[i]?.from).find(Boolean); return f ? NATION[f]?.n ?? '' : ''; };
