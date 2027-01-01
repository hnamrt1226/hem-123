/** Hình thật của các món nâng cấp chung: cổng, mái, chữa cháy, hành lang, sổ thu tiền, sân trước. Mua bậc nào là thấy bậc đó ngay trong cảnh. */
import { hash } from '../core/rng';
import { HANGMAX } from '../content/house';
import { box, line, put, R, round, type Cx } from './px';
type Chu = (s: string, a: number, b: number, px: number, c: string) => void;
/** Cổng nằm bên trái nhà, lúc nào cũng có. Từ cổng tới nhà là sân nhà mình: sân phơi, cống, chốt bảo vệ đều nằm trong này */
export const CONGX = -242, CONGY = 14;
const TRU = 62;
/** lv là bậc an ninh: 0 cổng gỗ cũ không khoá, 1 cổng sắt có khoá, 2 thêm camera, 3 khoá thông minh, 4 có bảo vệ, 5 cổng thẻ */
export function veCong(x: Cx, lv: number, t: number, dark: number, ten: string, txt: Chu) {
  const X = CONGX, Y = CONGY, W = 80, toi = dark > .3, moi = lv >= 5;
  // tường rào hai bên
  for (const [a, w] of [[X - 24, 24], [X + W, -4 - X - W]] as const) { box(x, a, Y - 34, w, 34, moi ? '#e9e4d8' : lv >= 3 ? '#c9d3d6' : '#c98263'); R(x, a - 1, Y - 38, w + 2, 5, 'I'); R(x, a, Y - 37, w, 3, moi ? 'Y' : lv ? 'L' : 'N'); if (lv < 3) for (let j = 0; j < 4; j++) for (let i = (j % 2) * 6 + 4; i < w - 4; i += 12) R(x, a + i, Y - 29 + j * 7, 6, 1, 'A'); else for (let i = 8; i < w - 2; i += 12) R(x, a + i, Y - 29, 1, 26, moi ? '#cfc6b2' : 'q'); if (lv >= 2) for (let i = 3; i < w - 2; i += 6) { R(x, a + i, Y - 45, 2, 8, 'I'); R(x, a + i, Y - 47, 2, 2, moi ? 'Y' : 's'); } }
  // cánh cổng
  if (!lv) { /* gỗ cũ, một cánh xệ mở, không khoá */ for (let i = 0; i < 3; i++) box(x, X + 10 + i * 9, Y - 40 + (i % 2) * 3, 8, 38 - (i % 2) * 3, i % 2 ? 'n' : 'A'); R(x, X + 9, Y - 31, 28, 3, 'I'); R(x, X + 9, Y - 13, 28, 3, 'I'); for (let i = 0; i < 2; i++) box(x, X + 58 + i * 7, Y - 37 + i * 3, 6, 38 - i * 2, i ? 'A' : 'n'); R(x, X + 57, Y - 26, 15, 3, 'I'); }
  else if (!moi) { /* hai cánh sắt khép kín */ const c = lv >= 3 ? 'B' : 'D', s = lv >= 3 ? 'c' : 'G'; for (const a of [X + 9, X + 41]) { box(x, a, Y - 50, 31, 49, c); R(x, a + 3, Y - 46, 25, 24, lv >= 3 ? '#9fc7d6' : '#a9c3b4'); for (let i = 0; i < 5; i++) R(x, a + 4 + i * 5, Y - 47, 2, 26, 'I'); box(x, a + 3, Y - 20, 25, 16, s); R(x, a + 6, Y - 17, 19, 2, 'W'); for (let i = 0; i < 5; i++) { R(x, a + 4 + i * 5, Y - 55, 2, 5, 'I'); R(x, a + 4 + i * 5, Y - 56, 2, 2, 'Y'); } } if (lv < 3) { R(x, X + 36, Y - 31, 9, 2, 'I'); round(x, X + 36, Y - 29, 9, 9, 'Y'); R(x, X + 40, Y - 26, 2, 3, 'I'); } else { box(x, X + 43, Y - 34, 8, 14, 'I'); R(x, X + 45, Y - 32, 4, 4, Math.sin(t * 3) > 0 ? 'G' : '#8fe0b0'); for (let i = 0; i < 4; i++) R(x, X + 45 + (i % 2) * 3, Y - 26 + (i >> 1) * 3, 1, 1, 'W'); } }
  else { /* cửa kính trượt, máy quẹt thẻ */ for (const a of [X + 9, X + 41]) { box(x, a, Y - 52, 31, 51, 'Y'); R(x, a + 3, Y - 49, 25, 45, '#9fd6de'); for (let i = 0; i < 12; i++) R(x, a + 6 + i, Y - 30 - i, 3, 2, '#dff6f6'); R(x, a + 3, Y - 22, 25, 2, 'W'); } for (const a of [X + 12, X + 62]) { box(x, a, Y - 16, 8, 20, 'D'); R(x, a + 2, Y - 14, 4, 3, Math.sin(t * 2 + a) > 0 ? 'G' : 'c'); } }
  // trụ, đèn, bảng tên
  for (const a of [X - 2, X + W - 8]) { box(x, a, Y - TRU, 10, TRU + 1, moi ? '#f3eee1' : lv ? '#e3a27a' : '#b98f78'); R(x, a + 1, Y - 12, 8, 2, moi ? 'Y' : 'A'); R(x, a - 2, Y - TRU - 3, 14, 4, 'I'); R(x, a - 1, Y - TRU - 2, 12, 2, moi ? 'Y' : 'L'); if (lv) { R(x, a + 4, Y - TRU - 6, 2, 3, 'I'); round(x, a, Y - TRU - 15, 10, 10, toi ? 'Y' : 'W'); } else line(x, a + 3, Y - 44, a + 6, Y - 30, 'A'); }
  if (lv) { R(x, X + 8, Y - TRU - 2, W - 16, 3, 'I'); box(x, X + 8, Y - TRU - 15, W - 16, 15, moi ? 'I' : lv >= 3 ? 'B' : 'G'); txt(ten, X + W / 2, Y - TRU - 4.5, 8, moi ? '#ffc15d' : '#fff5d9'); }
  if (lv >= 2) { put(x, 'camnho', X + W + 2, Y - TRU + 12); if (Math.sin(t * 5) > 0) R(x, X + W + 4, Y - TRU + 2, 2, 2, '#ff5b4d'); if (!moi) { box(x, X + 12, Y - 21, 25, 14, 'Y'); txt('CAMERA', X + 24.5, Y - 12, 5.5, '#32263c'); } }
}
/** Mái nhà: 1 mái tôn đỏ chống nóng, 2 hai lớp có quạt hút, 3 phủ cây */
export function veMai(x: Cx, bw: number, top: number, lv: number, t: number) {
  if (!lv) return; const A = -12, B = bw + 12;
  if (lv < 3) { const c = lv === 1 ? ['#db5650', '#c0443f'] : ['#4485a4', '#387089']; for (let i = A, n = 0; i < B; i += 12, n++) { if (lv === 2) { R(x, i, top - 27, 12, 8, 'I'); R(x, i, top - 26, 11, 6, n % 2 ? '#d1e1dd' : '#b9ccd0'); } R(x, i, top - 19, 12, 14, 'I'); R(x, i, top - 18, 11, 11, c[n % 2]); R(x, i + 1, top - 17, 9, 2, lv === 1 ? '#f08a7e' : '#81c9d5'); R(x, i + 2, top - 7, 8, 2, c[n % 2]); } }
  if (lv === 2) for (let a = 120; a < bw; a += 190) { R(x, a + 5, top - 34, 8, 8, 'q'); round(x, a, top - 48, 18, 16, 's'); const k = Math.floor(t * 10) % 4; for (let i = 0; i < 4; i++) R(x, a + 2 + ((i * 4 + k) % 15), top - 46, 1, 12, 'D'); R(x, a + 4, top - 50, 10, 3, 'I'); }
  if (lv === 3) { R(x, A, top - 20, B - A, 15, 'I'); R(x, A + 1, top - 19, B - A - 2, 6, '#8fac60'); R(x, A + 1, top - 13, B - A - 2, 7, 'A'); for (let i = A, n = 0; i < B - 8; i += 9, n++) { const h = 7 + ((n * 7) % 6); round(x, i, top - 16 - h, 12, h + 2, n % 3 ? 'g' : 'G'); if (n % 4 === 1) { R(x, i + 4, top - 14 - h, 3, 3, n % 8 === 1 ? 'P' : 'Y'); } const d = (n * 5) % 15; if (d > 3) { R(x, i + 3, top - 7, 2, d, 'G'); R(x, i + 1, top - 6 + d * .5, 2, 2, 'g'); R(x, i + 5, top - 7 + d, 2, 2, 'g'); } } }
}
/** Chữa cháy trong từng phòng: 2 đầu báo khói nháy đỏ, 3 thêm ống đỏ và đầu phun trên trần */
export function veChay(x: Cx, X: number, Y: number, W: number, lv: number, t: number) {
  if (lv < 2) return; if (lv > 2) { R(x, X + 3, Y + 3, W - 6, 4, 'I'); R(x, X + 3, Y + 4, W - 6, 2, 'R'); for (let a = 26; a < W - 10; a += 48) { R(x, X + a, Y + 6, 4, 4, 's'); R(x, X + a - 2, Y + 10, 8, 2, 'I'); } }
  const a = X + Math.round(W * .5) + 14, b = Y + (lv > 2 ? 7 : 3); box(x, a, b, 15, 6, 'W'); R(x, a + 3, b + 5, 9, 2, 'q'); R(x, a + 6, b + 2, 3, 2, (t + X * .01) % 2 < .35 ? '#ff3b30' : '#a63a36');
}
/** Trong giếng thang: bình chữa cháy, lối thoát, cây và thảm hành lang */
export function veLoi(x: Cx, y: number, hanh: number, chay: number) {
  if (hanh >= 2) { put(x, 'plants', 1, y - 1); } if (hanh === 3) { R(x, 3, y - 3, 49, 3, 'R'); R(x, 3, y - 3, 49, 1, 'Y'); for (const a of [5, 43]) { R(x, a + 2, y - 94, 2, 4, 'I'); round(x, a, y - 91, 6, 9, 'Y'); } }
  if (chay) { box(x, 43, y - 57, 10, 22, 'W'); R(x, 46, y - 53, 4, 2, 'I'); R(x, 45, y - 51, 6, 14, 'I'); R(x, 46, y - 50, 4, 12, 'R'); R(x, 47, y - 48, 1, 7, 'P'); R(x, 50, y - 52, 2, 5, 'I'); box(x, 2, y - 84, 17, 9, 'G'); R(x, 5, y - 81, 7, 2, 'W'); R(x, 11, y - 82, 2, 4, 'W'); R(x, 13, y - 81, 2, 2, 'W'); }
}
const QR = ['1101', '1011', '0110', '1001'];
export const qr = (x: Cx, a: number, b: number, s: number) => { R(x, a - s, b - s, s * 6, s * 6, 'I'); R(x, a - s / 2, b - s / 2, s * 5, s * 5, 'W'); QR.forEach((r, j) => [...r].forEach((c, i) => { if (+c) R(x, a + i * s, b + j * s, s, s, 'I'); })); };
/** Thu tiền phòng, treo ở sảnh: 1 sổ kẹp, 2 bảng QR, 3 màn hình ứng dụng */
export function veSo(x: Cx, lv: number, t: number) {
  if (!lv) return; const a = 102, b = -84; if (lv === 1) { box(x, a, b, 20, 26, 'n'); R(x, a + 3, b + 4, 14, 19, 'W'); R(x, a + 6, b - 1, 8, 4, 'q'); for (let i = 0; i < 4; i++) { R(x, a + 5, b + 8 + i * 4, 7, 1, 'q'); R(x, a + 13, b + 7 + i * 4, 2, 2, 'G'); } }
  else if (lv === 2) { box(x, a - 1, b, 24, 28, 'G'); qr(x, a + 5, b + 5, 3); R(x, a + 4, b + 23, 14, 2, 'W'); } else { box(x, a - 3, b - 3, 30, 32, 'I'); R(x, a - 1, b - 1, 26, 28, '#2f6f86'); R(x, a - 1, b - 1, 26, 6, 'G'); const n = Math.floor(t * 1.2) % 4; for (let i = 0; i < 3; i++) { R(x, a + 2, b + 8 + i * 6, 20, 4, 'W'); R(x, a + 17, b + 9 + i * 6, 3, 2, i < n ? 'G' : 's'); } R(x, a + 9, b + 29, 6, 4, 'q'); }
}
/** Sân trước: 1 nền xi măng ở ô mới, 2 lát gạch và bàn ghế, 3 chợ đêm có dây đèn lồng */
export function veSan(x: Cx, bw: number, lv: number, dark: number, t: number, ban: string[]) {
  const o = (c: number, k: [string, string], id: string) => { R(x, c - 38, 44, 76, 22, 'I'); R(x, c - 37, 45, 74, 20, k[0]); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) if ((i + j) % 2) R(x, c - 37 + i * 8, 45 + j * 5, 8, 5, k[1]); if (!ban.includes(id) && lv > 1) { put(x, 'ghenhua1', c - 30, 58); put(x, 'table', c - 18, 60); put(x, 'ghenhua1', c + 22, 58); } };
  if (lv > 0) o(bw - 212, ['#d8cdbd', '#c8bca9'], 'san3'); if (lv > 1) o(bw - 136, ['#e0a07c', '#cf8763'], 'san4');
  if (lv > 2) { o(bw - 288, ['#8a7396', '#776085'], 'san5'); const A = bw - 334, B = bw - 92, n = 11; for (const a of [A, B]) { R(x, a - 1, -22, 4, 84, 'I'); R(x, a, -21, 2, 82, 'n'); } const y = (i: number) => -18 + Math.sin((i / n) * Math.PI) * 13; for (let i = 0; i < n; i++) line(x, A + ((B - A) * i) / n, y(i), A + ((B - A) * (i + 1)) / n, y(i + 1), 'I'); for (let i = 1; i < n; i++) { const a = Math.round(A + ((B - A) * i) / n + Math.sin(t + i) * .8), b = Math.round(y(i)); if (dark > .3) { x.globalAlpha = .25; round(x, a - 8, b - 1, 17, 17, 'Y', 'Y'); x.globalAlpha = 1; } round(x, a - 4, b + 1, 9, 11, ['R', 'Y', 'G', 'C'][i % 4]); R(x, a - 2, b + 1, 5, 1, 'I'); R(x, a, b + 12, 1, 3, 'I'); } }
}
/** Nước sinh hoạt khi mái đã có món khác ở ô đầu: bồn đứng trên giàn sắt cao cho khỏi bị che */
export function veGian(x: Cx, a: number, b: number, w: number) { for (const q of [a + 2, a + w - 5]) { R(x, q, b - 62, 4, 62, 'I'); R(x, q + 1, b - 62, 2, 62, 'q'); } line(x, a + 4, b - 58, a + w - 5, b - 6, 'q'); line(x, a + w - 5, b - 58, a + 4, b - 6, 'q'); R(x, a - 1, b - 65, w + 2, 5, 'I'); R(x, a, b - 64, w, 3, 's'); }

/** Khu nhận hàng nằm gọn một góc trước sân, không bày hàng ra chỗ khác */
export const HANGX = 108, HANGY = 54;
const GIOHANG = [.2, .15, .1, .1, .1, .1, .15, .2, .35, .5, .7, .85, .9, .85, .9, 1, 1, .95, .8, .65, .5, .4, .3, .25], MAUHANG = ['#b98556', '#c99a68', '#a9744a', '#d6b183'];
/** Bao nhiêu gói đang chờ: theo số người ở, mỗi ngày mỗi khác, sáng ít, chiều đầy, tối vơi. Ngày trùng tháng như 11/11 thì hàng về nhiều */
export const soHang = (nguoi: number, hat: number, day: number, h: number, lv: number, sale: boolean) => Math.min(HANGMAX[lv], Math.round(HANGMAX[lv] * Math.min(1, .35 + nguoi / 20) * (.35 + (hash('hang', hat, day) % 70) / 100) * (sale ? 1.8 : 1) * GIOHANG[h]));
const goi = (x: Cx, a: number, b: number, w: number, h: number, i: number) => { box(x, a, b - h, w, h, MAUHANG[i % 4]); R(x, a + (w >> 1) - 1, b - h + 1, 2, h - 2, '#e9d3a8'); if (i % 3 === 0) R(x, a + 2, b - 5, 3, 2, 'W'); };
export function veHang(x: Cx, lv: number, n: number, t: number) {
  const X = HANGX, Y = HANGY; R(x, X - 2, Y - 1, [72, 68, 74, 76, 90][lv], 5, 'rgba(50,38,60,.2)');
  if (!lv) { [[0, 0], [17, 0], [34, 0], [8, 13], [25, 13], [17, 25]].slice(0, n).forEach(([a, c], i) => goi(x, X + 10 + a, Y + 2 - c, 16 - (i % 2), 13 - (i > 4 ? 2 : 0), i)); return; }
  put(x, 'i_hang' + lv, X, Y + 2);
  if (lv < 3) { const so = lv === 1 ? 5 : 6, T = lv === 1 ? [Y - 2, Y - 16] : [Y - 3, Y - 20, Y - 37]; for (let i = 0; i < n; i++) { const c = i % so; goi(x, Math.floor(X + 6 + c * (lv === 1 ? 10.5 : 9.6)), T[Math.floor(i / so)], 9, 7 + ((i * 5) % 4), i); } return; }
  // tủ có khoá: ngăn có hàng thì đèn đỏ, ngăn trống đèn xanh
  const O: [number, number][] = []; if (lv === 3) for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) O.push([4 + i * 13, 10 + j * 11]); else for (const q of [4, 49]) for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) O.push([q + i * 11, 10 + j * 10]);
  const H = lv === 3 ? 68 : 72, w = lv === 3 ? 12 : 11, h = lv === 3 ? 11 : 10; O.forEach(([a, b], i) => { const day = (i * 7) % O.length < n, px = X + a, py = Y + 2 - H + b; if (day) { R(x, px + 1, py + 1, w - 2, h - 2, '#9a8f9c'); box(x, px + 2, py + h - 7, w - 5, 6, MAUHANG[i % 4]); } R(x, px + w - 3, py + 2, 1, 2, day ? 'R' : 'G'); }); if (lv === 4 && Math.sin(t * 3) > 0) R(x, X + 40, Y + 2 - H + 32, 5, 2, '#8fe0b0');
}
