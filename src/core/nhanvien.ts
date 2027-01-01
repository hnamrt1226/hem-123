/** Việc hằng ngày của người làm thuê: quản lý cho thuê và thu tiền, thợ sửa đồ hỏng, trả lương ngày mùng 5. */
import type { Game, Guest } from './types';
import { dim, ym, ymd } from './cal';
import { post, today } from './money';
import { bust, conOf, market, U } from './home';
import { negotiate } from './guest';
import { info } from './life';
import { doors, knock } from './rentday';
import { nvSua } from './hong';
import { coNv, luong, NVM, NVS, nvMo, type NvId } from './nv';

export const NGAYLUONG = 5;
/** Thuê giữa tháng thì trả phần ngày còn lại của tháng này */
export const luongDau = (g: Game, id: NvId) => { const a = ymd(today(g)), n = dim(a.y, a.m); return Math.round((luong(g, id) * (n - a.d + 1)) / n / 1e4) * 1e4; };
export function thueNv(g: Game, id: NvId): boolean { const c = luongDau(g, id), d = today(g); if (!nvMo(g) || coNv(g, id) || g.cash < c) return false; post(g, 'luong', -c, `Lương ${NVM[id].n.toLowerCase()}, tới hết tháng`, { at: 'nha' }); (g.nv ??= {})[id] = { d, m: ym(d), n: 0, a: 0 }; bust(); return true; }
export function nghiNv(g: Game, id: NvId) { if (g.nv) delete g.nv[id]; bust(); }
/** Quản lý chốt khách: dưới 92% giá quanh đây thì đòi lên một lần, dưới 85% thì từ chối */
function choThue(g: Game, gu: Guest): boolean {
  const u = U(g, gu.unit), n = gu.neg; if (!u || conOf(g, u.id) || n.st !== 'moi' || n.round > 0 || n.log.length || gu.hold) return false; const m = market(g, u); let doi = 0;
  negotiate(g, gu, { a: 'xem' }); for (let i = 0; i < 5 && g.guests.includes(gu) && ['ban', 'chot'].includes(n.st); i++) {
    if (n.move === 'do' && doi < 2) { doi++; negotiate(g, gu, { a: 'giu' }); } else if (n.offer < m * .92 && doi < 1) { doi++; negotiate(g, gu, { a: 'gia', price: m }); } else if (n.offer < m * .85) { negotiate(g, gu, { a: 'tuchoi' }); } else negotiate(g, gu, { a: 'dongy' }); }
  return conOf(g, u.id)?.h === gu.h;
}
export function nvGio(g: Game, h: number) {
  if (!g.nv) return; const d = today(g), a = ymd(d), q = g.nv.quanly, t = g.nv.tho; if (h === 0 && a.d === 1) for (const x of NVS) { const v = g.nv[x.id]; if (v) { v.n = 0; v.a = 0; } }
  if (q && h === 7 && a.d === 1) for (const x of doors(g)) if (!g.msgs.some((m) => !m.done && m.kind === 'defer' && m.ref === x.h.id)) q.a += knock(g, x.h).paid;
  if (q && (h === 10 || h === 16)) for (const gu of [...g.guests]) if (g.guests.includes(gu) && choThue(g, gu)) q.n++;
  if (t && h >= 8 && h <= 18) t.n += nvSua(g);
  if (h === 18 && a.d >= NGAYLUONG) for (const x of NVS) { const v = g.nv[x.id], k = ym(d); if (!v || v.m === k) continue; const c = luong(g, x.id); if (g.cash < c) { nghiNv(g, x.id); info(g, `${x.ten} xin nghỉ`, `Mùng ${NGAYLUONG} không đủ tiền trả lương ${x.n.toLowerCase()}. Có tiền lại thì vào Xây dựng, mục Nhân viên để thuê.`); } else { v.m = k; post(g, 'luong', -c, `Lương ${x.n.toLowerCase()} tháng ${a.m}`, { at: 'nha' }); } }
}
