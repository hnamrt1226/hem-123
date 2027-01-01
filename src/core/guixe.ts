/** Gửi xe: phí tháng của người ở, khách ngoài gửi theo lượt, người ở mua thêm hoặc bán bớt xe.
 * Chỗ đã đăng ký luôn được giữ, kể cả khi xe đang đi ngoài đường. Khách lẻ chỉ dùng phần còn lại. */
import { CTX } from '../content/people';
import type { Game, HH } from './types';
import { tickMin } from './cal';
import { baiLv, bikeCap, bikesNow } from './home';
import { gop, today } from './money';
import { clamp, rnd } from './rng';
import { bay, ghi } from './sanh';
export const XEMAX = 200e3, LUOTMAX = 20e3;
export const phiThang = (g: Game) => g.pol.xe ?? 0, phiLuot = (g: Game) => g.pol.xeLuot ?? 5e3;
/** Số chỗ người ở đã đăng ký, không phải số xe đang đậu */
export const dangKy = (g: Game) => Math.min(bikesNow(g), bikeCap(g));
const O = 18, NHIEU = 12;
export interface XeLe { k: string; s: number; den: number; di: number }
/** Xe khách lẻ của khung giờ này. Mỗi chỗ trống mỗi khung tối đa một xe nên không bao giờ lấn chỗ đăng ký. */
export function xeLe(g: Game, tick = g.tick): XeLe[] {
  const n = Math.min(NHIEU, bikeCap(g) - dangKy(g)), o: XeLe[] = []; if (n <= 0) return o; const muc = clamp(1.15 - phiLuot(g) / 16e3, 0, 1) * Math.min(1, .45 * CTX[g.ctx].foot * (1 + g.foot / 150));
  for (let s = 0; s < n; s++) { const le = (s * 7) % O, b = Math.floor((tick + le) / O), d0 = b * O - le, den = d0 + 1 + Math.floor(rnd(g.seed, 'lde', s, b) * 4), h = tickMin(den) / 60; if (rnd(g.seed, 'le', s, b) < muc * (h >= 6 && h < 22 ? 1 : .08)) o.push({ k: `le${s}-${b}`, s, den, di: den + 7 + Math.floor(rnd(g.seed, 'ldi', s, b) * 6) }); } return o;
}
/** Mỗi nhịp: khách lẻ vừa dắt xe vào thì trả tiền */
export function leTick(g: Game) { const a = phiLuot(g); if (a > 0) for (const x of xeLe(g)) if (x.den === g.tick) { gop(g, 'xe', a, 'Gửi xe', 'nha'); ghi(g, 'bai', a); bay(g, 'bai', a); } }
/** Tiền gửi tháng vào quỹ mỗi tối một phần, n là số ngày của tháng */
export function guiNgay(g: Game, n: number) { const a = Math.round((dangKy(g) * phiThang(g)) / n); if (a > 0) { gop(g, 'xe', a, 'Gửi xe', 'nha'); ghi(g, 'bai', a); bay(g, 'bai', a); } }
/** Phí gửi xe làm người có xe vui hay bực */
export const phiSat = (g: Game, h: HH) => { const f = phiThang(g); return !h.bikes ? 0 : f <= 0 ? 2 : f <= 80e3 ? 0 : -Math.min(9, Math.round((f - 80e3) / 14e3) + 1); };
/** Gửi rẻ thì nhiều người hỏi phòng hơn */
export const phiCau = (g: Game) => (phiThang(g) <= 0 ? 1.05 : clamp(1.02 - phiThang(g) / 1.6e6, .88, 1.02));
/** Mỗi tháng có nhà mua thêm hoặc bán bớt xe. Trả về câu kể, hoặc 'xin' khi muốn mua mà bãi đầy. */
export function muaBan(g: Game, h: HH, k: string): string {
  const P = h.mem.map((i) => g.people[i]).filter((p) => p && p.age !== 'kid'), K = [g.seed, h.id, k, 'xe'] as const, r = rnd(...K), lon = P.length, de = P.some((p) => p.goal === 'dành tiền mua xe');
  if (r < (de ? .1 : .035) * (h.bikes < lon ? 1 : h.bikes < lon * 2 ? .3 : 0) && h.buf > h.inc * .35 && P.some((p) => p.age !== 'old')) { if (bikesNow(g) >= bikeCap(g)) return 'xin'; themXe(g, h); return 'mua'; }
  if (h.bikes > 0 && h.taste !== 'mexe' && !P.some((p) => /shipper|tài xế/.test(p.job)) && r > 1 - (phiThang(g) > 120e3 ? .07 : .012)) { h.bikes--; h.buf += h.inc * .2; h.memo.push({ d: today(g), t: 'Bán bớt một chiếc xe' }); return 'ban'; } return '';
}
export function themXe(g: Game, h: HH) { h.bikes++; h.buf = Math.max(0, h.buf - h.inc * .3); h.memo.push({ d: today(g), t: 'Mua xe mới' }); }
export const hetBac = (g: Game) => baiLv(g) >= 5;
