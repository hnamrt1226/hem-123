/** Vẽ một tấm biển: năm kiểu khung, hình riêng cho từng ngành, chữ thật nên dấu tiếng Việt luôn đúng */
import { partnerOf } from '../content/bien';
import { box, C, put, R, spr, type Cx } from './px';
/** Cỡ biển từng cấp trên cảnh */
export const CO: [number, number][] = [[92, 38], [100, 42], [112, 48], [132, 80], [92, 148]];
const F = '"Be Vietnam Pro",sans-serif', sangMau = (c: string) => 'WcYSP'.includes(c);
function chu(x: Cx, s: string, cx: number, cy: number, w: number, max: number, h: number, col: string) {
  const T = s.split(' '); let L = [s]; x.font = `800 ${max}px ${F}`; if (T.length > 1 && x.measureText(s).width > w) { let b = 1, d = 1e9; for (let i = 1; i < T.length; i++) { const q = Math.max(x.measureText(T.slice(0, i).join(' ')).width, x.measureText(T.slice(i).join(' ')).width); if (q < d) { d = q; b = i; } } L = [T.slice(0, b).join(' '), T.slice(b).join(' ')]; }
  let z = Math.min(max, h / L.length / 1.12); x.font = `800 ${z}px ${F}`; const q = Math.max(...L.map((l) => x.measureText(l).width)); if (q > w) { z *= w / q; x.font = `800 ${z}px ${F}`; } x.fillStyle = col; x.textAlign = 'center'; L.forEach((l, i) => x.fillText(l, cx, cy + (i - (L.length - 1) / 2) * z * 1.12 + z * .36));
}
/** t: thời gian để chạy hiệu ứng LED, on: đang sáng đèn, dem: trời tối */
export function veBien(x: Cx, id: string | null, X: number, Y: number, lv: number, t: number, on: boolean, dem: boolean, o: { rach?: boolean; mat?: boolean; /** gác trên cổng nhà, hai chân đứng hai bên trụ */ cong?: boolean } = {}) {
  const [w, h] = CO[lv - 1], p = id ? partnerOf(id) : null, nen = p?.col ?? 'q', dam = sangMau(nen) ? C.I : C.W; x.save();
  if (o.cong && lv < 5) { for (const a of [-45, 40]) { box(x, X + w / 2 + a, Y + h - 2, 5, 16 - Y - h, lv === 1 ? 'n' : 'q'); } if (lv === 1) { x.translate(X + w / 2, Y + h / 2); x.rotate(-.035); x.translate(-X - w / 2, -Y - h / 2); } }
  else if (lv === 1) { R(x, X - 3, Y - 6, 4, 60 - 0, 'n'); R(x, X + w - 1, Y - 2, 4, 56, 'n'); x.translate(X + w / 2, Y + h / 2); x.rotate(-.035); x.translate(-X - w / 2, -Y - h / 2); }
  else if (lv < 4) for (const a of lv === 2 ? [10, w - 16] : [w / 2 - 4]) R(x, X + a, Y + h, lv === 2 ? 5 : 8, Math.max(8, 60 - Y - h), 'I'); else if (lv === 4) { box(x, X + w / 2 - 8, Y + h, 16, 60 - Y - h, 'q'); } else for (const a of [18, h - 30]) R(x, X - 10, Y + a, 12, 6, 'I');
  box(x, X - (lv > 2 ? 3 : 0), Y - (lv > 2 ? 3 : 0), w + (lv > 2 ? 6 : 0), h + (lv > 2 ? 6 : 0), lv > 3 ? 'I' : lv === 3 ? 'S' : nen); R(x, X + 2, Y + 2, w - 4, h - 4, nen);
  if (lv === 1) { for (const [a, b] of [[2, 2], [w - 5, 2], [2, h - 5], [w - 5, h - 5]]) R(x, X + a, Y + b, 3, 3, 'W'); x.globalAlpha = .16; for (const a of [18, 41, 67]) R(x, X + a, Y + 3, 2, h - 6, 'I'); R(x, X + 20, Y + 3, 1, h - 6, 'W'); x.globalAlpha = 1; } if (lv === 2) { R(x, X + 2, Y + 2, w - 4, 2, 'W'); R(x, X + 2, Y + h - 4, w - 4, 2, 'I'); }
  if (!p) { x.globalAlpha = .9; chu(x, 'CHO THUÊ QUẢNG CÁO', X + w / 2, Y + h / 2, w - 12, lv > 3 ? 17 : 13, h - 8, C.W); x.restore(); return; }
  const k = spr('q_' + p.g) ? 'q_' + p.g : 'q_cu', doi = lv > 3 && Math.floor(t / 5) % 3 === 2; if (lv === 5) { put(x, k, X + w / 2 - 8, Y + 30); if (doi) chu(x, p.say, X + w / 2, Y + 88, w - 10, 11, 96, dam); else chu(x, p.ten, X + w / 2, Y + 84, w - 10, 20, 70, dam); R(x, X + 14, Y + h - 16, w - 28, 3, dam); }
  else if (lv === 4) { put(x, k, X + 8, Y + 26); chu(x, doi ? p.say : p.ten, X + w / 2 + (doi ? 0 : 10), Y + (doi ? 52 : 44), w - (doi ? 14 : 40), doi ? 11 : 21, doi ? 44 : 54, dam); const c = 'YRGc'[Math.floor(t * 2) % 4]; for (let i = 0; i < w - 4; i += 8) { R(x, X + 2 + i, Y + 2, 4, 2, i % 16 ? c : 'W'); R(x, X + 2 + i, Y + h - 4, 4, 2, i % 16 ? 'W' : c); } }
  else { put(x, k, X + 5, Y + h / 2 + 8); chu(x, p.ten, X + w / 2 + 10, Y + h / 2, w - 32, 13, h - 10, dam); }
  if (o.mat) for (const a of [.45, .72]) R(x, X + w * a, Y + h * .3, 12, h * .38, lv > 3 ? 'I' : nen); if (o.rach) { R(x, X + w * .6, Y + h - 10, 14, 10, '#94836f'); R(x, X + w * .6 + 3, Y + h - 6, 10, 12, nen); R(x, X + w * .3, Y + 6, 16, 5, '#ffffff55'); }
  if (dem && !on) { x.globalAlpha = .5; R(x, X, Y, w, h, '#141a3c'); x.globalAlpha = 1; } x.restore();
}
