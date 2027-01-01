import { CHUNG, suaHet } from './hong';
/** Khu trọ thứ hai. Mỗi khu là một ván đầy đủ, dùng lại toàn bộ phòng, hợp đồng, khách. Khu đang mở giữ ví chung và danh sách các khu kia ở g.lo. */
import type { Game } from './types';

import { CAST } from '../content/people';
import { clamp, hash } from './rng';
import { ym, ymd } from './cal';
import { collectReady, nid, post, today } from './money';
import { bust, conOf, homes, living, market, U } from './home';
import { acceptSign, acceptStall, fixLeak, mkUnit } from './estate';
import { makeHH, negotiate } from './guest';

import { info } from './life';
import { decide, view } from './story';

export interface KhuDef { id: string; n: string; gia: number; ctx: string; khach: string; lam: string; chuyen: string; co: string; mk: Partial<Game['mk']> }
export const KHU: KhuDef[] = [
  { id: 'dat', n: 'Mảnh đất bên cạnh', gia: 900e6, ctx: 'dancu', khach: 'Gia đình, khách quen ở lâu', lam: 'Ít quán, khách ổn định', chuyen: 'Đám cưới, vườn xoài, hai dãy nhà hát đối', co: 'Đất trống, có sẵn khung bốn phòng', mk: { cap: 6, foot: -6 } },
  { id: 'tro', n: 'Dãy trọ cũ', gia: 1_200e6, ctx: 'cho', khach: 'Người lao động, thuê giá mềm', lam: 'Hàng ăn sáng, sửa đồ', chuyen: 'Ống nước cũ, khách xưa quay về', co: 'Hai tầng, tám phòng cũ, có người đang ở', mk: { dan: 16, cap: -14 } },
  { id: 'khucn', n: 'Đất gần khu công nghiệp', gia: 1_400e6, ctx: 'xuong', khach: 'Công nhân, thợ máy, người làm ca', lam: 'Quán ăn sớm, ăn khuya', chuyen: 'Đổi ca, nhà máy tuyển người', co: 'Một dãy bốn phòng mới xây', mk: { dan: 20, foot: 6 } },
  { id: 'daihoc', n: 'Đất gần trường đại học', gia: 1_800e6, ctx: 'truong', khach: 'Sinh viên, nhóm ở ghép, giảng viên trẻ', lam: 'Trà, đồ ăn vặt, sách cũ', chuyen: 'Mùa nhập học, tuần thi, tốt nghiệp', co: 'Một dãy bốn phòng mới xây', mk: { ghep: 20, foot: 8 } },
  { id: 'matien', n: 'Nhà mặt tiền', gia: 2_600e6, ctx: 'cho', khach: 'Dân văn phòng, khách trả giá cao', lam: 'Mặt bằng và biển quảng cáo được giá', chuyen: 'Đoàn phim, vỉa hè, giành chỗ treo biển', co: 'Hai căn hộ đã sửa đẹp', mk: { cap: 18, mb: 26, foot: 22, dan: -8 } },
];
export const KHUM: Record<string, KhuDef> = Object.fromEntries(KHU.map((k) => [k.id, k]));
export const tenKhu = (g: Game) => (g.khu ? KHUM[g.khu].n : 'Hẻm cũ');
/** Tất cả khu, khu đang mở đứng đầu */
export const moiKhu = (g: Game): Game[] => [g, ...(g.lo ?? [])];
/** Ván gốc ở hẻm cũ, nơi giữ cốt truyện, mục tiêu và album */
export const goc = (g: Game): Game => moiKhu(g).find((x) => !x.khu) ?? g;
export const moDat = (g: Game) => moiKhu(g).some((x) => x.b.floors >= 10);
/** Công người trông coi một khu mỗi tháng */
export const CONG = 1.5e6;

/** Dựng một khu mới bằng đúng khuôn ván chơi. tao = hàm newGame, truyền vào để tránh nối vòng giữa các tệp. */
export function dungKhu(g: Game, id: string, tao: (o: { seed: number; ctx: string; name: string }) => Game): Game {
  const K = KHUM[id], G = goc(g), x = tao({ seed: hash(G.seed, 'khu', id) >>> 0, ctx: K.ctx, name: K.n }), d = today(g); x.tick = g.tick; x.gioN = Math.floor(g.tick / 6); x.khu = id; x.bn = G.bn; x.cash = x.cash0 = x.esc = x.esc0 = 0; x.people = {}; x.hhs = {}; x.con = []; x.guests = []; x.arcs = []; x.msgs = []; x.chat = []; x.recent = []; x.follow = []; x.mon = []; x.led = []; x.inv = []; x.books = {}; x.pl = {};
  for (const k in K.mk) x.mk[k as keyof Game['mk']] = x.mk0[k as keyof Game['mk']] = clamp(100 + K.mk[k as keyof Game['mk']]!, 50, 160); for (const c of CAST) x.castSeen[c.id] = d; x.lastStory = d; x.lastBig = d; x.lastCast = d; x.rep = Math.round(45 + G.rep * .2); x.flags = { start: d, hd: 99, mo: 1, nn: 1, goCua: d - ymd(d).d + 1 }; x.news = [{ d, t: `${K.n}: ${K.khach.toLowerCase()}.`, sure: true }]; if (K.mk.foot) x.foot = K.mk.foot;
  x.b = { cols: 4, floors: 1, units: [], sys: {}, dec: [], roof: [] }; const them = (f: number, c: number, k: string, st: 'home' | 'frame' = 'home') => { const u = mkUnit(x, f, c, k, st); x.b.units.push(u); return u; };
  if (id === 'dat') for (let c = 0; c < 4; c++) them(0, c, '', 'frame'); else if (id === 'matien') for (const c of [0, 2]) { const u = them(0, c, 'canho'); u.fin.reno = { t: 3, w: 0 }; u.fin.wc = { t: 3, w: 0 }; u.fin.cool = { t: 3, w: 0 }; u.fin.bed = { t: 3, w: 0 }; }
  else { if (id === 'tro') x.b.floors = 2; for (let f = 0; f < x.b.floors; f++) for (let c = 0; c < 4; c++) { const u = them(f, c, 'tro'); if (id === 'tro') { for (const s in u.fin) u.fin[s].w = 40; } else { u.fin.reno = { t: 2, w: 0 }; u.fin.wc = { t: 2, w: 0 }; } } }
  bust(); if (id === 'tro') for (const u of x.b.units.slice(0, 5)) { const h = makeHH(x, 'cu' + u.id, u).h, rent = Math.round(Math.min(market(x, u) * .9, h.max) / 5e4) * 5e4; h.st = 'in'; h.since = d - 200; h.sat = 52; h.s0 = 52; h.memo.push({ d: d - 200, t: 'Ở đây từ thời chủ cũ' }); x.con.push({ id: nid(x, 'c'), u: u.id, h: h.id, rent, dep: 0, term: 0, start: d - 200, end: null, st: 'active', leave: null }); }
  bust(); return x;
}
export function muaKhu(g: Game, id: string, tao: Parameters<typeof dungKhu>[2]): string {
  const K = KHUM[id]; if (!K || moiKhu(g).some((x) => x.khu === id)) return 'Đã có khu này'; if (!moDat(g)) return 'Cần xây đủ 10 tầng'; if (g.cash < K.gia) return 'Chưa đủ tiền';
  const x = dungKhu(g, id, tao); post(g, 'xay', -K.gia, `Mua ${K.n.toLowerCase()}`, { at: 'nha' }); (g.lo ??= []).push(x); const G = goc(g); (G.muaNgay ??= {})[id] = today(g); info(g, `Mua ${K.n.toLowerCase()}`, `${K.co}. Bạn qua đó coi lúc nào cũng được. Khi bạn ở khu khác, người trông coi lo thu tiền và cho thuê.`); bust(); return '';
}
/** Gộp tiền phát sinh ở khu không mở vào ví chung. Mỗi ngày một dòng cho mỗi khu. */
function gop(g: Game, x: Game) {
  const a = x.cash; if (!a) return; const d = today(g), dong = (y: Game, v: number, at: string, t: string) => { const L = y.led.length ? y.led.slice(-12).find((l) => l.k === 'lienkhu' && l.d === d && l.at === at) : undefined; if (!L || (v < 0 && y.cash + v < 0)) { post(y, 'lienkhu', v, t, { at }); return; } y.cash += v; L.a += v; const k = Object.keys(y.books).find((m) => m === ym(d))!; y.books[k].lienkhu = (y.books[k].lienkhu ?? 0) + v; };
  dong(x, -a, 'chung', 'Chuyển về ví chung'); dong(g, a, 'khu:' + (x.khu ?? 'hem'), `${tenKhu(x)}, thu trừ chi`);
}
/** Người trông coi: thu tiền, cho thuê, trả lời chuyện thường, sửa đồ hư. Không tự xây hay nâng cấp. */
export function trong(x: Game) {
  const d = today(x); collectReady(x); for (const m of [...x.msgs]) { if (m.done) { m.read = true; continue; } const v = view(x, m); if (!v || !v.ch.length) continue; const free = v.ch.map((c, i) => (c.ok && !c.hint ? i : -1)).filter((i) => i >= 0), i = free.length ? (['gen', 'chung', 'ghep', 'tach', 'hong'].includes(m.kind) ? free[free.length - 1] : free[0]) : v.ch.findIndex((c) => c.ok); if (i >= 0) decide(x, m.id, i); m.read = true; }
  for (const q of [...x.guests]) { const u = U(x, q.unit); if (!x.guests.includes(q) || !u || conOf(x, u.id)) continue; if (q.neg.st === 'moi') negotiate(x, q, { a: 'xem' }); for (let k = 0; k < 4 && x.guests.includes(q) && (q.neg.st === 'ban' || q.neg.st === 'chot'); k++) negotiate(x, q, q.neg.offer < market(x, u) * .82 ? { a: 'tuchoi' } : { a: 'dongy' }); }
  const leak = x.b.units.find((u) => u.st === 'leak'); if (leak) fixLeak(x, leak); if (x.cash > 15e6) { for (const u of homes(x)) suaHet(x, u.id); suaHet(x, CHUNG); } for (const o of [...x.offers]) if (o.kind === 'stall') acceptStall(x, o, 'fix', o.price, false); else acceptSign(x, o, { price: o.price, lit: !!o.lit, off: 22 });
  if (ymd(d).d === 1 && living(x).length) post(x, 'chung', -CONG, 'Công người trông coi', { at: 'chung' });
}
/** Tính một giờ của khu không mở. Ví chung được cho mượn trong lúc tính để khu đó không tưởng mình hết tiền. */
function motGio(g: Game, x: Game, H: number, nhip: (x: Game) => void) {
  const vi = Math.max(0, g.cash); x.tick = H * 6 - 1; x.cash += vi; x.cash0 += vi; nhip(x); if (H % 24 === 13) trong(x); x.cash -= vi; x.cash0 -= vi; x.gioN = H; x.tick = g.tick; gop(g, x);
}
/** Mỗi khu tính ở một nhịp 10 phút khác nhau trong giờ để máy không bị khựng. gioN là giờ đã tính xong, nên lưu rồi mở lại cũng không sót, không trùng. */
export function chayNgam(g: Game, nhip: (x: Game) => void) { const H = Math.floor(g.tick / 6); (g.lo ?? []).forEach((x, i) => { if ((x.gioN ?? H - 1) < H && g.tick % 6 >= i % 6) motGio(g, x, H, nhip); else x.tick = g.tick; }); }
/** Đổi khu đang xem. Ví, tên người chơi và các mẹo đã đọc đi theo. */
export function doiKhu(g: Game, id: string, nhip: (x: Game) => void): Game {
  const x = (g.lo ?? []).find((y) => (y.khu ?? 'hem') === id); if (!x) return g; const H = Math.floor(g.tick / 6); if ((x.gioN ?? H - 1) < H) motGio(g, x, H, nhip); const rest = g.lo!.filter((y) => y !== x), c = g.cash; delete g.lo; if (c) { post(g, 'lienkhu', -c, 'Ví chung đi theo bạn', { at: 'chung' }); post(x, 'lienkhu', c, 'Ví chung đi theo bạn', { at: 'chung' }); }
  g.gioN = Math.floor(g.tick / 6); x.lo = [g, ...rest]; x.me = g.me; for (const k in g.flags) if (/^(tip_|mo_)/.test(k)) x.flags[k] = g.flags[k]; for (const k of ['amD', 'amB', 'phasan', 'hetvan']) if (g.flags[k] === undefined) delete x.flags[k]; else x.flags[k] = g.flags[k]; /* ví chung nên chuyện phá sản cũng chung */ const d = today(g); x.flags.goCua = g.flags.goCua ?? d - ymd(d).d + 1; bust(); return x;
}
/** Số liệu gọn của một khu */
export function tomTat(x: Game) { const H = homes(x), P = Object.keys(x.books).sort(), k = ym(today(x)), prev = P.filter((q) => q < k).pop(), b = (q?: string) => Object.entries((q && x.books[q]) || {}).reduce((s, [n, v]) => s + (['esc', 'lienkhu', 'xay', 'huyxay', 'vay', 'travay', 'ung', 'traung'].includes(n) ? 0 : v), 0); return { phong: H.length, o: living(x).length, tang: x.b.floors, thang: b(prev), nay: b(k), cho: x.msgs.filter((m) => !m.done).length }; }
