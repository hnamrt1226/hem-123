import { box, line, mk, put, R, round, type Cv, type Cx } from './px';
import { lookOf, person, type Look } from './people';
/** Tranh pixel cho truyện mở đầu, 176×110, hai khung hình */
const W = 176, H = 110, may = () => lookOf('Dì May', 87, { name: 'Dì May' });
/** Người chơi hồi nhỏ và bây giờ cùng tóc, cùng màu áo để nhận ra */
const BOY: Look = { skin: 's1', hair: 'h0c0', face: 'e0', top: 't0c1', bottom: 'b0c6', shoes: 'q0c6', hat: '', detail: '', extra: '', hand: '', tall: 1 };
export const you = (nu?: boolean): Look => (nu ? { ...BOY, hair: 'h3c0', top: 't0c2' } : BOY);
interface Cast { you: Look; kid: Look } const MA: Look = { ...BOY, hair: 'h4c0', top: 't6c0', bottom: 'b3c6', shoes: 'q1c1', tall: 1 };
const at = (x: Cx, L: Look, cx: number, y: number, pose = 'dung', f = 0, face = '', flip = false) => { const c = person(L, pose, f, -1, false, face); x.save(); if (flip) { x.translate(cx * 2, 0); x.scale(-1, 1); } x.drawImage(c, cx - 36, y - 64); x.restore(); };
const sky = (x: Cx, a: string[], h: number) => a.forEach((c, i) => R(x, 0, Math.round((h * i) / a.length), W, Math.ceil(h / a.length) + 1, c));
const city = (x: Cx, y: number, c: string, lit: string, k: number, up = 0) => { for (let i = 0, a = -4; a < W; i++) { const w = 14 + ((i * 7 + k) % 5) * 4, h = 22 + ((i * 13 + k * 3) % 7) * 6 + up; R(x, a, y - h, w, h, c); for (let r = y - h + 5; r < y - 5; r += 7) for (let q = a + 3; q < a + w - 4; q += 6) if ((i * 5 + r * 3 + q + k) % 4 < 2) R(x, q, r, 3, 3, lit); a += w + 2; } };
const room = (x: Cx, wall: string, low: string) => { R(x, 0, 0, W, 92, wall); R(x, 0, 64, W, 28, low); R(x, 0, 63, W, 2, 'I'); R(x, 0, 92, W, 18, '#8a6f78'); R(x, 0, 92, W, 2, 'I'); for (let i = 0; i < W; i += 22) R(x, i, 94, 1, 16, '#6d5a66'); };
const sign = (x: Cx, a: number, b: number) => { box(x, a, b, 62, 14, 'G'); x.fillStyle = '#fff5d9'; x.font = '700 9px "Be Vietnam Pro"'; x.textAlign = 'center'; x.fillText('HẺM 123', a + 31, b + 10.5); };
/** Cổng hẻm đang mở, nhìn từ ngoài đường */
const gate = (x: Cx, a: number, w: number, y: number) => { for (const p of [a, a + w - 9]) { box(x, p, y - 62, 9, 62, 'A'); box(x, p - 2, y - 66, 13, 6, 'C'); } box(x, a, y - 76, w, 5, 'q'); sign(x, a + w / 2 - 31, y - 86); };
/** Dãy trọ một tầng, bốn cửa */
const row = (x: Cx, a: number, w: number, y: number) => { box(x, a, y - 40, w, 40, 'N'); R(x, a + 1, y - 14, w - 2, 13, 'n'); for (let i = 0; i < 4; i++) { const p = a + 6 + (i * (w - 8)) / 4; box(x, p, y - 28, 10, 28, i === 3 ? 'q' : 'm'); box(x, p + 13, y - 26, 10, 10, i > 1 ? 'K' : 'Y'); } box(x, a - 4, y - 48, w + 8, 10, 's'); for (let i = a; i < a + w; i += 6) R(x, i, y - 47, 1, 8, 'q'); box(x, a + w * .62, y - 49, 16, 8, 'A'); box(x, a + 14, y - 48, 12, 7, 'C'); };
const rain = (x: Cx, f: number) => { x.globalAlpha = .55; for (let i = 0; i < 60; i++) { const a = (i * 37 + f * 9) % W, b = (i * 53 + f * 31) % H; R(x, a, b, 1, 5, 'S'); } x.globalAlpha = 1; };
const ART: Record<string, (x: Cx, f: number, P: Cast) => void> = {
  phong104(x, f, P) {
    room(x, '#f2c48f', '#dd9a68'); box(x, 12, 12, 38, 30, 'c'); R(x, 13, 34, 36, 7, 'g'); R(x, 30, 12, 2, 30, 'I'); R(x, 13, 26, 36, 2, 'I');
    box(x, 24, 62, 46, 5, 'n'); R(x, 28, 67, 3, 25, 'I'); R(x, 63, 67, 3, 25, 'I'); round(x, 40, 48, 26, 8, 'K'); box(x, 58, 48, 8, 15, 'K'); R(x, 43, 56, 2, 5 + f, 'S'); box(x, 28, 57, 20, 5, 'P');
    at(x, MA, 24, 94, 'dung', f); box(x, 72, 93, 26, 5, 'W'); R(x, 84, 93, 1, 5, 'I'); at(x, P.kid, 84, 97, 'doc', f, 'e5');
    box(x, 118, 14, 48, 79, 'q'); R(x, 122, 18, 40, 74, '#ffe2a0'); x.fillStyle = '#32263c'; x.font = '700 9px "Be Vietnam Pro"'; x.textAlign = 'center'; box(x, 92, 22, 22, 12, 'W'); x.fillStyle = '#32263c'; x.fillText('104', 103, 31.5);
    at(x, may(), 142, 94, 'dung', f, 'e5', true); round(x, 119, 66, 16, 7, 'C'); R(x, 123, 68, 2, 2, 'L'); R(x, 128, 68, 2, 2, 'L');
  },
  cong(x, f, P) {
    sky(x, ['#f4b07e', '#f6c08a', '#f9d29c', '#fde2b4'], 84); R(x, 130, 40, 14, 14, '#fff0c4'); R(x, 128, 42, 18, 10, '#fff0c4'); city(x, 88, '#d99a86', '#f3c8a0', 2, -16); R(x, 0, 88, W, 22, '#a98a80'); R(x, 0, 88, W, 2, 'I'); gate(x, 84, 84, 92);
    at(x, may(), 126, 96, 'vay', f, 'e5'); box(x, 12, 84, 20, 14, 'n'); R(x, 21, 84, 3, 14, 'L'); box(x, 16, 73, 15, 12, 'N'); at(x, MA, 48, 100); at(x, P.kid, 72, 102, 'vay', f, 'e5'); box(x, 30, 86, 9, 15, 'R'); R(x, 32, 81, 1, 5, 'I'); R(x, 36, 81, 1, 5, 'I'); R(x, 32, 81, 5, 1, 'I');
  },
  vanphong(x, f, P) {
    R(x, 0, 0, W, 92, '#3a3a5c'); box(x, 8, 8, 160, 52, '#232a4a'); x.save(); x.beginPath(); x.rect(9, 9, 158, 50); x.clip(); city(x, 60, '#39436b', '#ffc15d', 1); x.restore(); R(x, 60, 8, 2, 52, 'I'); R(x, 114, 8, 2, 52, 'I'); R(x, 0, 92, W, 18, '#2c2a45'); R(x, 0, 91, W, 2, 'I');
    for (const a of [2, 140]) { box(x, a, 68, 34, 4, 'K'); R(x, a + 3, 72, 2, 20, 'I'); R(x, a + 29, 72, 2, 20, 'I'); box(x, a + 9, 54, 16, 12, '#2a2f4d'); R(x, a + 16, 65, 2, 3, 'I'); }
    x.globalAlpha = .16; for (let i = 0; i < 8; i++) R(x, 84 - i * 5, 26 + i * 8, 30 + i * 10, 8, 'Y'); x.globalAlpha = 1; at(x, P.you, 82, 96, 'dtngoi', f, 'e7'); box(x, 70, 74, 60, 5, 'n'); R(x, 74, 79, 3, 14, 'I'); R(x, 123, 79, 3, 14, 'I'); put(x, 'boxes', 94, 75); if (f) { R(x, 118, 34, 2, 4, 'Y'); R(x, 123, 37, 4, 2, 'Y'); R(x, 113, 37, 3, 2, 'Y'); }
  },
  goi(x, f, P) {
    R(x, 0, 0, 87, H, '#3a3a5c'); R(x, 89, 0, 87, H, '#f2c48f'); x.save(); x.beginPath(); x.rect(0, 0, 87, H); x.clip(); city(x, 70, '#2c3357', '#ffc15d', 3); R(x, 0, 70, 87, 40, '#2c2a45'); R(x, 0, 70, 87, 3, 'q'); for (let i = 6; i < 87; i += 12) R(x, i, 73, 2, 21, 'q'); at(x, P.you, 44, 104, 'dt', f, 'e1'); x.restore();
    R(x, 89, 78, 87, 14, '#dd9a68'); R(x, 89, 92, 87, 18, '#8a6f78'); R(x, 89, 91, 87, 2, 'I'); box(x, 98, 12, 24, 18, 'W'); R(x, 101, 15, 18, 12, 'm'); box(x, 144, 10, 22, 26, 'c'); R(x, 154, 10, 2, 26, 'I'); at(x, may(), 130, 102, 'dt', 1 - f, 'e5', true); R(x, 150, 60, 2, 42, 'I'); R(x, 146, 59, 7, 3, 'n'); R(x, 86, 0, 4, H, 'I');
  },
  mua(x, f, P) {
    sky(x, ['#7d8ea6', '#8c9bb0', '#9ba9bb', '#acb7c5'], 90); R(x, 0, 0, 40, 90, '#5d6b86'); R(x, 136, 0, 40, 90, '#56647f'); for (let r = 5; r < 82; r += 10) for (let q = 4; q < 36; q += 9) { R(x, q, r, 5, 5, (r + q) % 4 ? '#7786a0' : '#ffd98f'); R(x, 138 + q, r, 5, 5, (r * 3 + q) % 5 ? '#7786a0' : '#ffd98f'); } R(x, 39, 0, 2, 90, 'I'); R(x, 135, 0, 2, 90, 'I');
    row(x, 46, 84, 90); R(x, 0, 90, W, 20, '#6f7488'); R(x, 0, 90, W, 2, 'I'); R(x, 20, 100, 34, 2, '#96a2b5'); R(x, 104, 104, 40, 2, '#96a2b5'); sign(x, 57, 24); R(x, 60, 38, 2, 6, 'I'); R(x, 114, 38, 2, 6, 'I');
    at(x, P.you, 88, 106, 'o', f); box(x, 100, 90, 11, 16, 'R'); R(x, 103, 84, 1, 6, 'I'); R(x, 107, 84, 1, 6, 'I'); R(x, 103, 84, 5, 1, 'I'); rain(x, f);
  },
  nguoi(x, f, P) {
    R(x, 0, 0, W, 92, '#efaf77'); R(x, 0, 70, W, 22, '#c88258'); R(x, 0, 0, W, 8, 's'); for (let i = 3; i < W; i += 7) R(x, i, 0, 1, 7, 'q'); R(x, 0, 8, W, 2, 'I'); R(x, 0, 92, W, 18, '#8a6f78'); R(x, 0, 91, W, 2, 'I'); x.font = '700 9px "Be Vietnam Pro"'; x.textAlign = 'center';
    for (const [a, n] of [[14, '101'], [104, '102']] as const) { box(x, a, 26, 32, 66, 'm'); R(x, a + 4, 30, 24, 28, '#4f9a90'); R(x, a + 25, 62, 3, 5, 'Y'); box(x, a + 38, 30, 22, 12, 'W'); x.fillStyle = '#32263c'; x.fillText(n, a + 49, 39.5); }
    at(x, BAY(), 50, 98, 'vay', f, 'e5'); R(x, 60, 78, 1, 4, 'Y'); at(x, HAN(), 118, 98, 'dung', f, 'e5'); at(x, DUY(), 146, 98, 'dung', 1 - f, 'e1');
  },
  dot(x, f, P) {
    room(x, '#d3a27c', '#b47d5c'); for (const [a, b, w, h] of [[66, 0, 44, 8], [74, 8, 26, 7], [82, 15, 11, 5]]) R(x, a, b, w, h, '#8d6a58'); for (let i = 0; i < 3; i++) R(x, 80 + i * 6, 22 + ((i * 17 + f * 24) % 56), 2, 4, 'c'); put(x, 'bucket', 78, 98); R(x, 70, 99, 30, 2, 'c');
    box(x, 14, 18, 42, 75, 'q'); R(x, 20, 24, 30, 68, '#5a4a5c'); for (let i = 0; i < 6; i++) { R(x, 50, 80 - i * 4, 6, 1, 'W'); } line(x, 124, 20, 134, 36); line(x, 134, 36, 129, 46); line(x, 150, 58, 142, 70); box(x, 142, 18, 24, 20, '#7d8ea6'); R(x, 153, 18, 2, 20, 'I');
    at(x, P.you, 68, 100, 'soi', f);
  },
  chiakhoa(x, f, P) {
    sky(x, ['#e59a86', '#f0ae88', '#f7c592'], 88); city(x, 88, '#b87c80', '#ffd9a0', 4, 4); R(x, 0, 88, W, 22, '#8a6f78'); R(x, 0, 88, W, 2, 'I'); gate(x, 4, 88, 92); at(x, may(), 32, 100, 'dung', f, 'e5'); at(x, P.you, 66, 100, 'dung', 1 - f, 'e1', true);
    R(x, 45, 77, 9, 1, 'I'); box(x, 46, 78, 7, 6, 'Y'); R(x, 48, 80, 3, 2, 'I'); R(x, 46, 84, 2, 7 - f, 'Y'); R(x, 50, 84, 2, 5 + f, 'Y'); R(x, 52, 87, 2, 1, 'Y');
    R(x, 112, 72, 56, 1, 'I'); round(x, 104, 78, 70, 18, '#2a2136'); round(x, 118, 66, 42, 16, '#2a2136'); R(x, 122, 69, 16, 10, '#8fb0c4'); R(x, 142, 69, 14, 10, '#4a4560'); R(x, 125, 72, 6, 7, 'N'); R(x, 130, 74, 7, 5, 'I'); R(x, 132, 75, 3, 3, f ? 'W' : 'q'); if (f) { R(x, 124, 66, 22, 1, 'W'); R(x, 133, 60, 2, 5, 'W'); } for (const a of [112, 154]) { round(x, a, 90, 13, 13, 'I'); R(x, a + 4, 94, 5, 5, 's'); } R(x, 104, 84, 4, 4, 'Y');
  },
};
export const BAY = () => lookOf('baykhoa', 95, { name: 'Chú Bảy Khoá', age: 'old' });
export const HAN = (): Look => ({ ...BOY, skin: 's0', hair: 'h1c1', top: 't1c5', bottom: 'b0c5', extra: '', detail: 'd2' }), DUY = (): Look => ({ ...BOY, skin: 's2', hair: 'h6c0', top: 't0c3', extra: 'a2', tall: 2 });
const memo = new Map<string, Cv>();
export function introArt(k: string, f: number, nu = false): Cv { const id = k + f + nu; let c = memo.get(id); if (!c) { const [cv, x] = mk(W, H), me = you(nu); ART[k]?.(x, f, { you: me, kid: { ...me, bottom: 'b1c1', kid: true, tall: 0 } }); memo.set(id, (c = cv)); } return c; }
