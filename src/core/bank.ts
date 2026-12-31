import { CFG } from './config';
import { firstOf, ym } from './cal';
import { KIND, post, today } from './money';
import { living } from './home';
import { info } from './life';
import type { Game } from './types';
const B = CFG.bank;
/** Lời trung bình mỗi tháng của ba tháng trọn gần nhất, tính cả thu chi hộ điện nước */
export function profit(g: Game): number { const L: number[] = []; let d = firstOf(today(g)) - 1; for (let i = 0; i < 3 && d > g.flags.start; i++) { const b = g.books[ym(d)] ?? {}; L.push(Object.entries(b).reduce((s, [k, v]) => s + (['op', 'pass'].includes(KIND[k]?.g) ? v : 0), 0)); d = firstOf(d) - 1; } return L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0; }
/** Khoản trả đều mỗi tháng, đã gồm lãi trên số còn nợ */
export const perOf = (amt: number, n: number) => Math.ceil((amt * B.rate) / (1 - (1 + B.rate) ** -n) / 1e4) * 1e4;
/** Được vay nhiều nhất bao nhiêu với kỳ hạn này: tiền trả mỗi tháng không quá một phần lời */
export const limitOf = (g: Game, n: number) => Math.floor(Math.min(B.max, (Math.max(0, profit(g)) * B.share * (1 - (1 + B.rate) ** -n)) / B.rate) / B.step) * B.step;
export interface Need { t: string; now: string; ok: boolean }
/** Điều kiện vay. Đủ hết mới vay được. */
export function needs(g: Game): Need[] {
  const d = today(g) - g.flags.start, n = living(g).length, p = profit(g), r = Math.round(g.rep);
  return [{ t: `Trông nhà được ${B.days} ngày`, now: `${d} ngày`, ok: d >= B.days }, { t: `Có ít nhất ${B.homes} nhà đang thuê`, now: `${n} nhà`, ok: n >= B.homes }, { t: `Tiếng lành từ ${B.rep}/100`, now: `${r}/100`, ok: r >= B.rep }, { t: `Lời trung bình từ ${B.profit / 1e6} tr/tháng`, now: `${(p / 1e6).toFixed(1).replace('.', ',')} tr`, ok: p >= B.profit }, { t: 'Không còn nợ Dì May', now: g.loan ? 'còn nợ' : 'không nợ', ok: !g.loan }];
}
export const canBorrow = (g: Game) => !g.bank && needs(g).every((x) => x.ok);
export const feeOfLoan = (amt: number) => Math.round((amt * B.fee) / 1e4) * 1e4;
export function borrow(g: Game, amt: number, n: number): boolean {
  if (!canBorrow(g) || !B.terms.includes(n) || !Number.isFinite(amt) || amt < B.min || amt > limitOf(g, n)) return false; amt = Math.round(amt);
  g.bank = { amt, left: amt, per: perOf(amt, n), miss: 0 }; post(g, 'vay', amt, `Vay ngân hàng, ${n} tháng`); post(g, 'lai', -feeOfLoan(amt), 'Phí làm hồ sơ vay'); return true;
}
/** Còn khoảng mấy tháng nữa là trả xong */
export const monthsLeft = (left: number, per: number) => { let n = 0; for (let x = left; x > 0 && n < 600; n++) x = x + Math.round(x * B.rate) - per; return n; };
/** Trả thêm lúc nào cũng được, trừ thẳng vào nợ gốc */
export function payMore(g: Game, a: number): number { const b = g.bank; if (!b || !Number.isFinite(a)) return 0; const x = Math.min(Math.floor(a), b.left, Math.max(0, g.cash)); if (x <= 0) return 0; post(g, 'travay', -x, x === b.left ? 'Trả hết nợ ngân hàng' : 'Trả thêm nợ ngân hàng'); b.left -= x; if (b.left <= 0) { g.bank = null; info(g, 'Hết nợ ngân hàng', 'Tờ giấy nợ được gấp thành máy bay. Nó bay được đúng ba mét, ai cũng vỗ tay.'); } return x; }
/** Mùng 1: trả khoản cố định. Không đủ tiền thì lãi và phí trễ cộng vào nợ, tiếng lành giảm. */
export function bankMonth(g: Game) {
  const b = g.bank; if (!b) return; const lai = Math.round(b.left * B.rate), a = Math.min(b.per, b.left + lai);
  if (g.cash < a) { const phat = Math.round(b.per * B.late); b.left += lai + phat; b.miss++; g.rep = Math.max(0, g.rep - 3); info(g, 'Trễ khoản vay', `Mùng 1 không đủ ${(a / 1e6).toFixed(1).replace('.', ',')} tr để trả ngân hàng. Lãi và phí trễ đã cộng vào nợ, tiếng lành giảm 3. Có tiền thì vào Tài chính trả thêm.`); return; }
  if (lai) post(g, 'lai', -lai, 'Lãi vay ngân hàng'); const goc = a - lai; if (goc > 0) post(g, 'travay', -goc, 'Trả gốc vay ngân hàng'); b.left -= goc; if (b.left <= 0) { g.bank = null; info(g, 'Hết nợ ngân hàng', 'Khoản cuối cùng đã trả xong. Từ tháng sau không phải trả ngân hàng nữa.'); }
}
