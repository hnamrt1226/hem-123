/** Khách hỏi thuê phòng: đếm theo tháng, ước chừng tháng này, và đăng quảng cáo để có khách tới sớm. */
import type { Game, Unit } from './types';
import { addMonths, ym } from './cal';
import { capO, homes, interest, jobOn, market, vacant } from './home';
import { post, today } from './money';
import { clamp, pick, rint, rnd } from './rng';
import { newGuest } from './guest';
/** Mức khách để ý một phòng, đã tính nhà đông phòng và nhiều phòng trống cùng lúc */
export const sucHoi = (g: Game, u: Unit) => interest(g, u) * clamp(1.08 - homes(g).length * .009, .72, 1) / (1 + (vacant(g).length - 1) * .05);
/** r từ 0 tới 1 là may rủi của lượt này, trả về mấy người cùng tới */
export function soNguoi(g: Game, I: number, r: number) { const n = Math.min(5, Math.floor((I * 1.35 + r * 1.4) / Math.sqrt(Math.max(1, vacant(g).length / 2)))); return !n && r < I ? 1 : n; }
/** w từ 0 tới 1, trả về mấy ngày nữa mới có lượt khách kế */
export const cachNgay = (I: number, w: number) => Math.max(3, Math.round((6 + w * 8) / clamp(I, .3, 1.4)));
const trong = (g: Game) => vacant(g).filter((u) => u.st === 'home' && !jobOn(g, u.id));
/** Ước chừng mấy người hỏi trong một tháng với các phòng đang trống. Mỗi phòng có 4 người đợi là thôi, không ai hỏi thêm */
export const doanHoi = (g: Game) => Math.round(trong(g).reduce((s, u) => { const I = sucHoi(g, u); let n = 0; for (let i = 0; i < 10; i++) n += soNguoi(g, I, (i + .5) / 10) / 10; return s + Math.min(4, (n * 30) / cachNgay(I, .5)); }, 0));
/** Tháng này và tháng trước có mấy người hỏi */
export const soHoi = (g: Game) => { const d = today(g); return [g.flags['hoi' + ym(d)] ?? 0, g.flags['hoi' + ym(addMonths(d, -1))]] as [number, number | undefined]; };
/** Đăng xong phải chờ mấy ngày mới đăng tiếp */
export const QCCACH = 7;
/** Giá đăng: khoảng một phần mười tiền một phòng trống */
export const giaQc = (g: Game) => { const L = trong(g); return Math.max(2e5, Math.round((L.reduce((s, u) => s + market(g, u), 0) / Math.max(1, L.length)) * .1 / 5e4) * 5e4); };
/** Vì sao chưa đăng được, rỗng là đăng được */
export function vuongQc(g: Game): string { const d = today(g); if (g.flags.qcN) return 'Đang chờ khách tới'; const n = (g.flags.qcdang ?? -99) + QCCACH - d; if (n > 0) return `Đăng lại sau ${n} ngày`; if (!trong(g).length) return 'Đang kín phòng'; return g.cash < giaQc(g) ? 'Chưa đủ tiền' : ''; }
export function dangQc(g: Game): boolean { if (vuongQc(g)) return false; const d = today(g); post(g, 'dangtin', -giaQc(g), 'Đăng quảng cáo cho thuê phòng', { at: 'nha' }); g.flags.qcdang = d; g.flags.qcN = 1 + rint(2, g.seed, 'qc', d); g.flags.qcD = d + 1; return true; }
/** Mỗi sáng: tới ngày thì một khách do quảng cáo tới hỏi. Kín phòng giữa chừng thì họ thôi */
export function qcNgay(g: Game) {
  const d = today(g); if (!g.flags.qcN || d < (g.flags.qcD ?? 0)) return; const so = (u: Unit) => g.guests.filter((x) => x.unit === u.id).length, L = trong(g).filter((u) => capO(u) > 0 && so(u) < 6); if (!L.length) { if (d - g.flags.qcdang > 5) g.flags.qcN = 0; return; }
  const it = Math.min(...L.map(so)); newGuest(g, pick(L.filter((u) => so(u) === it), g.seed, 'qcp', d), `qc${d}`); g.flags.qcN--; g.flags.qcD = d + 1 + (rnd(g.seed, 'qcd', d) < .5 ? 1 : 0);
}
