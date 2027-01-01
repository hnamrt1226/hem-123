/** Khách nói gì: gom hoàn cảnh thật của người đó, rồi chọn câu trong kho thoai.txt. Không câu nào bịa ra chuyện không có. */
import { DAY, nang, song } from './song';
import THOAI from '../content/thoai.txt?raw';
import type { Game, HH, Person } from './types';
import { phiSat } from './guixe';
import { bienLv, bienNow } from './bien';
import { ymd, tetDay, season } from './cal';
import { conH, hasSys, lift, living, U } from './home';
import { dungChung, hongO, CHUNG } from './hong';
import { HONGM, slotHong } from '../content/hong';
import { today } from './money';
import { headP, known, pairOf } from './soc';
import { raining } from './weather';

/** thuong kem, hong yêu, vui vàng, do bực, xanh mãn nguyện, xam buồn ngủ hoặc mệt */
export type Mau = 'thuong' | 'hong' | 'vui' | 'do' | 'xanh' | 'xam';
export interface Cau { s: string; m: Mau }
export const LOI: Record<string, Cau[]> = {}, DOI: Record<string, string[][]> = {};
{ let k = '', m: Mau = 'thuong', D: string[] | null = null; for (const l of THOAI.split(/\r?\n/)) { if (!l) continue; if (l[0] === '@') { const [a, b] = l.slice(1).split('|'); k = a; m = b as Mau; } else if (l[0] === '=') { D = []; (DOI[l.slice(1)] ??= []).push(D); } else if (l[0] === '-' && D) D.push(l.slice(1)); else (LOI[k] ??= []).push({ s: l, m }); } }

const VP = /văn phòng|kế toán|lập trình|thiết kế|marketing|ngân hàng|hành chính|nhân sự|kỹ sư|kiểm toán|biên tập|công ty|telesale|lễ tân/i, THO = /thợ|công nhân|xây|phụ hồ|cơ khí|bốc|may|kho/i;
const TEN = { cool: 'hong_cool', wc: 'hong_wc', bed: 'hong_bed' } as Record<string, string>, RIENG: Record<string, string> = { dien: 'hong_den', odien: 'hong_den', cuaket: 'hong_cua', khoa: 'hong_cua', tham: 'hong_dot', nuoctren: 'hong_dot', router: 'hong_net' };
export const gioBuoi = (h: number) => (h < 5 || h >= 23 ? 'khuya' : h < 10 ? 'sang' : h < 14 ? 'trua' : h < 18 ? 'chieu' : 'toi');
const nam = (g: Game, h: HH) => Math.floor((today(g) - h.since) / 365);
/** Hoàn cảnh của một nhà lúc này, mỗi mục có sức nặng. Chuyện vừa xảy ra nặng hơn chuyện ngày thường. */
export function hoanCanh(g: Game, h: HH, p: Person, hour: number): [string, number][] {
  const d = today(g), y = ymd(d), c = conH(g, h.id), u = c && U(g, c.u), O: [string, number][] = [], them = (k: string, w: number) => { if (LOI[k]) O.push([k, w]); }; if (!c || !u) return [['any', 1]];
  them(gioBuoi(hour), 4); them('any', 5); const w = (d + 3) % 7; if (w === 0 && p.shift !== 'n') them('thu2', 2); if (w > 4) them('cuoituan', 2);
  if (p.shift === 's') them('sv', 4); else if (p.shift === 'f') them('free', 4); else if (THO.test(p.job)) them('tho', 3); else if (VP.test(p.job)) them('vp', 4); if (p.shift === 'n') them('dem', 4);
  const F = Object.values(u.fin).filter((f) => f.t), tb = F.reduce((s, f) => s + f.t, 0) / Math.max(1, F.length), moi = F.some((f) => f.d !== undefined && d - f.d < 15 && f.d > h.since); if (moi) them('moido', 9); else if (tb <= 1.6) them('lv1', 4);
  for (const x of [...hongO(g, u.id), ...hongO(g, CHUNG).filter((x) => HONGM[x.k] && dungChung(g, h, HONGM[x.k].slot))]) { const k = RIENG[x.k] ?? TEN[slotHong(x.k)]; if (x.u !== CHUNG) them('hong', x.hen !== undefined ? 1 : 3); if (k) them(k, x.hen !== undefined ? 2 : 6); }
  { const no = g.inv.filter((i) => i.con === c.id && i.st === 'open'), qua = no.some((i) => i.due < d); if (qua) them('no', 7); else if (no.some((i) => i.kind === 'thue')) them('tien', y.d <= 6 ? 6 : 2); else if (y.d <= 9 && g.inv.some((i) => i.con === c.id && i.kind === 'thue' && i.st === 'paid' && i.pays.some((q) => d - q.d < 4))) them('dadong', 6); if (h.buf < 5e5) them('dutien', 3); }
  if (raining(g, d, hour)) them('mua', 6); else if (hour >= 10 && hour < 17 && season(d) === 'nang' && (u.fin.cool?.t ?? 0) < 3) them('nong', 5); const T = tetDay(y.y).day - d; if (T > 0 && T < 24) them('tet', 4);
  if (h.pet && h.petName) them('pet', 3); const b = bienNow(g); if (b) { them('bien_' + b.partner, 2.5); if (bienLv(g) >= 4 && b.lit && (hour >= 19 || hour < 5) && u.f <= 3) them('bien_led', 3); }
  // trí nhớ: chuyện chủ trọ đã làm với họ, càng mới càng hay nhắc
  for (const [re, k, lau, sw] of NHO) if (h.memo.some((x) => d - x.d < lau && re.test(x.t))) them(k, sw);
  const n = nam(g, h); if (n >= 3) them('lau3', 2); if (n >= 1) them('lau1', 1.5); if (!g.khu && h.since <= (g.flags.start ?? 0) + 40 && g.b.floors >= 4) them('dau', 3); if (d - h.since < 20) them('moivo', 6); if (c.leave) them('sapdi', 9);
  if (lift(g) && u.f >= 2) them('maychi', .8); if (g.jobs.some((j) => j.kind === 'floor' && j.began !== null)) them('xay', 3); if (d - (g.flags.tangmoi ?? -999) < 30) them('xayxong', 4); if (hasSys(g, 'baove')) them('baove', 1); else if (hasSys(g, 'camera')) them('antoan', 1);
  for (const q of song(g, u)) { const n = nang(g, h, q.id); if (!n) continue; if (q.lv < 0) them('d_' + q.id, (q.lv < -1 ? 5 : 2.5) * n); else if (q.lv > 0) them('c_' + q.id, DAY[q.id].ids.some((k) => g.b.sys[k] && d - g.b.sys[k].d < 45) ? 6 * n : .8 * n); }
  if (g.pol.dienCao) them('diencao', 4); { const px = phiSat(g, h); if (px < -1) them('phixe', 5); else if (px > 0) them('xefree', 1.2); }
  if (h.sat >= 74) them('vui', 3); if (h.sat < 42) them('buon', 6); if (h.mem.some((i) => g.people[i]?.age === 'kid')) them('con', 3);
  for (const { P, o } of known(g, h)) if (o.h !== h) { const k = quanHe(g, P); if (k === 'cu' && d - (P.ex ?? 0) < 150) them('chiatay', 5); else if (LOI[k]) O.push([k + ':' + o.p.n, k === 'ban' ? 1.5 : 3]); }
  return O;
}
const NHO: [RegExp, string, number, number][] = [[/Được sửa nhanh/, 'suanhanh', 40, 4], [/Chờ sửa lâu|phải chờ/, 'suacham', 60, 4], [/cho khất/, 'khat', 90, 3], [/Bị mất .*xe/i, 'matxe', 200, 4], [/Bị mất/, 'matdo', 90, 3], [/Tăng thu nhập|việc mới/, 'giau', 30, 4], [/Bị giảm thu nhập|Mất việc|chi bất ngờ/, 'dutien', 60, 4], [/được giúp|được hỗ trợ/i, 'giupdo', 200, 2], [/không vui/, 'giandoi', 60, 3], [/Đổi (từ )?phòng/, 'doiphong', 60, 3]];
type PairT = NonNullable<ReturnType<typeof pairOf>>;
export function quanHe(g: Game, P: PairT): string { return ['yeu', 'chung', 'cuoi'].includes(P.tinh) ? 'yeu' : P.ex !== undefined ? 'cu' : P.gh >= 2 ? 'ghet' : P.tinh === 'timhieu' || P.s[0] > 0 && P.s[1] > 0 ? 'crush' : P.fr >= 4 ? 'ban' : P.fr <= 1 ? 'moi' : 'any'; }
/** Câu vừa nói thì cả nhà trọ nghỉ câu đó một lúc, riêng người nói thì nghỉ lâu hơn */
export class Nho { private chung: string[] = []; private rieng = new Map<string, string[]>();
  roi(id: string, s: string) { return this.chung.includes(s) || !!this.rieng.get(id)?.includes(s); }
  ghi(id: string, s: string) { this.chung.push(s); if (this.chung.length > 40) this.chung.shift(); const L = this.rieng.get(id) ?? []; L.push(s); if (L.length > 30) L.shift(); this.rieng.set(id, L); }
}
const chon = <T,>(L: T[], w: (x: T) => number, r = Math.random()): T | undefined => { let q = r * L.reduce((s, x) => s + w(x), 0); for (const x of L) if ((q -= w(x)) <= 0) return x; return L[L.length - 1]; };
/** Một câu hợp hoàn cảnh, chưa nói gần đây. Trống nếu hết câu. */
export function cauNoi(g: Game, h: HH, p: Person, hour: number, nho: Nho): (Cau & { k: string }) | null {
  const O = hoanCanh(g, h, p, hour); const con = conH(g, h.id), nb = living(g).filter((x) => x !== h && conH(g, x.id)), x = nb.length ? nb[Math.floor(Math.random() * nb.length)] : null;
  for (let i = 0; i < 12; i++) { const o = chon(O, (q) => q[1]); if (!o) return null; const [k, X] = o[0].split(':'), L = LOI[k].filter((c) => !nho.roi(p.id, c.s) && (x || !/\{[NP]\}/.test(c.s))); if (!L.length) continue; const c = L[Math.floor(Math.random() * L.length)]; nho.ghi(p.id, c.s);
    return { k, m: c.m, s: c.s.replaceAll('{X}', X ?? '').replaceAll('{T}', h.petName ?? '').replaceAll('{Y}', String(Math.max(1, nam(g, h)))).replaceAll('{N}', x ? headP(g, x).n : '').replaceAll('{P}', x ? conH(g, x.id)!.u : con?.u ?? '') }; }
  return null;
}
/** Hai người đứng gần nhau nói qua lại 2 tới 4 câu, theo quan hệ và chuyện đang có */
export function doiThoai(g: Game, a: Person, b: Person, ha: HH, hb: HH, hour: number, nho: Nho, nu: (p: Person) => boolean): { L: string[]; k: string } | null {
  const d = today(g), P = pairOf(g, a.id, b.id), q = P ? quanHe(g, P) : ha === hb ? (ha.tags.includes('gop') || /cặp|vợ chồng/i.test(ha.type) ? 'yeu' : 'ban') : 'moi', K: [string, number][] = [[q === 'moi' && d - Math.max(ha.since, hb.since) > 60 ? 'any' : q, 5]]; const kho = q === 'ghet' || q === 'cu';
  if (!kho) { const A = new Set(hoanCanh(g, ha, a, hour).map((x) => x[0])), B = new Set(hoanCanh(g, hb, b, hour).map((x) => x[0])), ca = (k: string) => A.has(k) && B.has(k); K.push(['any', 2.5]); const them = (k: string, w: number, ok: boolean) => { if (ok) K.push([k, w]); };
    them('hong', 3, A.has('hong') && B.has('hong')); them('chu', 2, A.has('moido') || B.has('moido')); them('tien', 3, ca('tien')); them('nong', 2, ca('nong')); them('mua', 3, ca('mua')); them('toi', 1.5, hour >= 20 && hour < 24); them('sang', 1.5, hour >= 5 && hour < 9); them('bien', 1.5, !!bienNow(g)); them('xay', 2, A.has('xay') && A.has('dau')); them('pet', 2, !!hb.pet && /mèo/.test(hb.pet)); them('sv', 2, a.shift === 's' && b.shift === 's'); them('vp', 2, A.has('vp') && B.has('vp')); them('con', 1.5, B.has('con')); them('tet', 2, ca('tet')); them('lau', 1, B.has('lau3')); them('khachmoi', 2, living(g).some((x) => x !== ha && x !== hb && d - x.since < 12 && !!conH(g, x.id))); }
  const moi = living(g).find((x) => x !== ha && x !== hb && d - x.since < 12 && conH(g, x.id)); for (let i = 0; i < 8; i++) { const k = chon(K, (x) => x[1])![0], L = (DOI[k] ?? []).filter((x) => !nho.roi(a.id, x[0])); if (!L.length) continue; const D = L[Math.floor(Math.random() * L.length)]; nho.ghi(a.id, D[0]); return { k, L: D.map((s, j) => vai(s, j % 2 ? b : a, j % 2 ? a : b, nu).replaceAll('{P}', moi ? conH(g, moi.id)!.u : '')) }; }
  return null;
}
/** Trong kho viết sẵn "tui" với "bà". Người nghe là nam thì đổi, hai người chênh tuổi thì xưng cho phải phép. */
export function vai(s: string, me: Person, you: Person, nu: (p: Person) => boolean): string {
  const gia = (p: Person) => p.age === 'old', Y = gia(you) && !gia(me) ? (nu(you) ? 'cô' : 'chú') : gia(me) && !gia(you) ? 'con' : nu(you) ? 'bà' : 'ông', M = gia(you) && !gia(me) ? 'con' : gia(me) && !gia(you) ? (nu(me) ? 'cô' : 'chú') : 'tui', H = (r: string, w: string) => (w[0] === w[0].toUpperCase() ? r[0].toUpperCase() + r.slice(1) : r);
  return s.replace(/(?<!\p{L})(bà|tui)(?!\p{L})/giu, (w) => H(w.toLowerCase() === 'bà' ? Y : M, w));
}
/** Biểu tượng nhỏ khi không nói gì, hợp với chuyện đang có */
export function bieuTuong(g: Game, h: HH, p: Person, hour: number): string { const O = hoanCanh(g, h, p, hour).map((x) => x[0]), has = (k: string) => O.some((x) => x.startsWith(k)), L: string[] = []; if (has('hong')) L.push('cole', 'gian'); if (has('tien') || has('no') || has('dutien')) L.push('tien', 'giot'); if (has('nong')) L.push('giot'); if (has('yeu') || has('crush')) L.push('tim'); if (has('chiatay')) L.push('vo'); if (has('khuya')) L.push('zzz'); if (has('moido') || has('vui')) L.push('vui', 'nhac'); if (has('trua') || has('toi')) L.push('to'); if (!L.length) L.push('hoi', 'nhac', 'to'); return L[Math.floor(Math.random() * L.length)]; }
