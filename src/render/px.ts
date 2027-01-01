/** Vẽ món đồ mới bằng đúng công thức nét, bảng màu của bộ asset gốc (tools/asset-kit/build.mjs) */
import TXT from './sprites.txt?raw';
export const C: Record<string, string> = { I: '#32263c', W: '#fff5d9', Y: '#ffc15d', R: '#db5650', G: '#409986', B: '#4485a4', D: '#234258', A: '#a65b48', C: '#ed9961', L: '#ffdb99', n: '#c88258', N: '#efaf77', M: '#fbd399', q: '#677a93', s: '#a1b6c2', S: '#d1e1dd', m: '#62ada1', g: '#8fac60', p: '#cf6673', P: '#f59991', v: '#6a5075', u: '#a67d9b', K: '#48506d', c: '#81c9d5', X: '#ed9961' };
const TH = [['#a75e48', '#c88258', '#efaf77', '#fbd399'], ['#677a93', '#a1b6c2', '#d1e1dd', '#fff9eb'], ['#285063', '#387782', '#62ada1', '#abe1be'], ['#99415b', '#cf6673', '#f59991', '#ffd6b5'], ['#483657', '#6a5075', '#a67d9b', '#f8cd91']];
export type Cv = HTMLCanvasElement; export type Cx = CanvasRenderingContext2D;
export const mk = (w: number, h: number): [Cv, Cx] => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); const x = c.getContext('2d')!; x.imageSmoothingEnabled = false; return [c, x]; };
export const R = (x: Cx, a: number, b: number, w: number, h: number, c: string) => { x.fillStyle = C[c] ?? c; x.fillRect(a, b, w, h); };
export const box = (x: Cx, a: number, b: number, w: number, h: number, c: string, d = 'I') => { R(x, a, b, w, h, d); R(x, a + 1, b + 1, w - 2, h - 2, c); };
export const round = (x: Cx, a: number, b: number, w: number, h: number, c: string, d = 'I') => { R(x, a + 2, b, w - 4, h, d); R(x, a, b + 2, w, h - 4, d); R(x, a + 1, b + 1, w - 2, h - 2, d); R(x, a + 2, b + 1, w - 4, h - 2, c); R(x, a + 1, b + 2, w - 2, h - 4, c); };
export const line = (x: Cx, a: number, b: number, e: number, f: number, c = 'I', t = 1) => { const n = Math.max(Math.abs(e - a), Math.abs(f - b), 1); for (let j = 0; j <= n; j++) R(x, Math.round(a + ((e - a) * j) / n), Math.round(b + ((f - b) * j) / n), t, t, c); };
export const woods = (x: Cx, a: number, b: number, w: number, h: number, t: number) => { const [k, l, m, d] = TH[t]; box(x, a, b, w, h, l); R(x, a + 1, b + 1, w - 2, 2, d); R(x, a + 1, b + h - 3, w - 2, 2, k); R(x, a + 2, b + 3, w - 4, 1, m); };
const tri = (x: Cx, cx: number, y0: number, _x: number, y1: number, w: number, c: string) => { const s = y1 >= y0 ? 1 : -1, n = Math.abs(y1 - y0); for (let j = 0; j <= n; j++) { const q = Math.round((w * j) / n / 2); R(x, cx - q - 1, y0 + j * s, q * 2 + 2, 1, 'I'); if (j) R(x, cx - q, y0 + j * s, q * 2, 1, c); } };
interface Def { w: number; h: number; ops: string[] }
export const DEFS: Record<string, Def> = {}; for (const l of TXT.replace(/\r/g, '').split('\n')) if (l) { const [k, w, h, o] = l.split('|'); DEFS[k] = { w: +w, h: +h, ops: o.split(' ') }; }
/** Hình vẽ bằng mã, dùng chung tên với sprites.txt và được ưu tiên. Xem tang5.ts */
export const VE: Record<string, { w: number; h: number; f: (x: Cx) => void }> = {};
const cache = new Map<string, Cv>();
function run(x: Cx, op: string, ox = 0, oy = 0, tint?: string): void {
  if (op[0] === '*') { const i = op.indexOf(':'), [n, dx, dy] = op.slice(1, i).split(',').map(Number); for (let k = 0; k < n; k++) run(x, op.slice(i + 1), ox + dx * k, oy + dy * k, tint); return; }
  const a = op.slice(2).split(','), n = a.map(Number), c = (i: number) => (a[i] === 'X' && tint ? tint : a[i]); if (op[0] === 'b') box(x, n[0] + ox, n[1] + oy, n[2], n[3], c(4)); else if (op[0] === 'o') round(x, n[0] + ox, n[1] + oy, n[2], n[3], c(4)); else if (op[0] === 'r') R(x, n[0] + ox, n[1] + oy, n[2], n[3], c(4)); else if (op[0] === 'w') woods(x, n[0] + ox, n[1] + oy, n[2], n[3], n[4]); else if (op[0] === 'l') line(x, n[0] + ox, n[1] + oy, n[2] + ox, n[3] + oy, c(4), n[5] || 1); else if (op[0] === 't') tri(x, n[0] + ox, n[1] + oy, 0, n[3] + oy, n[4], a[5]);
}
/** Tạo khối cho sprite phẳng: mép trên và trái sáng, mép dưới và phải tối, chỉ khi mảng màu đủ dày */
function relief(x: Cx, w: number, h: number) {
  const D = x.getImageData(0, 0, w, h), a = D.data, s = new Uint32Array(a.slice().buffer), at = (i: number, j: number) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : s[j * w + i]), ink = 0xff3c2632;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = at(i, j); if (!(c >>> 24) || c === ink) continue; const up = at(i, j - 1) === ink, dn = at(i, j + 1) === ink, lf = at(i - 1, j) === ink, rt = at(i + 1, j) === ink, V = at(i, j + 1) === c && at(i, j + 2) === c, U = at(i, j - 1) === c && at(i, j - 2) === c, Lf = at(i + 1, j) === c && at(i + 2, j) === c && at(i + 3, j) === c, Rt = at(i - 1, j) === c && at(i - 2, j) === c && at(i - 3, j) === c, k = up && V ? .4 : dn && U ? -.26 : lf && Lf ? .2 : rt && Rt ? -.18 : 0; if (!k) continue; const q = k > 0 ? [255, 243, 210] : [50, 38, 60], p = (j * w + i) * 4; for (let n = 0; n < 3; n++) a[p + n] += (q[n] - a[p + n]) * Math.abs(k); } x.putImageData(D, 0, 0);
}
export function spr(k: string, tint?: string): Cv | null { const v = VE[k], d = v ?? DEFS[k]; if (!d) return null; const id = k + (tint ?? ''); let c = cache.get(id); if (!c) { const [cv, x] = mk(d.w, d.h); if (v) v.f(x); else for (const o of DEFS[k].ops) run(x, o, 0, 0, tint); relief(x, d.w, d.h); cache.set(id, (c = cv)); } return c; }
/** đặt theo góc trái và đáy */
export function put(x: Cx, k: string, left: number, bottom: number, tint?: string) { const c = spr(k, tint); if (c) x.drawImage(c, Math.round(left), Math.round(bottom - c.height)); return c?.width ?? 0; }
