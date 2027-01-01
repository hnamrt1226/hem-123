/** Sảnh dịch vụ tầng trệt: nền gạch bông, máy theo bậc, và khách đi tới dùng đúng lúc tiền vào. */
import type { Game } from '../core/types';
import { chainOf, dvLv, DV, dvGia, dvRate, dvTrung } from '../core/sanh';
import { gioBan } from '../core/estate';
import { GIOMAI } from '../core/life';
import { CHAINS, ROOF, SHOP } from '../content/house';
import { tickDay, tickMin } from '../core/cal';
import { BEP, rank, residents } from '../core/home';
import { dangNgap } from '../core/ngap';
import { NVM, type NvId } from '../core/nv';
import { hash, rnd } from '../core/rng';
import { ACT, AX, AY, lookOf, person, type Look } from './people';
import { box, mk, put, R, round, spr, type Cv, type Cx } from './px';
import { floorY, SHAFT, unitX } from './agents';
import { RW } from './room';
export const LH = 112;
/** Máy giặt chung đứng trong sảnh, thu chung như trước chứ không tính lượt */
export const GIATX = 248;
/** Bếp chung đứng giữa ghế massage và trạm sạc */
export const BEPX = 612;
let nen: { k: string; c: Cv } | null = null;
/** Nền sảnh không đổi nên vẽ một lần rồi dán lại */
/** Bốn kiểu sảnh: tường, trần, viền, ốp chân tường, gạch. Bậc cao thêm đèn thả, đèn chùm, tranh */
const KIEU = [
  { t: '#f8dc97', tr: '#fff0c9', v: '#d9b06c', s: '#f1cf84', o: '#79b7a5', od: '#69a594', os: '#8cc6b5', g: ['#f4e7cb', '#cf7f63', '#4f9a88'] },
  { t: '#fbe3d6', tr: '#fff9eb', v: '#e0a594', s: '#f6d5c5', o: '#8ecad6', od: '#72b3c1', os: '#b2e0e6', g: ['#fff9eb', '#b9d6dc', '#f5b942'] },
  { t: '#f3d9b0', tr: '#fff0c9', v: '#a65b48', s: '#ebcb9a', o: '#b9764d', od: '#99583a', os: '#d09366', g: ['#e9cfa6', '#d9b384', '#a65b48'] },
  { t: '#f4f0e6', tr: '#ffffff', v: '#d9a441', s: '#e6e0d2', o: '#48506d', od: '#3a4059', os: '#6a7396', g: ['#fbfaf4', '#d5dbe0', '#d9a441'] },
];
const dep = (g: Game) => rank(g, chainOf('sanhdep').ids);
function nenSanh(W: number, lv: number): Cv {
  const k = W + '|' + lv, Q = KIEU[lv]; if (nen?.k === k) return nen.c; const [c, x] = mk(W, LH); R(x, 0, 0, W, LH, Q.t); R(x, 0, 0, W, 9, Q.tr); R(x, 0, 9, W, 1, Q.v); for (let i = 0; i < W; i += 46) R(x, i, 10, 1, 52, Q.s);
  R(x, 0, 62, W, 34, Q.o); R(x, 0, 60, W, 3, lv === 3 ? Q.v : '#fff5d9'); for (let i = 0; i < W; i += lv === 2 ? 9 : 15) { R(x, i, 63, 1, 33, Q.od); if (lv !== 2) R(x, i + 3, 67, 9, 1, Q.os); } if (lv < 2) for (const j of [74, 85]) R(x, 0, j, W, 1, Q.od);
  R(x, 0, 96, W, 16, Q.g[0]); R(x, 0, 96, W, 1, lv === 3 ? Q.v : '#8b6a52');
  if (lv === 3) for (let i = 0; i < W; i += 28) { R(x, i, 97, 1, 15, Q.g[1]); R(x, i + 5, 101, 12, 1, Q.g[1]); R(x, i + 16, 104, 7, 1, Q.g[1]); } else if (lv === 2) for (let j = 0; j < 3; j++) { R(x, 0, 101 + j * 5, W, 1, Q.g[1]); for (let i = j * 13; i < W; i += 40) R(x, i, 97 + j * 5, 1, 5, Q.g[1]); } else for (let i = 0, n = 0; i < W; i += 14, n++) for (const j of [0, 1]) { const a = (n + j) % 2; R(x, i, 97 + j * 8, 14, 7, Q.g[a]); if (!lv) { R(x, i + 5, 99 + j * 8, 4, 3, a ? Q.g[0] : Q.g[2]); R(x, i + 6, 98 + j * 8, 2, 5, a ? Q.g[0] : Q.g[2]); } }
  if (lv > 1) for (const [a, q] of [[236, 'c'], [318, 'P'], [520, 'g'], [668, 'Y']] as const) if (a < W - 30) { box(x, a, 28, 16, 20, lv === 3 ? 'Y' : 'n'); R(x, a + 3, 31, 10, 14, q); R(x, a + 3, 39, 10, 6, 'W'); R(x, a + 6, 34, 4, 4, 'W'); }
  if (lv > 1) { R(x, 328, 99, 76, 10, lv === 3 ? '#8e4a5d' : '#cf7f63'); R(x, 331, 101, 70, 1, '#ffdb99'); R(x, 331, 106, 70, 1, '#ffdb99'); }
  // hộp thư, bảng tin, tranh treo tường
  for (let i = 0; i < 6; i++) { box(x, 8 + (i % 3) * 13, 24 + Math.floor(i / 3) * 12, 12, 11, i % 2 ? 's' : 'S'); R(x, 11 + (i % 3) * 13, 28 + Math.floor(i / 3) * 12, 6, 1, 'I'); } box(x, 338, 24, 46, 30, 'n'); R(x, 341, 27, 40, 24, '#e9cf9a'); for (const [a, b, q] of [[343, 29, 'W'], [356, 30, 'Y'], [368, 28, 'P'], [345, 40, 'c'], [360, 41, 'W']] as const) R(x, a, b, 10, 8, q);
  for (const a of [46, 196, 356, 486, 626]) { if (a > W - 50) break; if (lv < 2) { R(x, a, 3, 46, 4, 'I'); R(x, a + 1, 4, 44, 2, 'W'); } else if (lv === 2) for (const e of [4, 32]) { R(x, a + e + 4, 0, 1, 9, 'I'); round(x, a + e, 8, 10, 8, 'Y'); R(x, a + e + 3, 13, 4, 2, 'W'); } else { R(x, a + 22, 0, 2, 6, 'Y'); round(x, a + 8, 5, 30, 7, 'Y'); for (let i = 0; i < 5; i++) { R(x, a + 10 + i * 6, 12, 2, 4, 'W'); R(x, a + 10 + i * 6, 16, 2, 1, 'c'); } } } nen = { k, c }; return c;
}
const GHE = [[394, 'chairp'], [412, 'chairp'], [430, 'chairp'], [450, 'bigplant']] as const;
/** Chân máy đứng trên nền */
const BASE = -12, chieuCao = (id: string, lv: number) => spr(chainOf(id).ico[lv - 1])?.height ?? 50;
export const mayH = (g: Game, id: string) => chieuCao(id, Math.max(1, dvLv(g, id)));
/** Ô bấm của từng máy, có cả chỗ còn trống */
export const oMay = (g: Game) => DV.map((d) => { const lv = dvLv(g, d.id), w = Math.max(44, lv ? spr(chainOf(d.id).ico[lv - 1])?.width ?? 44 : 44); return { id: d.id, lv, x: d.x - w / 2, w, y: BASE - 74, h: 80 }; });
export function veSanh(x: Cx, g: Game, bw: number, t: number, dung: Set<string>, xay: boolean, dark: number, txt: (s: string, a: number, b: number, px: number, c: string) => void) {
  const W = bw - SHAFT - 4; const ld = dep(g); x.drawImage(nenSanh(W, ld), SHAFT, -LH); R(x, SHAFT - 3, -LH, 3, LH, 'I'); if (dark > .3) { x.globalAlpha = .16; for (const a of [46, 196, 356, 486, 626]) for (let i = 0; i < 4; i++) R(x, SHAFT + a - 4 - i * 9, -LH + 8 + i * 13, 54 + i * 18, 13, '#fff3c0'); x.globalAlpha = 1; }
  if (ld < 2) for (const [a, k] of GHE) put(x, k, a, BASE + 3); else { put(x, ld === 3 ? 'sofa3' : 'sofa2', 391, BASE + 3); put(x, 'bigplant', 452, BASE + 3); put(x, 'bigplant', 326, BASE + 3); } const bep = rank(g, BEP); if (!bep && (!g.b.dec.length || bw > 700)) put(x, 'plants', 630, BASE + 2);
  if (bep) { const k = 'i_bep' + bep, v = spr(k); R(x, BEPX + 2, BASE - 1, (v?.width ?? 60) - 4, 3, 'rgba(50,38,60,.28)'); put(x, k, BEPX, BASE); if (dung.has('bep')) for (let i = 0; i < 4; i++) { const q = (t * .7 + i / 4) % 1; x.globalAlpha = .8 * (1 - q); round(x, BEPX + 9 + (i % 2) * 15 + Math.sin(t * 2 + i) * 2, BASE - 38 - q * 20, 4, 4, 'W'); } x.globalAlpha = 1; }
  { const c = CHAINS.find((q) => q.ids[0] === 'maygiat')!, n = rank(g, c.ids), v = n ? spr(c.ico[n - 1]) : null; if (v) { const q = dung.has('maygiat'), lac = q && Math.floor(t * 12) % 2 ? 1 : 0; put(x, c.ico[n - 1], GIATX + lac, BASE); if (q) for (let i = 0; i < 4; i++) { const k = (t * .7 + i / 4) % 1; x.globalAlpha = .9 * (1 - k); round(x, GIATX + 6 + i * 9 + Math.sin(t * 2 + i) * 3, BASE - v.height - 2 - k * 18, 5, 5, 'W'); R(x, GIATX + 8 + i * 9 + Math.sin(t * 2 + i) * 3, BASE - v.height - 1 - k * 18, 2, 2, 'c'); } x.globalAlpha = 1; } }
  for (const o of oMay(g)) {
    const cx = o.x + o.w / 2; if (!o.lv) { if (xay) { const k = Math.sin(t * 4) > 0 ? 1 : 0; x.globalAlpha = .75; round(x, cx - 17, BASE - 44 - k, 34, 34, 'W'); x.globalAlpha = 1; R(x, cx - 2, BASE - 37 - k, 4, 20, 'G'); R(x, cx - 10, BASE - 29 - k, 20, 4, 'G'); } for (const a of [-20, 12]) R(x, cx + a, BASE + 1, 8, 1, '#8b6a52'); continue; }
    const k = chainOf(o.id).ico[o.lv - 1], c = spr(k)!, l = Math.round(cx - c.width / 2), top = BASE - c.height, chay = dung.has(o.id), f = Math.floor(t * 6); R(x, l + 2, BASE - 1, c.width - 4, 3, 'rgba(50,38,60,.28)'); put(x, k, l, BASE);
    if (chay) {
      if (o.id === 'dvmi') for (let i = 0; i < 3; i++) { const q = (t * .8 + i / 3) % 1; x.globalAlpha = .8 * (1 - q); R(x, cx - 7 + i * 6 + Math.sin(t * 3 + i) * 2, top + 30 - q * 24, 3, 5, 'W'); }
      x.globalAlpha = 1; if (o.id === 'dvnuoc') { R(x, l + 3, top + 9, c.width - 14, 1, f % 2 ? 'W' : 'c'); const q = (t * 1.3) % 1; R(x, l + 9, top + 14 + q * 30, 4, 6, 'Y'); } if (o.id === 'dvgap') { const a = l + 9 + (Math.sin(t * 1.6) + 1) * (c.width / (o.lv > 2 ? 2 : 1) - 20) / 2, h = 6 + (Math.sin(t * 2.3) + 1) * 4; R(x, a, top + 17, 1, h, 'I'); R(x, a - 3, top + 17 + h, 7, 2, 'I'); R(x, a - 3, top + 19 + h, 2, 3, 'I'); R(x, a + 2, top + 19 + h, 2, 3, 'I'); for (let i = 0; i < 5; i++) R(x, l + 3 + i * 6, top + 1, 3, 2, (f + i) % 2 ? 'Y' : 'R'); }
      if (o.id === 'dvsac') { put(x, 'bike', l + c.width - 4, BASE + 4, f % 2 ? 'm' : 'G'); R(x, cx - 3, top - 7 - (f % 3), 4, 3, 'Y'); R(x, cx - 1, top - 4 - (f % 3), 4, 3, 'Y'); }
    }
    const [a, b] = dvGia(o.id, o.lv), s = `${a / 1e3}–${b / 1e3}k`; box(x, cx - 14, top - 14, 28, 9, 'D'); txt(s, cx, top - 7, 6, '#ffe7a6');
  }
}

/* ---------- KHÁCH TỚI DÙNG ---------- */
/** k món đang dùng, T nhịp tiền vào, U số nhịp đứng dùng, P đường đi, hang thứ tự đứng chờ */
export interface Luot { k: string; T: number; U: number; N: number; P: [number, number][]; L: Look; pid: string; act: string; ngoi: boolean; sac: boolean }
const LEAD = 96, RA = 9;
const dai = (P: [number, number][]) => P.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
/** Mỗi món đứng dùng bao nhiêu nhịp ở tốc độ thường, đủ lâu để nhìn thấy. Chạy nhanh thì đứng ngắn lại để thấy người ra vào liên tục */
const LAU: Record<string, number> = { dvghe: 44, maygiat: 36, bep: 30, dvgap: 34, dvmi: 22, dvnuoc: 20, dvsac: 32 }, NGAN = (toc: number) => (toc >= 4 ? .35 : toc >= 2 ? .55 : 1);
const MAYGIAT = CHAINS.find((q) => q.ids[0] === 'maygiat')!.ids, GIOGIAT = '000000233322211122445542'.split('').map(Number);
/** Lượt giặt mỗi nhịp: tiền máy giặt tính theo tháng nên lượt này chỉ để thấy người ở xuống giặt */
const giatP = (g: Game, h: number) => { const n = rank(g, MAYGIAT); return n && !dangNgap(g) ? (Math.min([0, 7, 11, 16][n], 2 + residents(g) * .3) * GIOGIAT[Math.floor(h)]) / (GIOGIAT.reduce((a, b) => a + b, 0) * 6) : 0; };
const GIOBEP = '000001342112431112455321'.split('').map(Number);
/** Người ở xuống nấu ăn, đông vào giờ cơm */
const bepP = (g: Game, h: number) => { const n = rank(g, BEP); return n && !dangNgap(g) ? (Math.min([0, 7, 10, 14, 18, 24][n], 2 + residents(g) * .4) * GIOBEP[Math.floor(h)]) / (GIOBEP.reduce((a, b) => a + b, 0) * 6) : 0; };
/** Việc chỉ người ở mới xuống làm */
const CHUNG = (k: string) => k === 'maygiat' || k === 'bep';
/** Xem trước ai sắp tới dùng món nào. Dùng đúng phép tính của lõi nên khách tới nơi, dùng xong là tiền vào. */
export class KhachDung {
  L: Luot[] = []; private sig = ''; private den = -1; private gio = new Map<string, number>(); private ngan = 1;
  cap(g: Game, bw: number, stallX: (s: string) => number, nha: { id: string; u: string; L: Look; ok: boolean }[], toc = 1) {
    if (toc) this.ngan = NGAN(toc); const mo = DV.map((d) => dvLv(g, d.id)).join('') + g.stalls.filter((s) => s.st === 'active').map((s) => s.id + s.ng).join() + g.b.roof.map((r) => r.id).join() + g.b.floors + rank(g, MAYGIAT) + 'b' + rank(g, BEP) + dangNgap(g), s = g.id + mo + residents(g) + '|' + this.ngan + '|' + g.foot, now = g.tick;
    if (s !== this.sig || this.den < now || this.den > now + LEAD) { this.sig = s; this.gio.clear(); this.L = this.L.filter((v) => v.T <= now && v.T > now - RA || v.T - v.U - v.N <= now && v.T > now && this.con(g, v.k)); this.den = now; }
    while (this.den < now + LEAD) { this.den++; this.nhip(g, this.den, bw, stallX, nha); } this.L = this.L.filter((v) => v.T + RA > now);
  }
  private con(g: Game, k: string) { return dangNgap(g) && (CHUNG(k) || DV.some((d) => d.id === k)) ? false : k === 'maygiat' ? rank(g, MAYGIAT) > 0 : k === 'bep' ? rank(g, BEP) > 0 : DV.some((d) => d.id === k) ? dvLv(g, k) > 0 : !!ROOF[k] || g.stalls.some((s) => s.id === k && s.st === 'active'); }
  private nhip(g: Game, T: number, bw: number, stallX: (s: string) => number, nha: { id: string; L: Look; ok: boolean }[]) {
    const gi = Math.floor(T / 6), h = tickMin(T) / 60; for (const d of DV) { const lv = dvLv(g, d.id); if (!lv) continue; const k = d.id + gi; let p = this.gio.get(k); if (p === undefined) { p = dvRate(g, d.id, lv, T); if (this.gio.size > 300) this.gio.clear(); this.gio.set(k, p); } if (dvTrung(g, d.id, T, p)) this.them(g, d.id, T, bw, d.x, -2, d.act, nha, d.id === 'dvsac' ? 'phai' : 'cong', d.id === 'dvghe'); }
    if (rnd(g.seed, 'giat', T) < giatP(g, h)) this.them(g, 'maygiat', T, bw, GIATX + 40, -2, 'giat', nha, 'thang', false, -9);
    if (rnd(g.seed, 'bep', T) < bepP(g, h)) this.them(g, 'bep', T, bw, BEPX + 4, -2, 'xaonau', nha, 'thang', false, -9);
    if (h % 1) return; const ngay = tickDay(T); for (const s of g.stalls) { if (s.st !== 'active' || ngay < (s.ng ?? 1e9) || !gioBan(s).includes(h)) continue; const A = SHOP[s.model].food ? 'an' : 'soi'; if (s.spot.startsWith('san')) this.them(g, s.id, T, bw, stallX(s.spot) + 34, 62, A, nha, 'duong', false); else { const u = g.b.units.find((q) => q.id === s.spot); if (u) this.them(g, s.id, T, bw, unitX(u) + 62, floorY(u.f) - 6, A, nha, 'thang', false, floorY(u.f) - 6); } }
    for (const r of g.b.roof) if (GIOMAI[r.id]?.includes(h)) { const y = floorY(g.b.floors) - 3; for (let i = 0; i < 2; i++) this.them(g, r.id, T, bw, SHAFT + r.c * RW + 46 + i * 60, y, ROOF[r.id].act, nha, 'thang', false, y, i); }
  }
  private them(g: Game, k: string, T: number, bw: number, X: number, Y: number, act: string, nha: { id: string; L: Look; ok: boolean }[], tu: 'cong' | 'phai' | 'duong' | 'thang', ngoi: boolean, y0 = -9, lan = 0) {
    if (this.L.some((v) => v.k === k && v.T === T && (!lan || v.P[v.P.length - 1][0] === X))) return; const r = rnd(g.seed, 'ai', k, T, lan), ban = new Set(this.L.map((v) => v.pid)), C = nha.filter((a) => a.ok && !ban.has(a.id)), a = (CHUNG(k) || r < .8) && C.length ? C[hash('ai', k, T, lan) % C.length] : null, so = hash('kh', k, T, lan) % 900;
    if (CHUNG(k) && !a) return; const nghi = Math.round((LAU[k] ?? 18) * this.ngan), truoc = Math.min(k === 'dvmi' || k === 'dvnuoc' ? 1 : 3, this.L.filter((v) => v.k === k && v.T > T - nghi && v.T < T).length), x = X + (ngoi ? (truoc ? 34 * truoc : 0) : (tu === 'duong' ? 0 : 16) + truoc * (CHUNG(k) ? 24 : 17));
    const ben = tu === 'phai' || (tu === 'duong' && (X > bw || so % 2)) ? 1 : 0, P: [number, number][] = a || tu === 'thang' ? [[28, y0], ...(tu === 'duong' ? [[74, -3], [96, 40]] as [number, number][] : []), [x, Y]] : tu === 'duong' ? [[ben ? bw + 190 : -170, 74], [x + (ben ? 20 : -20), 66], [x, Y]] : ben ? [[bw + 120, 46], [bw - 14, 40], [bw - 34, -2], [x, Y]] : [[-170, 50], [58, 46], [100, -2], [x, Y]];
    // đi quá xa thì hiện ra ở giữa đường, để ai cũng tới kịp
    let bo = dai(P) - 230; while (bo > 1 && P.length > 2 && Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) <= bo) { bo -= Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]); P.shift(); }
    if (bo > 1) { const d = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), k = Math.min(.95, bo / d); P[0] = [P[0][0] + (P[1][0] - P[0][0]) * k, P[0][1] + (P[1][1] - P[0][1]) * k]; } const D = dai(P);
    this.L.push({ k, T, U: nghi, N: Math.max(5, D / 12.5), P, L: a?.L ?? lookOf('kh' + so, so % 90, { fit: 'out' }), pid: a?.id ?? '', act, ngoi: ngoi && !truoc, sac: k === 'dvsac' });
  }
  /** Món đang có người dùng ở nhịp F */
  dung(F: number) { const o = new Set<string>(); for (const v of this.L) if (F >= v.T - v.U && F <= v.T) o.add(v.k); return o; }
  ban(F: number) { const o = new Set<string>(); for (const v of this.L) if (v.pid && F >= v.T - v.U - v.N && F < v.T + RA) o.add(v.pid); return o; }
  ve(x: Cx, F: number, t: number, vis: (a: number, b: number, w: number, h: number) => boolean) {
    const o: { a: number; b: number; d: number; c: Cv; al: number; ng: boolean }[] = []; for (const v of this.L) {
      const t0 = v.T - v.U, e = v.P[v.P.length - 1]; if (F < t0 - v.N || F >= v.T + RA) continue; let a = e[0], b = e[1], d = 1, buoc = -1, al = 1, pose = 'dung';
      if (F < t0) { let q = ((F - t0 + v.N) / v.N) * dai(v.P); al = Math.min(1, (F - t0 + v.N) / 5); for (let i = 1; i < v.P.length; i++) { const p = v.P[i - 1], n = v.P[i], l = Math.hypot(n[0] - p[0], n[1] - p[1]); if (q <= l || i === v.P.length - 1) { const k = l ? Math.min(1, q / l) : 1; a = p[0] + (n[0] - p[0]) * k; b = p[1] + (n[1] - p[1]) * k; d = n[0] < p[0] ? -1 : 1; break; } q -= l; } buoc = Math.floor(F * 2.5) % 4; }
      else if (F <= v.T) { pose = ACT[v.act]?.p ?? v.act; d = v.ngoi || v.act === 'an' ? 1 : -1; if (v.ngoi) { pose = 'ngugat'; b -= 9 + (Math.floor(t * 9) % 2); } }
      else { const p = v.P[v.P.length - 2] ?? [28, e[1]], q = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1, k = Math.min(1, ((F - v.T) * 12.5) / q); a = e[0] + (p[0] - e[0]) * k; b = e[1] + (p[1] - e[1]) * k; d = p[0] < e[0] ? -1 : 1; buoc = Math.floor(F * 2.5) % 4; al = 1 - (F - v.T) / RA; }
      if (!vis(a - 40, b - 70, 80, 80)) continue; o.push({ a, b, d, al, ng: v.ngoi, c: person(v.L, pose, Math.floor(t * 2) % 2, buoc) });
    }
    o.sort((p, q) => p.b - q.b); for (const q of o) { x.globalAlpha = Math.max(0, q.al); x.save(); x.translate(Math.round(q.a), 0); if (q.d < 0) x.scale(-1, 1); x.drawImage(q.c, -AX, Math.round(q.b) - AY); x.restore(); } x.globalAlpha = 1;
  }
}
/** Người làm thuê có mặt ở sảnh giờ hành chính: quản lý ghi sổ, thợ sửa, người lau sàn */
export function veNv(x: Cx, g: Game, t: number, h: number, vis: (a: number, b: number, w: number, h: number) => boolean) {
  if (!g.nv || h < 7 || h >= 19) return; const f = Math.floor(t * 2) % 2, W = SHAFT + g.b.cols * RW - 90, D = (id: NvId, X: number, pose: string, d = 1, walk = -1) => { if (!vis(X - 40, -70, 80, 80)) return; const n = NVM[id]; x.save(); x.translate(Math.round(X), 0); if (d < 0) x.scale(-1, 1); x.drawImage(person(lookOf('nv' + id, n.look, { name: n.ten, job: n.job, fit: 'work' }), pose, f, walk), -AX, -3 - AY); x.restore(); };
  if (g.nv.quanly) D('quanly', 112, 'ban'); if (g.nv.tho) D('tho', 584, 'sua');
  if (g.nv.don) { const k = (t / 26) % 1, q = k < .5 ? k * 2 : 2 - k * 2, nghi = Math.floor(t / 2.6) % 3; D('don', 130 + q * (W - 130), nghi ? 'quet' : 'dung', k < .5 ? 1 : -1, nghi ? -1 : Math.floor(t * 6) % 4); }
}
