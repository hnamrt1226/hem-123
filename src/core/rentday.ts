import type { Game, HH, Invoice } from './types';
import { conH, living, U } from './home';
import { addMonths, dim, fmtDay, ym, ymd } from './cal';
import { fmt, KIND, owed, receive, today } from './money';
import { done } from './life';
import { decide, view } from './story';
import { pick } from './rng';
/** Mùng 1: chủ trọ đi gõ cửa từng phòng. Mỗi phòng gộp tiền phòng tháng mới, điện nước tháng cũ và nợ cũ. */
export interface Door { h: HH; u: string; vs: Invoice[]; total: number }
export function doors(g: Game): Door[] { return living(g).map((h) => { const vs = g.inv.filter((v) => v.who === h.id && v.st === 'open'); return { h, u: conH(g, h.id)!.u, vs, total: vs.reduce((s, v) => s + owed(v), 0) }; }).filter((x) => x.total > 0).sort((a, b) => U(g, a.u)!.f - U(g, b.u)!.f || a.u.localeCompare(b.u)); }
export interface Knock { st: 'du' | 'thieu' | 'hen' | 'khat'; paid: number; t: string; msg?: string }
const SAY = {
  du: ['Dạ đây ạ, em đếm hai lần rồi.', 'Em để sẵn trong bao thư nè.', 'Chuyển khoản rồi nha, nghe ting chưa?', 'Nghe tiếng dép là em biết mùng 1.', 'Đủ nha, còn dư ly trà mời luôn.', 'May quá, em chưa kịp tiêu.', 'Tiền phòng đây, còn cục cưng là cái phòng này.', 'Gõ nhẹ thôi, nhà em có người ngủ. Tiền đây ạ.'],
  thieu: ['Em gửi trước chừng này, còn lại mấy bữa nữa nha.', 'Ví em còn nhiêu đây. Phần kia em đóng sau ạ.', 'Cho em chia hai lần được không, em đang chờ khách trả tiền.'],
  hen: ['Lương chưa về ạ.', 'Mở cửa ra là em biết ngay mà. Em chưa có liền.', 'Em đang trông tin nhắn ngân hàng còn hơn trông người yêu.'],
};
export function knock(g: Game, h: HH): Knock {
  const d = today(g), D = doors(g).find((x) => x.h === h); if (!D) return { st: 'du', paid: 0, t: 'Phòng này đóng đủ rồi.' };
  const m = g.msgs.find((x) => !x.done && x.kind === 'defer' && x.ref === h.id), vs = D.vs.filter((v) => !v.defer).sort((a, b) => a.day - b.day || (a.kind === 'thue' ? 1 : -1)), total = vs.reduce((s, v) => s + owed(v), 0); let paid = 0;
  const purse = () => Math.floor(Math.max(0, h.buf) / 1e4) * 1e4; const early = h.pay === 'payday' && purse() < total * 1.4; let give = early ? 0 : h.pay === 'partial' && purse() < total * 2 ? Math.round((total * .55) / 1e4) * 1e4 : total;
  give = Math.min(give, purse() >= total ? give : purse()); if (give < total * .25) give = 0;
  for (const v of vs) { const x = Math.min(owed(v), give - paid, h.buf); if (x <= 0) continue; const p = receive(g, v, x, 'gõ cửa'); h.buf -= p; paid += p; if (v.st === 'paid') done(g, h, v); }
  for (const v of vs) if (v.st === 'open') v.reminded ??= d; const K = [g.seed, h.id, ym(d)];
  if (m && view(g, m)) return { st: 'khat', paid, t: view(g, m)!.lines[0].t, msg: m.id }; if (paid >= total) return { st: 'du', paid, t: pick(SAY.du, ...K, 'du') };
  const a = ymd(d), pd = Math.min(h.payday, dim(a.y, a.m)), day = d - a.d + pd, next = day > d ? day : addMonths(day, 1); return paid ? { st: 'thieu', paid, t: pick(SAY.thieu, ...K, 'th') } : { st: 'hen', paid, t: `${pick(SAY.hen, ...K, 'he')} Ngày ${fmtDay(next)} em gửi.` };
}
export const answer = (g: Game, id: string, i: number) => { const c = g.cash, t = decide(g, id, i) ?? ''; return { t, paid: Math.max(0, g.cash - c) }; };
/** Tổng kết một tháng theo tiền thật đã vào ra */
export function monthSum(g: Game, k: string) {
  const b = g.books[k] ?? {}, v = (...x: string[]) => x.reduce((s, y) => s + (b[y] ?? 0), 0), L: [string, number][] = [['Tiền phòng', v('thue', 'hoantien')], ['Hàng quán, biển', v('san', 'bien')], ['Tiện ích', v('dv')], ['Sân thượng', v('maymoc')], ['Gửi xe, sạc xe', v('xe')], ['Sảnh dịch vụ', v('sanh')], ['Điện nước thu trừ chi', v('dien', 'chidien')], ['Nhà khác, thu khác', v('coso', 'khac', 'matcoc')], ['Chi chung, thiết bị', v('chung', 'vanhanh', 'dangtin')], ['Thuế doanh thu', v('nop')], ['Tiền phạt', v('phat')], ['Lãi và phí vay', v('lai')], ['Sửa chữa, bảo trì', v('sua', 'baotri')], ['Lương nhân viên', v('luong')], ['Chuyện trong hẻm', v('chuyen')]];
  const net = L.reduce((s, x) => s + x[1], 0); return { rows: L.filter((x) => x[1]), net, build: Object.entries(b).filter(([x]) => KIND[x]?.g === 'cap').reduce((s, x) => s + x[1], 0) };
}
export { fmt };
