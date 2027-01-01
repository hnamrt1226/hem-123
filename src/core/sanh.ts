/** Sảnh dịch vụ tầng trệt: khách tới dùng theo nhu cầu, mỗi lượt xong là tiền tự vào quỹ.
 * Mỗi nhịp 10 phút rút thăm theo hạt giống và số nhịp, nên mở lại bản lưu không bao giờ tính hai lần. */
import type { Game } from './types';
import { CHAINS, type Chain, SYSM } from '../content/house';
import { CTX } from '../content/people';
import { gop } from './money';
import { bikesNow, rank, residents } from './home';
import { tickDay, tickMin, ym } from './cal';
import { hot, raining, rainOn } from './weather';
import { rnd } from './rng';
import { dangNgap } from './ngap';

/** a: nhu cầu mỗi người ở một ngày, v: khách ngoài, lo hi: lời mỗi lượt (ngàn), cap: sức phục vụ mỗi ngày theo bậc, h: giờ đông */
interface DV { id: string; n: string; a: number; v: number; lo: number; hi: number; cap: number[]; h: number[]; act: string; x: number }
const gio = (s: string) => s.split('').map(Number);
export const DV: DV[] = [
  { id: 'dvnuoc', n: 'Máy bán nước', a: .22, v: 1.5, lo: 5, hi: 10, cap: [7, 12, 20], h: gio('100001223334544444333322'), act: 'muanuoc', x: 150 },
  { id: 'dvmi', n: 'Máy bán mì', a: .14, v: 1, lo: 5, hi: 10, cap: [6, 10, 17], h: gio('210001343112421112344443'), act: 'muanuoc', x: 202 },
  { id: 'dvgap', n: 'Máy gắp thú', a: .08, v: 1.2, lo: 5, hi: 15, cap: [5, 9, 15], h: gio('000000001122233445666530'), act: 'gapthu', x: 494 },
  { id: 'dvghe', n: 'Ghế massage', a: .07, v: .5, lo: 10, hi: 20, cap: [4, 7, 12], h: gio('000000111111222234566541'), act: 'massage', x: 560 },
  { id: 'dvsac', n: 'Trạm sạc xe điện', a: .16, v: .4, lo: 10, hi: 25, cap: [4, 8, 14], h: gio('332211122222222334555554'), act: 'dattxe', x: 0 } /* đứng cạnh bãi xe, chỗ vẽ ở sacX */,
];
export const DVM: Record<string, DV> = Object.fromEntries(DV.map((d) => [d.id, d]));
export const chainOf = (id: string): Chain => CHAINS.find((c) => c.ids[0] === id)!;
export const dvLv = (g: Game, id: string) => rank(g, chainOf(id).ids);
const MUL = [1, 1.3, 1.6], LOI = [1, 1.25, 1.6];
/** Lời mỗi lượt của một bậc, tính bằng đồng */
export const dvGia = (id: string, lv: number): [number, number] => { const d = DVM[id], k = LOI[Math.max(1, lv) - 1]; return [Math.round(d.lo * k) * 1000, Math.round(d.hi * k) * 1000]; };
/** Số lượt dùng trung bình một ngày */
export function dvLuot(g: Game, id: string, lv: number, day = tickDay(g.tick)): number {
  const d = DVM[id], nguoi = id === 'dvsac' ? bikesNow(g) : residents(g), khach = d.v * CTX[g.ctx].foot * (1 + g.foot / 150), k = id === 'dvnuoc' && hot(day) ? 1.5 : 1;
  return lv < 1 ? 0 : Math.min(d.cap[lv - 1], (nguoi * d.a + khach) * MUL[lv - 1] * k);
}
/** Ước lời mỗi tháng ở một bậc */
export const dvThang = (g: Game, id: string, lv: number) => { if (lv < 1) return 0; const [a, b] = dvGia(id, lv), d = tickDay(g.tick); let s = 0; for (let i = 0; i < 30; i++) s += dvLuot(g, id, lv, d + i); return Math.round((s * (a + b)) / 2 / 1e4) * 1e4; };
const SUM: Record<string, number> = Object.fromEntries(DV.map((d) => [d.id, d.h.reduce((s, x) => s + x, 0) * 6]));
/** Xác suất có một lượt dùng trong mỗi nhịp của giờ này */
export function dvRate(g: Game, id: string, lv: number, tick: number) {
  if (dangNgap(g)) return 0; const day = tickDay(tick), h = Math.floor(tickMin(tick) / 60), w = DVM[id].h[h]; return (dvLuot(g, id, lv, day) * w) / SUM[id];
}
export const dvTrung = (g: Game, id: string, tick: number, p: number) => rnd(g.seed, 'dv', id, tick) < p;
export const dvTien = (g: Game, id: string, lv: number, tick: number) => { const [a, b] = dvGia(id, lv); return Math.round((a + rnd(g.seed, 'dvt', id, tick) * (b - a)) / 1000) * 1000; };
/** Tiền vừa vào, để màn hình thả số bay lên cạnh món đồ. Không lưu lại. */
export const BAY: { g: string; id: string; a: number }[] = [];
export const bay = (g: Game, id: string, a: number) => { BAY.push({ g: g.id, id, a }); if (BAY.length > 24) BAY.shift(); };
const nho = new WeakMap<Game, { k: string; L: { id: string; lv: number; p: number }[] }>();
/** Các máy đang có và xác suất giờ này, tính lại mỗi giờ hoặc khi vừa mua thêm */
function dang(g: Game) {
  const k = Math.floor(g.tick / 6) + '|' + Object.keys(g.b.sys).length + (dangNgap(g) ? 'n' : ''); let c = nho.get(g); if (!c || c.k !== k) { c = { k, L: DV.map((d) => ({ id: d.id, lv: dvLv(g, d.id) })).filter((x) => x.lv > 0).map((x) => ({ ...x, p: dvRate(g, x.id, x.lv, g.tick) })) }; nho.set(g, c); } return c.L;
}
/** Ghi một lượt dùng vào số hôm nay và tháng này */
export function ghi(g: Game, id: string, a: number) { const d = tickDay(g.tick), m = ym(d), s = ((g.dv ??= {})[id] ??= { d, a: 0, n: 0, m, ma: 0, mn: 0 }); if (s.d !== d) { s.d = d; s.a = s.n = 0; } if (s.m !== m) { s.m = m; s.ma = s.mn = 0; } s.a += a; s.n++; s.ma += a; s.mn++; }
export function dvTick(g: Game) {
  for (const x of dang(g)) { if (!dvTrung(g, x.id, g.tick, x.p)) continue; const a = dvTien(g, x.id, x.lv, g.tick); ghi(g, x.id, a); if (x.id === 'dvsac') gop(g, 'xe', a, 'Sạc xe', 'nha'); else gop(g, 'sanh', a, 'Sảnh dịch vụ', 'nha'); bay(g, x.id, a); }
}
/** Hôm nay và tháng này của một máy */
export function dvSo(g: Game, id: string) { const s = g.dv?.[id], d = tickDay(g.tick); return { a: s?.d === d ? s.a : 0, n: s?.d === d ? s.n : 0, ma: s?.m === ym(d) ? s.ma : 0, mn: s?.m === ym(d) ? s.mn : 0 }; }
export const dvTong = (g: Game) => DV.filter((d) => d.id !== 'dvsac').reduce((s, d) => { const x = dvSo(g, d.id); return { a: s.a + x.a, n: s.n + x.n, ma: s.ma + x.ma }; }, { a: 0, n: 0, ma: 0 });
export const isDv = (id: string) => DV.some((d) => chainOf(d.id).ids.includes(id));
