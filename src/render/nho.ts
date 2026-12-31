/** Chuyện nhỏ ngoài sân, ngoài phố: chỉ để ngắm, không tính tiền, không bật bảng. Mỗi khoảng 14 giây một cảnh, có lúc nghỉ. */
import type { Game } from '../core/types';
import { conOf } from '../core/home';
import { hash } from '../core/rng';
import { today } from '../core/money';
import { season } from '../core/cal';
import { AX, AY, lookOf, person } from './people';
import { floorY, SHAFT, unitX } from './agents';
import { RH, RW } from './room';
import { put, R, spr, type Cx } from './px';
interface Canh { g: Game; t: number; hour: number; rain: boolean; bw: number; top: number; f2: number; vis: (a: number, b: number, w: number, h: number) => boolean }
const D = 14;
type Ve = [(c: Canh) => boolean, (x: Cx, c: Canh, k: number, s: number) => void];
const ng = (x: Cx, s: string, p: string, a: number, y: number, f: number, o: { age?: 'kid' } = {}, buoc = -1, dir = 1) => { x.save(); x.translate(Math.round(a), 0); if (dir < 0) x.scale(-1, 1); x.drawImage(person(lookOf(s, Math.abs(hash(s)) % 90, { fit: 'out', ...o }), p, f, buoc), -AX, Math.round(y) - AY); x.restore(); };
const vat = (x: Cx, k: string, a: number, y: number, dir = 1) => { x.save(); x.translate(Math.round(a), 0); if (dir < 0) x.scale(-1, 1); put(x, k, 0, Math.round(y)); x.restore(); };
const ngay = (c: Canh) => c.hour >= 6 && c.hour < 18.5, chieu = (c: Canh) => c.hour >= 15 && c.hour < 19;
/** Nửa đoạn đầu bước vào, nửa sau bước ra, ở giữa đứng yên */
const vaoRa = (k: number) => (k < .2 ? k / .2 : k > .8 ? (1 - k) / .2 : 1);
export const NHO: Record<string, Ve> = {
  la: [(c) => ngay(c) && !c.rain, (x, c, k, s) => { for (let i = 0; i < 7; i++) { const q = (k * 1.6 + i / 7) % 1, a = -120 + ((s + i * 211) % (c.bw + 240)) + Math.sin(q * 9 + i) * 14; R(x, Math.round(a), Math.round(-90 + q * 165), 4, 2, i % 3 ? '#8fb58a' : '#d9a441'); } }],
  tui: [(c) => !c.rain, (x, c, k, s) => { const d = s % 2 ? 1 : -1, a = d > 0 ? -160 + k * (c.bw + 320) : c.bw + 160 - k * (c.bw + 320), y = 66 - Math.abs(Math.sin(k * 11)) * 34; R(x, Math.round(a), Math.round(y), 9, 8, 'I'); R(x, Math.round(a) + 1, Math.round(y) + 1, 7, 6, '#f1ede2'); R(x, Math.round(a) + 2, Math.round(y) - 2, 2, 2, 'I'); R(x, Math.round(a) + 6, Math.round(y) - 2, 2, 2, 'I'); }],
  meoxe: [() => true, (x, c) => { put(x, 'bike', c.bw + 26, 64); put(x, 'cats', c.bw + 38, 40 + (c.f2 ? 0 : 1)); }],
  meoruot: [() => true, (x, c, k, s) => { const d = s % 2 ? 1 : -1, a = d > 0 ? -140 + k * 2.2 * c.bw : c.bw + 140 - k * 2.2 * c.bw, n = (i: number) => Math.floor(c.t * 11 + i) % 2 * 3; vat(x, 'cat', a, 74 - n(0), d); vat(x, 'cat', a - d * 46, 76 - n(1), d); }],
  cho: [(c) => ngay(c), (x, c, k, s) => { const d = s % 2 ? 1 : -1, a = d > 0 ? -140 + k * 1.8 * c.bw : c.bw + 140 - k * 1.8 * c.bw; vat(x, 'dog', a, 80 - (Math.floor(c.t * 10) % 2) * 3, d); }],
  chimday: [(c) => ngay(c) && !c.rain, (x, c, k) => { for (let i = 0; i < 5; i++) { const a = -345 + i * 13 + (i > 2 ? 9 : 0), y = -152 - (k > .9 ? (k - .9) * 900 * (1 + i * .2) : 0), b = k > .9 ? (k - .9) * 500 : 0; R(x, a - b, y - 5, 5, 5, 'I'); R(x, a - b + (Math.floor(c.t + i) % 3 ? 4 : -1), y - 7, 3, 3, 'I'); } }],
  dacau: [(c) => chieu(c) && !c.rain, (x, c, k) => { const v = vaoRa(k), a = -62 - (1 - v) * 90, q = (c.t * .8) % 2, m = q < 1 ? q : 2 - q; ng(x, 'tre1', 'hoanho', a, 70, c.f2, { age: 'kid' }); ng(x, 'tre2', 'hoanho', a - 66, 70, 1 - c.f2, { age: 'kid' }); if (v === 1) { const X = a - 8 - m * 50, Y = 48 - Math.sin(m * Math.PI) * 42; R(x, X, Y, 4, 3, 'R'); R(x, X, Y - 5, 1, 5, 'Y'); R(x, X + 3, Y - 5, 1, 5, 'Y'); } }],
  tuoicay: [(c) => (c.hour >= 6 && c.hour < 9) || chieu(c), (x, c, k, s) => { const a = SHAFT + 150 + (s % 3) * 60; ng(x, 'tuoi' + (s % 9), 'cau', a, 63, c.f2); put(x, 'watercan', a + 12, 46); for (let i = 0; i < 5; i++) { const q = (c.t * 1.8 + i / 5) % 1; R(x, a + 30 + q * 8, 40 + q * 22, 1, 3, 'c'); } }],
  ngammua: [(c) => c.rain, (x, c, k, s) => { ng(x, 'mua' + (s % 9), 'ngam', SHAFT + 30, 62, c.f2); put(x, 'umbrella', SHAFT + 40, 60); }],
  thanlan: [(c) => c.hour >= 18 || c.hour < 5, (x, c, k, s) => { const y = c.top + 24 + ((k * 90) | 0), a = c.bw - 3 + (Math.floor(c.t * 3) % 2); void s; R(x, a, y, 3, 9, '#b89b6a'); R(x, a + 1, y + 9, 1, 6, '#b89b6a'); R(x, a - 2, y + 2, 7, 1, '#b89b6a'); R(x, a - 2, y + 7, 7, 1, '#b89b6a'); }],
  gian: [(c) => c.g.b.units.some((u) => u.st === 'home' && (u.fin.reno?.t ?? 1) < 2 && !!conOf(c.g, u.id)), (x, c, k, s) => { const L = c.g.b.units.filter((u) => u.st === 'home' && (u.fin.reno?.t ?? 1) < 2 && conOf(c.g, u.id)), u = L[s % L.length], q = Math.floor(k * 26) % 5 < 3 ? k : Math.floor(k * 5.2) / 5.2; const a = unitX(u) + 20 + q * (u.w * RW - 60), y = floorY(u.f) - 4; if (!c.vis(a, y - 5, 10, 10)) return; R(x, Math.round(a), y, 6, 3, '#6b3d2e'); R(x, Math.round(a) + 6, y - 1, 3, 1, 'I'); R(x, Math.round(a) + 6, y + 2, 3, 1, 'I'); }],
  xeom: [(c) => c.hour >= 6 && c.hour < 23, (x, c, k, s) => { const a = c.bw + 78; put(x, 'bike', a, 78); ng(x, 'xeom' + (today(c.g) % 3), s % 2 ? 'dtngoi' : 'ngugat', a + 24, 68, c.f2); put(x, 'muxe', a + 40, 50); }],
  coibang: [(c) => ngay(c) && c.g.b.units.some((u) => u.st === 'home' && !conOf(c.g, u.id)), (x, c, k, s) => { const v = vaoRa(k), di = v < 1; ng(x, 'coi' + (s % 40), di ? 'dung' : 'ngam', -70 - (1 - v) * 120, 82, c.f2, {}, di ? Math.floor(c.t * 6) % 4 : -1, k > .8 ? -1 : 1); }],
  shipgoi: [(c) => c.hour >= 9 && c.hour < 21, (x, c, k, s) => { put(x, 'thunghang', -52, 80); ng(x, 'sg' + (s % 20), 'dt', -26, 80, c.f2); }],
  dieu: [(c) => chieu(c) && !c.rain && season(today(c.g)) === 'nang', (x, c, k) => { const a = -230 + Math.sin(c.t * .5) * 30, y = -300 + Math.sin(c.t * .8) * 16; x.strokeStyle = '#32263c'; x.lineWidth = 1; x.beginPath(); x.moveTo(a + 10, y); x.quadraticCurveTo(a - 30, y + 170, -96, 52); x.stroke(); put(x, 'kite', a, y); void k; ng(x, 'dieu', 'vay', -104, 76, c.f2, { age: 'kid' }); }],
  bongbong: [(c) => chieu(c) && !c.rain, (x, c, k) => { const a = c.bw + 180; ng(x, 'bb', 'vay', a, 78, c.f2, { age: 'kid' }); for (let i = 0; i < 5; i++) { const q = (k * 2 + i / 5) % 1; x.globalAlpha = (1 - q) * .8; x.strokeStyle = '#cfeaf5'; x.lineWidth = 1; x.strokeRect(Math.round(a + 8 + i * 6 + Math.sin(q * 8) * 5), Math.round(40 - q * 90), 5, 5); } x.globalAlpha = 1; }],
  dep: [(c) => c.rain, (x, c, k) => { put(x, 'dep', -60 + k * (c.bw * .7), 82 + Math.sin(c.t * 3) * 1.5); }],
  den: [(c) => c.hour >= 18.5 || c.hour < 4, (x, c) => { for (let i = 0; i < 5; i++) { const a = c.t * (1.4 + i * .2) + i * 1.3; R(x, Math.round(c.bw + 118 + Math.cos(a) * 11), Math.round(-108 + Math.sin(a * 1.3) * 8), 2, 2, 'Y'); } }],
};
/** Hai dòng cảnh lệch nhịp nhau để phố không im cũng không rối */
export function canhNho(x: Cx, c: Canh) { const da = new Set<string>(); for (let n = 0; n < 2; n++) { const T = c.t + n * 9 + 4, i = Math.floor(T / D), k = (T % D) / D, h = Math.abs(hash('nho', n, i)); if (h % 5 === 0) continue; const L = Object.keys(NHO).filter((q, j) => j % 2 === n && NHO[q][0](c)); const q = L[(h >> 3) % L.length]; if (!q || da.has(q)) continue; da.add(q); NHO[q][1](x, c, k, h >> 5); } void spr; void RH; }
