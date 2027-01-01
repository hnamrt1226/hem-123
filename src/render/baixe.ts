/** Bãi xe cạnh toà nhà: năm bậc, mỗi chiếc xe là xe thật của người đang ở, đi làm thì xe cũng đi. */
import type { Game } from '../core/types';
import { baiLv, bikeCap } from '../core/home';
import { dvLv } from '../core/sanh';
import { xeLe } from '../core/guixe';
import { hash } from '../core/rng';
import { AX, AY, lookOf, person, type Look } from './people';
import { box, line, mk, put, R, spr, type Cv, type Cx } from './px';
/** Bề ngang, số hàng, bước giữa hai xe, xe mỗi tầng */
const KICH = [[138, 2, 36, 6], [190, 2, 28, 12], [230, 3, 29, 21], [366, 3, 28, 36], [400, 3, 29, 30]] as const;
/** Bãi bắt đầu cách mép nhà bao xa, chừa lối đi và chốt bảo vệ */
export const BAIX = 84;
export const baiW = (g: Game) => KICH[baiLv(g) - 1][0];
/** Trạm sạc đứng sát mép phải bãi xe, bậc cao thì nền rộng ra: 1, 3 rồi 5 chỗ. sacX: giữa trạm cách mép nhà bao xa, SACY: chân trạm */
export const SACCHO = [1, 3, 5], sacW = (g: Game) => [72, 158, 250][Math.max(1, dvLv(g, 'dvsac')) - 1], sacX = (g: Game) => BAIX + baiW(g) + 10 + sacW(g) / 2, SACY = 26;
/** Nhà hàng xóm bên phải lùi ra bao nhiêu cho vừa bãi và trạm sạc */
export const baiLui = (g: Game) => BAIX + baiW(g) + (dvLv(g, 'dvsac') ? sacW(g) + 14 : 0) + 22 - 196;
const LOAI = ['so', 'ga', 'dien', 'dap'], TEN = ['XE SỐ', 'TAY GA', 'XE ĐIỆN', 'XE ĐẠP'], MAU = ['R', 'B', 'G', 'Y', 'P', 'W', 'm', 'v'];
/** Người giữ xe từng cấp: đồ càng lúc càng xịn. Cấp năm có hai người */
const GIU: [string, string, string, Partial<Look>][] = [['bv1', 'Ông Tám', 'old', { hair: 'h7c3', top: 't6c1', hat: 'm0', extra: '', detail: '' }], ['bv2', 'Bác Năm', 'mid', { top: 't1c5', bottom: 'b0c6', hat: 'm1', extra: '', detail: '' }], ['bv3', 'Anh Hải', 'mid', { top: 't7c3', bottom: 'b0c6', hat: 'm1', extra: '', detail: '' }], ['bv4', 'Anh Dũng', 'mid', { top: 't7c6', bottom: 'b0c6', hat: 'm1', extra: 'a7', detail: 'd1' }], ['bv5', 'Anh Long', 'mid', { top: 't1c6', bottom: 'b0c6', hat: '', extra: 'a6', detail: 'd1' }]];
export const lookBv = (lv: number, i = 0): Look => { const [id, name, age, o] = GIU[lv - 1]; return { ...lookOf(id + (i || ''), 41 + i, { name, age }), ...o, hand: '', tall: lv > 3 ? 2 : 1 }; };
/** Chỗ giữ xe nằm giữa nhà và bãi: ghế nhựa, ô che, rồi chốt có rào chắn. X là mép trái bãi */
function veBv(x: Cx, lv: number, X: number, W: number, t: number, dark: number) {
  const f = Math.floor(t * 1.6) % 2, P = (i: number, pose: string, a: number, b: number, d = 1, buoc = -1) => { x.save(); x.translate(Math.round(a), 0); if (d < 0) x.scale(-1, 1); x.drawImage(person(lookBv(lv, i), pose, f, buoc), -AX, Math.round(b) - AY); x.restore(); };
  if (lv === 1) { put(x, 'chairp', X - 44, 56); P(0, 'ngoi', X - 36, 52); R(x, X - 22, 50, 7, 6, 'I'); R(x, X - 21, 51, 5, 4, 'W'); return; }
  if (lv === 2) { R(x, X - 45, -2, 2, 58, 'I'); R(x, X - 70, -8, 52, 3, 'I'); for (let i = 0; i < 6; i++) { const h = [6, 9, 11, 11, 9, 6][i]; R(x, X - 70 + i * 9, -8 - h, 8, h, i % 2 ? 'W' : 'R'); } put(x, 'table', X - 66, 58); P(0, 'noi', X - 18, 58); return; }
  const c = ({ 3: 'B', 4: 'D', 5: 'K' } as Record<number, string>)[lv], a = X - 80; box(x, a, -14, 46, 72, c); R(x, a + 4, -2, 38, 26, 'I'); R(x, a + 5, -1, 36, 24, dark > .3 ? '#ffe9a8' : 'c'); R(x, a + 22, -1, 2, 24, 'I'); box(x, a - 3, -20, 52, 8, lv === 3 ? 'W' : lv === 4 ? 'Y' : '#e6e9ee'); R(x, a + 1, 30, 44, 2, lv === 3 ? 'W' : 'Y'); if (lv > 3) { R(x, a + 8, 36, 30, 14, 'I'); R(x, a + 9, 37, 28, 12, lv === 4 ? '#3c5f74' : '#2b3040'); R(x, a + 20, -27, 6, 7, 'I'); R(x, a + 21, -26, 4, 5, f ? 'R' : 'P'); } if (lv === 5) R(x, a - 2, -13, 50, 2, '#bff3ff');
  if (lv > 3) put(x, 'chan', X + W - 40, 66); P(0, f && t % 9 < 3 ? 'dt' : 'dung', X - 20, 60); if (lv === 5) { const k = (t / 34) % 1, q = k < .5 ? k * 2 : 2 - k * 2, di = t % 11 > 2.5; P(1, 'dung', X + 10 + q * (W - 90), 70, k < .5 ? 1 : -1, di ? Math.floor(t * 6) % 4 : -1); }
}
interface Xe { k: string; loai: number; mau: string; pid: string }
interface Ng { id: string; mode: string; L: Look }
/** Xe trong nhà, mỗi người giữ một tới hai chiếc */
function dsXe(g: Game): Xe[] {
  const o: Xe[] = []; for (const c of g.con) { const h = c.st === 'active' ? g.hhs[c.h] : undefined; if (!h) continue; const L = h.mem.filter((m) => g.people[m] && g.people[m].age !== 'kid'), M = L.length ? L : h.mem; for (let i = 0; i < h.bikes; i++) { const pid = M[i % Math.max(1, M.length)] ?? '', p = g.people[pid], q = hash('loai', h.id, i) % 10; o.push({ k: h.id + i, pid, loai: /shipper|tài xế/.test(p?.job ?? '') ? 0 : q < 3 ? 0 : q < 6 ? 1 : q < 8 ? 2 : 3, mau: MAU[hash(h.id, i) % MAU.length] }); } } return o;
}
const TREN = -96;
let nen: { k: string; a: Cv; b: Cv } | null = null;
/** a là nền và phần sau lưng xe, b là mái, cột đứng trước xe. Gốc toạ độ vẽ: (10, 190) */
function hinh(lv: number): { a: Cv; b: Cv } {
  const k = String(lv); if (nen?.k === k) return nen; const W = KICH[lv - 1][0], [a, x] = mk(W + 20, 260), [b, y] = mk(W + 20, 260); x.translate(10, 190); y.translate(10, 190);
  if (lv === 1) {
    R(x, 0, -2, W, 62, '#a67c58'); R(x, 3, 0, W - 6, 58, '#b98d64'); for (let i = 0; i < 110; i++) { const p = hash('soi', i) % (W - 6), q = hash('soi', i, 'y') % 58; R(x, p + 2, q, 2 + (i % 3), 1 + (i % 2), i % 3 ? '#9a7150' : '#cfae86'); } for (const [p, q, w] of [[22, 30, 26], [84, 12, 30], [60, 46, 22]]) R(x, p, q, w, 5, '#94694a');
    for (let i = 0; i < 20; i++) { const p = i < 12 ? (i * 31) % W : i % 2 ? W - 6 : 2, q = i < 12 ? 4 + (hash('co', i) % 8) : 6 + (i - 12) * 7; for (const d of [-2, 0, 2]) R(x, p + d, q - 5 - Math.abs(d), 1, 6, d ? '#5f9a63' : '#79b56f'); } box(y, W - 50, -6, 3, 26, 'A'); box(y, W - 12, -6, 3, 26, 'A');
  } else {
    const [n1, n2] = [['', ''], ['#b9b6b0', '#c6c3bd'], ['#d6a583', '#e0b594'], ['#7f9aa6', '#8ba7b3'], ['#8a96ab', '#98a4b8']][lv - 1]; const san = (top: number, h: number) => { R(x, 0, top, W, h, n1); R(x, 2, top + 2, W - 4, h - 4, n2); if (lv === 3) for (let i = 0; i < W; i += 12) for (let j = 0; j < h; j += 9) R(x, i + ((j / 9) % 2) * 6, top + j, 11, 1, n1); if (lv === 2) for (const [p, q] of [[30, 20], [120, 44], [160, 14]]) R(x, p, top + q, 18, 1, n1); if (lv > 3) { R(x, 4, top + h - 5, W - 8, 2, 'Y'); for (let i = 6; i < W - 20; i += 40) R(x, i, top + 3, 26, 1, '#b7cbd3'); } };
    san(-2, 62); const [, hang, buoc] = KICH[lv - 1], cot = Math.ceil(KICH[lv - 1][3] / hang); const vach = (top: number) => { for (let i = 0; i <= cot; i++) for (let j = 0; j < hang; j++) R(x, 8 + i * buoc, top + 8 + j * (hang > 2 ? 17 : 26), 1, 12, lv > 3 && i % 2 ? 'Y' : 'W'); }; vach(-2);
    if (lv === 2) { for (const p of [4, 96]) { R(y, p, -42, 3, 64, '#7b6a66'); } for (let i = 0; i < 100; i += 10) { R(y, i, -50, 10, 13, (i / 10) % 2 ? '#fff5d9' : '#4f8fb0'); R(y, i + 1, -37, 8, 3, (i / 10) % 2 ? '#e8d9b4' : '#3d7594'); } R(y, 0, -51, 100, 1, 'I'); }
    if (lv === 3 || lv === 4) { const m = lv === 3 ? ['#3f8f78', '#52a68c', '#2f7462'] : ['#4a5a78', '#62749a', '#384663']; for (const p of lv === 3 ? [2, W / 2, W - 6] : [2, W / 3, (W * 2) / 3, W - 6]) { R(x, p, -44, 4, 46, '#6d6f7c'); R(x, p, -44, 1, 46, '#9a9ca8'); } for (const p of [2, W - 6]) { R(y, p, -44, 4, 102, '#7a7c89'); R(y, p, -44, 1, 102, '#a9abb6'); } box(y, -6, -64, W + 12, 24, m[0]); for (let i = -4; i < W + 4; i += 8) R(y, i, -62, 4, 18, m[1]); R(y, -6, -44, W + 12, 3, m[2]); if (lv === 4) { R(y, -4, -47, W + 8, 2, 'Y'); } for (let i = 20; i < W - 40; i += 70) { R(y, i, -40, 34, 3, 'I'); R(y, i + 1, -39, 32, 1, '#fffbe0'); } }
    if (lv === 5) {
      const D = W - 96; R(x, 0, -34, W, 34, '#525d76'); for (let i = 0; i < D; i += 58) { R(x, i, -34, 5, 34, '#8b95a8'); } R(x, 0, TREN, D, 62, n1); R(x, 2, TREN + 2, D - 4, 58, n2); R(x, 0, TREN - 44, D, 44, '#a9d3d8'); for (let i = 0; i < D; i += 30) R(x, i, TREN - 44, 2, 44, '#7fa9b4'); for (let i = 0; i <= 10; i++) for (let j = 0; j < 3; j++) R(x, 8 + i * 29, TREN + 8 + j * 17, 1, 12, i % 2 ? 'Y' : 'W');
      // dốc lên tầng trên
      for (let i = 0; i < 92; i++) { const t = Math.round(-34 + (i / 92) * 84); R(x, D + i, t, 1, 56 - t, i % 8 < 1 ? '#6a7488' : '#7c869b'); R(x, D + i, t, 1, 3, 'Y'); R(y, D + i, t - 9, 1, 2, '#5b6478'); if (i % 14 === 0) R(y, D + i, t - 9, 2, 10, '#5b6478'); } for (let i = 12; i < 84; i += 22) line(x, D + i + 8, Math.round(-34 + (i / 92) * 84) + 14, D + i, Math.round(-34 + (i / 92) * 84) + 8, 'W', 2);
      R(y, 0, -36, D, 9, '#5b6478'); R(y, 0, -36, D, 1, '#98a4b8'); R(y, 4, -29, D - 8, 1, '#bff3ff'); for (let i = 0; i < D; i += 12) R(y, i, -46, 1, 10, '#aeb7c6'); R(y, 0, -47, D, 2, '#cfd6e0'); for (const p of [0, D - 5]) R(y, p, TREN - 46, 5, 200, '#7a8398'); box(y, -6, TREN - 64, D + 12, 20, '#e6e9ee'); R(y, -4, TREN - 62, D + 8, 5, '#fff'); R(y, -4, TREN - 47, D + 8, 2, '#bff3ff'); for (let i = 6; i < D - 20; i += 34) { R(y, i, TREN - 72, 22, 8, '#5f9a63'); R(y, i + 3, TREN - 75, 14, 4, '#79b56f'); }
    }
  }
  nen = { k, a, b }; return nen;
}
/** Xe đang chạy ra hay chạy về: i từ 0 tới 1, trả về chỗ đứng, hướng và độ mờ */
function duong(i: number, a: number, b: number, W: number, tren: boolean, lv: number): [number, number, number, number] { const D = W - 50, P: [number, number][] = tren && lv === 5 ? [[a, b], [W - 100, -40], [W - 10, 52], [W + 10, 92], [W + 230, 96]] : [[a, b], [a + 10, 62], [D, 74], [D + 40, 92], [D + 260, 96]]; const L = P.slice(1).map((p, j) => Math.hypot(p[0] - P[j][0], p[1] - P[j][1])), T = L.reduce((s, x) => s + x, 0); let q = i * T, j = 0; while (j < L.length - 1 && q > L[j]) q -= L[j++]; const k = L[j] ? Math.min(1, q / L[j]) : 1, p = P[j], n = P[j + 1]; return [p[0] + (n[0] - p[0]) * k, p[1] + (n[1] - p[1]) * k, n[0] < p[0] ? -1 : 1, i > .85 ? (1 - i) / .15 : 1]; }
export class BaiXe {
  private st = new Map<string, { o: boolean; at: number }>(); private gid = ''; private le = new Map<string, { s: number; o: boolean; at: number; q: Xe }>(); mat = 0; khach = 0;
  ve(x: Cx, g: Game, X: number, ag: Ng[], t: number, dark: number, vis: (a: number, b: number, w: number, h: number) => boolean, txt: (s: string, a: number, b: number, px: number, c: string, max?: number) => void) {
    if (this.gid !== g.id) { this.gid = g.id; this.st.clear(); this.le.clear(); } const lv = baiLv(g), [W, hang, buoc, moi] = KICH[lv - 1], cap = bikeCap(g), L = dsXe(g), A = new Map(ag.map((a) => [a.id, a])), co = vis(X - 90, -190, W + 370, 300);
    for (const q of L) { const o = A.get(q.pid)?.mode !== 'ngoai', s = this.st.get(q.k); if (!s) this.st.set(q.k, { o, at: -99 }); else if (s.o !== o) { s.o = o; s.at = t; } } if (this.st.size > L.length + 40) { const K = new Set(L.map((q) => q.k)); for (const k of this.st.keys()) if (!K.has(k)) this.st.delete(k); }
    // khách lẻ: chỉ đậu ở phần chưa ai đăng ký, lấp từ cuối bãi lên
    const V = new Map(xeLe(g).filter((v) => v.den <= g.tick && g.tick < v.di).map((v) => [v.k, v])); for (const [k, v] of V) if (!this.le.has(k)) { const q = hash('le', k); this.le.set(k, { s: v.s, o: true, at: g.tick - v.den < 3 ? t : -99, q: { k, pid: k, loai: q % 10 < 5 ? 0 : q % 10 < 8 ? 1 : 3, mau: MAU[q % MAU.length] } }); }
    for (const [k, v] of this.le) { if (v.o && !V.has(k)) { v.o = false; v.at = t; } if (!v.o && t - v.at > 3) this.le.delete(k); } this.mat = 0; for (const q of L) if (this.st.get(q.k)!.o) this.mat++; this.khach = V.size; if (!co) return;
    if (lv > 3) L.sort((a, b) => a.loai - b.loai); const H = hinh(lv); x.drawImage(H.a, X - 10, -190); const cot = Math.ceil(moi / hang), D: { q: Xe; a: number; b: number; d: number; al: number; lai: boolean }[] = [], dau: (number | undefined)[] = [];
    const dat = (q: Xe, i: number, s: { o: boolean; at: number }, ten: boolean) => {
      const du = i >= cap, n = i % moi, tren = lv === 5 && i >= 30 && !du, c = Math.floor(n / hang), r = n % hang, j = hash('xe', q.k); let a = du ? 6 + (((i - cap) * 31) % (W - 50)) : 8 + Math.min(c, cot - 1) * buoc + r * 2, b = du ? 74 : (hang > 2 ? 19 : 26) + r * (hang > 2 ? 17 : 25) + (tren ? TREN : 0); if (lv === 1 && !du) { a += (j % 13) - 4; b += (j % 9) - 4; }
      if (ten && !du && !tren && lv > 3) dau[q.loai] ??= a; const k = (t - s.at) / 3; if (k < 1) { const [u, v, d, al] = duong(s.o ? 1 - k : k, a, b, W, tren, lv); D.push({ q, a: u, b: v, d: s.o ? -d : d, al, lai: true }); } else if (s.o) D.push({ q, a, b, d: lv === 1 && j % 3 === 0 ? -1 : 1, al: 1, lai: false });
    };
    L.forEach((q, i) => dat(q, i, this.st.get(q.k)!, true)); for (const v of this.le.values()) dat(v.q, cap - 1 - v.s, v, false);
    D.sort((p, q) => p.b - q.b); const ve = (e: (typeof D)[number]) => { const k = 'x_' + LOAI[e.q.loai], w = spr(k)?.width ?? 36; x.globalAlpha = Math.max(0, e.al); x.save(); x.translate(Math.round(X + e.a + (e.d < 0 ? w : 0)), 0); if (e.d < 0) x.scale(-1, 1); if (e.lai) { const p = A.get(e.q.pid)?.L ?? (this.le.has(e.q.k) ? lookOf(e.q.k, hash(e.q.k) % 90, { fit: 'out' }) : null); if (p) x.drawImage(person(p, 'ngugat', 0, -1), 13 - AX, Math.round(e.b) - 7 - AY); } put(x, k, 0, Math.round(e.b), e.q.mau); x.restore(); x.globalAlpha = 1; };
    for (const e of D) if (!e.lai) ve(e); x.drawImage(H.b, X - 10, -190); for (const e of D) if (e.lai) ve(e);
    if (lv > 3) for (const [i, a] of dau.entries()) if (a !== undefined) { const b = lv === 5 ? -25 : -37; box(x, X + a, b, 38, 10, 'D'); txt(TEN[i], X + a + 19, b + 7.5, 6.5, '#ffe7a6', 34); }
    veBv(x, lv, X, W, t, dark); const s = `${L.length}/${cap}`; if (lv === 1) { box(x, X + W - 58, -24, 54, 21, '#c08a58'); txt('BÃI XE', X + W - 31, -15, 7.5, '#4a2f2a', 48); txt(s, X + W - 31, -6, 8.5, '#4a2f2a'); } else if (lv === 5) { const a = X + 150, b = TREN - 92; box(x, a - 62, b, 124, 30, '#1e2a30'); txt('NHÀ XE', a - 30, b + 13, 9, '#bff3ff'); txt(s, a - 30, b + 24, 9, '#fff5d9'); txt('CÒN TRỐNG', a + 30, b + 11, 6.5, '#8ff0b4'); txt(String(Math.max(0, cap - L.length - this.khach)), a + 30, b + 25, 14, cap > L.length ? '#8ff0b4' : '#ff8f7a'); } else { const a = X + W / 2, b = lv === 2 ? -64 : -82; if (lv === 2) { R(x, X + W - 24, -40, 3, 62, '#7b6a66'); box(x, X + W - 54, -56, 62, 20, '#3d7594'); txt(`BÃI XE ${s}`, X + W - 23, -43, 9, '#fff5d9', 56); } else { box(x, a - 46, b, 92, 19, lv === 3 ? '#2f7462' : '#384663'); txt(`NHÀ XE ${s}`, a, b + 13.5, 10.5, '#fff5d9', 84); } }
    if (lv === 5) put(x, 'bigplant', X + W + 2, 60); if (dark > .3 && lv > 2) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .1; for (const b of lv === 5 ? [-30, TREN - 44] : [-40]) for (let i = 0; i < 3; i++) R(x, X + 6 - i * 3, b + 2, (lv === 5 ? W - 96 : W) - 12 + i * 6, 40 + i * 9, lv === 5 ? '#9fe8ff' : '#ffe9a8'); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  }
}
