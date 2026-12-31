/** Làm quen với chủ tiệm trong hẻm. Hỏi thăm không tốn tiền, mua ủng hộ thì thân nhanh hơn. */
import { NHO, TIEM, type Tiem } from '../content/tiem';
import { clamp, hash, rint } from './rng';
import { bust, living, vacant } from './home';
import { post, today } from './money';
import { newGuest } from './guest';
import type { Game } from './types';
export const QUEN = 30, THAN = 70, HOI = 3, MUA = 7;
export const tiemO = (g: Game): Tiem[] => TIEM[g.khu ?? 'hem'] ?? TIEM.hem;
export const tiemCua = (g: Game, id: string) => tiemO(g).find((t) => t.id === id);
export const banCua = (g: Game, id: string) => g.ban?.[id] ?? { p: 0, hoi: -99, mua: -99, nho: -99 };
export const mucThan = (p: number) => (p >= THAN ? 2 : p >= QUEN ? 1 : 0), TEN = ['Mới gặp', 'Quen mặt', 'Thân thiết'];
/** Mỗi tiệm nghỉ một ngày trong tuần, không trùng nhau hết */
export const tiemMo = (t: Tiem, day: number, hour: number) => hour >= t.from && hour < t.to && (day + hash('nghi', t.id)) % 7 !== 0;
const sua = (g: Game, id: string) => ((g.ban ??= {})[id] ??= { p: 0, hoi: -99, mua: -99, nho: -99 });
/** Còn mấy ngày nữa mới làm lại được, 0 là làm được */
export const cho = (g: Game, id: string, k: 'hoi' | 'mua' | 'nho') => { const b = banCua(g, id), n = k === 'hoi' ? HOI : k === 'mua' ? MUA : mucThan(b.p) === 2 ? 30 : 60; return Math.max(0, b[k] + n - today(g)); };
export function hoiTham(g: Game, id: string): string { const t = tiemCua(g, id); if (!t || cho(g, id, 'hoi')) return ''; const b = sua(g, id); b.hoi = today(g); b.p = clamp(b.p + 8); return `${t.n} nhớ mặt bạn hơn, thân thêm 8 điểm.`; }
export function muaUngHo(g: Game, id: string): string { const t = tiemCua(g, id); if (!t || cho(g, id, 'mua') || g.cash < t.gia) return ''; const b = sua(g, id); post(g, 'chuyen', -t.gia, `${t.mon}, mua của ${t.n}`, { at: 'nha' }); b.mua = today(g); b.p = clamp(b.p + 15); return `${t.n} cười tươi, thân thêm 15 điểm.`; }
/** Vì sao chưa nhờ được, rỗng là nhờ được */
export function vuongNho(g: Game, id: string): string { const t = tiemCua(g, id); if (!t || t.k === 'sua') return 'Tự có tác dụng'; if (mucThan(banCua(g, id).p) < 1) return 'Cần quen mặt trước'; const n = cho(g, id, 'nho'); if (n) return `Còn ${n} ngày nữa`; if (t.k === 'gt' && !vacant(g).length) return 'Đang kín phòng'; if (t.k !== 'gt' && t.k !== 'tin' && !living(g).length) return 'Chưa có ai ở'; return ''; }
export function nhoViec(g: Game, id: string): string {
  if (vuongNho(g, id)) return ''; const t = tiemCua(g, id)!, d = today(g); sua(g, id).nho = d;
  if (t.k === 'an') { for (const h of living(g)) h.mods.push({ a: 4, until: d + 30, why: 'bữa cơm cả xóm' }); return `${t.n} bưng nồi lớn qua. Cả xóm trọ ăn no, vui hơn 4 điểm.`; }
  if (t.k === 'gt') { const v = vacant(g), u = v[rint(v.length, g.seed, id, d)], x = newGuest(g, u, 'tiem' + d + id); return `${t.n} chỉ ${g.hhs[x.h].name} qua hỏi phòng ${u.id}.`; }
  if (t.k === 'tin') { g.rep = clamp(g.rep + 2); return `${t.n} khen nhà trọ với khách. Tiếng lành tăng 2 điểm.`; }
  g.mods.push({ attr: t.k === 'cay' ? 'green' : 'clean', a: 8, until: d + 30 }); bust(); return t.k === 'cay' ? `${t.n} chở mấy chậu cây qua, hành lang xanh hẳn.` : `${t.n} giặt chăn mền cho cả xóm, thơm mấy bữa liền.`;
}
/** Tiệm sửa đồ thân nhất trong khu quyết định mức bớt, không cộng dồn */
export const botSua = (g: Game) => 1 - Math.max(0, ...tiemO(g).filter((t) => t.k === 'sua').map((t) => [0, .1, .2][mucThan(banCua(g, t.id).p)]));
export const loiIch = (t: Tiem) => NHO[t.k];
