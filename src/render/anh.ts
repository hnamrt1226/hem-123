/** Ảnh nhỏ cho album và cho bảng chọn khu trọ, ghép từ nền trời, nhà và nhân vật đã có. */
import { box, C, mk, R, type Cv } from './px';
import { AX, AY, lookOf, person } from './people';
import { FH, troi, type Khu } from './canh';
import { hash } from '../core/rng';
import type { Nguoi } from '../core/album';
export const AW = 144, AH = 84; const kho = new Map<string, Cv>();
const TUONG: Record<string, string> = { hem: '#e3a27a', dat: '#a9c79a', tro: '#d3b48c', matien: '#e9dcc0', daihoc: '#e0a5a0', khucn: '#a9bfca' };
export function anhNho(o: { key: string; khu: string; tang: number; who: Nguoi[]; k?: string }): Cv {
  const id = `${o.key}|${o.khu}|${o.tang}|${o.who.map((w) => w.id).join()}`; let c = kho.get(id); if (c) return c; if (kho.size > 160) kho.clear(); let x; [c, x] = mk(AW, AH); kho.set(id, c); const h = hash(o.key, o.khu) % 700, toi = o.k === 'nam', kh = o.khu as Khu, Y = 66;
  R(x, 0, 0, AW, AH, toi ? '#2c3363' : '#a8dbe2'); if (toi) for (let i = 0; i < 16; i++) R(x, hash('sao', i) % AW, hash('s', i) % 34, 1, 1, '#fff5d9'); x.globalAlpha = toi ? .35 : .9; for (const n of [0, 1] as const) x.drawImage(troi(kh, n), h, FH - (n ? 120 : 190), AW * 2, n ? 120 : 190, 0, Y - (n ? 44 : 62), AW, n ? 44 : 62); x.globalAlpha = 1; if (toi) for (let i = 0; i < 5; i++) { const a = 12 + (hash('ph', i) % 120), b = 8 + (hash('pb', i) % 18), q = ['#ffc15d', '#ff8f7a', '#9fe0d0'][i % 3]; for (let k = 0; k < 8; k++) R(x, Math.round(a + Math.cos(k * .785) * 6), Math.round(b + Math.sin(k * .785) * 6), 2, 2, q); }
  const fl = Math.min(o.tang, 10), fh = Math.min(15, Math.floor(56 / fl)), W = 60, X = o.who.length ? 6 : 42, g = '#6f5a68'; for (let f = 0; f < fl; f++) { const y = Y - (f + 1) * fh; R(x, X, y, W, fh, TUONG[o.khu] ?? TUONG.hem); R(x, X, y + fh - 1, W, 1, g); for (let k = 0; k < 4; k++) { const w = Math.max(3, fh - 7); R(x, X + 4 + k * 14, y + 3, 9, w, (hash(o.key, f, k) % 3 || !toi) && !toi ? '#8fc3cf' : '#ffd98a'); } } box(x, X - 2, Y - fl * fh - 3, W + 4, 4, 'R');
  R(x, 0, Y, AW, AH - Y, toi ? '#6b5f77' : '#cbb59a'); R(x, 0, Y, AW, 1, C.I); const n = o.who.length, S = X + W + 2; o.who.slice(0, 4).forEach((w, i) => { const p = person(lookOf(w.id, w.look, { name: w.n, age: w.age, job: w.job }), 'dung', 0), cx = n === 1 ? 104 : n === 2 ? 90 + i * 28 : S + 6 + i * 17, y = AH - 4 - (n > 2 && i % 2 ? 5 : 0); x.globalAlpha = .22; R(x, cx - 9, y - 1, 18, 3, 'I'); x.globalAlpha = 1; x.drawImage(p, cx - AX, y - AY); });
  if (o.k === 'cuoi') for (let i = 0; i < 26; i++) R(x, 66 + (hash('hoa', i) % 76), hash('hy', i) % 60, 2, 2, ['#ff8f7a', '#ffc15d', '#fff5d9'][i % 3]); return c;
}
