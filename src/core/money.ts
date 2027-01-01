import { CFG } from './config';
import type { Game, Invoice, InvKind } from './types';
import { ym, dim, ymd, tickDay } from './cal';
export const nid = (g: Game, p = '') => p + (g.nid++).toString(36);
export const today = (g: Game) => tickDay(g.tick);

/** Loại giao dịch → nhóm sổ. thu/chi vận hành, vốn xây, thu hộ/chi hộ, cọc, vay. */
export const KIND: Record<string, { n: string; g: 'op' | 'cap' | 'pass' | 'dep' | 'fin' }> = {
  vay: { n: 'Tiền vay ngân hàng', g: 'fin' }, travay: { n: 'Trả gốc ngân hàng', g: 'fin' }, lai: { n: 'Lãi và phí vay', g: 'op' },
  nop: { n: 'Thuế doanh thu', g: 'op' }, phat: { n: 'Tiền phạt', g: 'op' },
  thue: { n: 'Tiền phòng', g: 'op' }, san: { n: 'Tiền sân', g: 'op' }, bien: { n: 'Tiền biển', g: 'op' }, dv: { n: 'Tiện ích', g: 'op' }, maymoc: { n: 'Sân thượng, điện mặt trời', g: 'op' }, sanh: { n: 'Sảnh dịch vụ', g: 'op' }, xe: { n: 'Gửi xe, sạc xe', g: 'op' }, coso: { n: 'Cơ sở khác', g: 'op' }, lienkhu: { n: 'Từ các khu trọ khác', g: 'fin' }, khac: { n: 'Thu khác', g: 'op' },
  matcoc: { n: 'Cọc khách bỏ', g: 'op' }, chung: { n: 'Chi chung', g: 'op' }, vanhanh: { n: 'Chi chạy thiết bị', g: 'op' }, sua: { n: 'Sửa chữa', g: 'op' }, baotri: { n: 'Bảo trì', g: 'op' },
  luong: { n: 'Lương nhân viên', g: 'op' }, phasan: { n: 'Xoá nợ khi phá sản', g: 'fin' },
  dangtin: { n: 'Đăng tin', g: 'op' }, chuyen: { n: 'Chuyện trong hẻm', g: 'op' }, hoantien: { n: 'Hoàn tiền phòng chưa ở', g: 'op' },
  dien: { n: 'Thu hộ điện nước', g: 'pass' }, chidien: { n: 'Chi hộ điện nước', g: 'pass' }, xay: { n: 'Vốn xây, mua sắm', g: 'cap' }, huyxay: { n: 'Hoàn tiền huỷ thi công', g: 'cap' },
  esc: { n: 'Cọc nhận trừ cọc trả', g: 'dep' }, coc: { n: 'Nhận cọc', g: 'dep' }, tracoc: { n: 'Trả cọc', g: 'dep' }, cantru: { n: 'Cọc cấn trừ nợ', g: 'dep' }, ung: { n: 'Dì May ứng', g: 'fin' }, traung: { n: 'Trả tiền ứng', g: 'fin' },
};

/** Cửa duy nhất làm thay đổi tiền. a = thu chi của mình, e = tiền cọc nhận vào hoặc trả ra. Cọc xài được nên cũng vào cash, esc nhớ phần còn phải trả. */
export function post(g: Game, k: string, a: number, note: string, o: { e?: number; at?: string; ref?: string } = {}) {
  a = Math.round(a); const e = Math.round(o.e ?? 0);
  if (!a && !e) return;
  const d = today(g), at = o.at ?? 'chung';
  g.cash += a + e; g.esc += e;
  g.led.push({ id: nid(g, 't'), d, k, a, e, at, note, ref: o.ref });
  const b = (g.books[ym(d)] ??= {}); b[k] = (b[k] ?? 0) + a; if (e) b.esc = (b.esc ?? 0) + e;
  if (KIND[k]?.g === 'op' || KIND[k]?.g === 'cap') { const s = (g.pl[at] ??= {}); const key = KIND[k].g === 'cap' ? 'cap' : ym(d); s[key] = (s[key] ?? 0) + a; }
  if (a > 0 && KIND[k]?.g === 'op') g.ys.in += a; if (a < 0 && KIND[k]?.g === 'op') g.ys.out -= a;
}
/** Khoản nhỏ vào nhiều lần: cộng dồn vào một dòng sổ của tháng cho gọn, tiền và sổ tháng vẫn đúng từng đồng */
/** Tiền nhỏ vừa vào qua khách dùng, màn hình đã hiện cạnh món đồ nên số lớn giữa màn không đếm nữa */
export const LE = { g: '', a: 0 };
/** Trả tiền biển hoặc tiền chỗ đã dồn: tối cuối tháng, hoặc ngay khi dừng hợp đồng. Trả về số vừa vào quỹ. */
export function traDon(g: Game, s: { cho?: number }, k: 'san' | 'bien', n: string, at: string): number { const a = Math.round(s.cho ?? 0); s.cho = 0; gop(g, k, a, n, at); return a; }
export function gop(g: Game, k: string, a: number, n: string, at: string) {
  a = Math.round(a); if (!a) return; if (a > 0 && LE.g === g.id) LE.a += a; const d = today(g), m = ym(d), note = `${n} tháng ${+m.slice(5)}`; let r: Game['led'][number] | undefined; for (let i = g.led.length - 1; i >= 0 && ym(g.led[i].d) === m; i--) { const t = g.led[i]; if (t.k === k && t.at === at && t.ref === 'gop' && t.note === note) { r = t; break; } }
  if (!r) { post(g, k, a, note, { at, ref: 'gop' }); return; } r.a += a; g.cash += a; const b = (g.books[m] ??= {}); b[k] = (b[k] ?? 0) + a; const s = (g.pl[at] ??= {}); s[m] = (s[m] ?? 0) + a; if (a > 0) g.ys.in += a; else g.ys.out -= a;
}
/** Dì May cho mượn khi người chơi nhận lời, ghi rõ lịch trả. */
export function advanceLoan(g: Game, need: number) {
  const amt = Math.ceil(need / 1_000_000) * 1_000_000;
  g.loan = { left: (g.loan?.left ?? 0) + amt, per: Math.max(500_000, Math.min(2_000_000, Math.ceil(((g.loan?.left ?? 0) + amt) / 12 / 100_000) * 100_000)) };
  g.cash += amt; const d = today(g);
  g.led.push({ id: nid(g, 't'), d, k: 'ung', a: amt, e: 0, at: 'chung', note: 'Dì May cho mượn' });
  const b = (g.books[ym(d)] ??= {}); b.ung = (b.ung ?? 0) + amt;
}
export const invKey = (con: string, m: string, kind: string, meter = '') => [con, m, kind, meter].filter(Boolean).join('|');
export function issue(g: Game, o: { con: string; who: string; at: string; ym: string; kind: InvKind; label: string; amt: number; due: number; meter?: string }): Invoice | null {
  const key = invKey(o.con, o.ym, o.kind, o.meter); const amt = Math.round(o.amt);
  if (amt <= 0 || g.inv.some((i) => i.key === key)) return null; // khoá duy nhất chống phát hành trùng
  const v: Invoice = { key, con: o.con, who: o.who, at: o.at, ym: o.ym, kind: o.kind, label: o.label, amt, paid: 0, ready: 0, due: o.due, st: 'open', pays: [], day: today(g) };
  g.inv.push(v); return v;
}
export const owed = (v: Invoice) => (v.st === 'open' ? v.amt - v.paid : 0);
export function receive(g: Game, v: Invoice, a: number, note = '') {
  a = Math.min(Math.round(a), owed(v)); if (a <= 0) return 0;
  const id = nid(g, 'p');
  v.paid += a; v.ready = Math.max(0, Math.min(v.ready, v.amt - v.paid)); v.pays.push({ id, d: today(g), a });
  if (v.paid >= v.amt) v.st = 'paid';
  post(g, v.kind, a, `${v.label}${note ? ' · ' + note : ''}`, { at: v.at, ref: v.key });
  return a;
}
export const readyList = (g: Game) => g.inv.filter((v) => v.st === 'open' && v.ready > 0);
/** Chỉ nhận tiền đã xác nhận. Bấm hai lần thì lần sau không còn gì để thu. */
export function collectReady(g: Game) { let s = 0; for (const v of readyList(g)) s += receive(g, v, v.ready, 'đã nhận'); return s; }
export function prorate(rent: number, from: number) { const a = ymd(from), n = dim(a.y, a.m); return Math.round((rent * (n - a.d + 1)) / n); }
export function unused(rent: number, end: number) { const a = ymd(end); if (a.d === 1) return 0; const n = dim(a.y, a.m); return Math.round((rent * (n - a.d + 1)) / n); }
export const fmt = (n: number) => Math.round(n).toLocaleString('vi-VN') + ' đ';
export function short(n: number) {
  const a = Math.abs(n), s = n < 0 ? '−' : '';
  if (a >= 1e9) return s + (a / 1e9).toFixed(2).replace('.', ',').replace(/,?0+$/, '') + ' tỷ';
  if (a >= 1e6) return s + (a / 1e6).toFixed(a >= 1e8 ? 0 : 1).replace('.', ',').replace(/,0$/, '') + ' tr';
  return s + Math.round(a / 1000) + 'k';
}
/** Tiền mặt phải bằng số dư mở sổ cộng mọi dòng đã ghi (kể cả tháng cũ đã gộp). */
export function reconcile(g: Game) {
  let c = g.cash0, e = g.esc0;
  for (const b of Object.values(g.books)) for (const [k, v] of Object.entries(b)) { c += v; if (k === 'esc') e += v; }
  return { cash: g.cash - c, esc: g.esc - e };
}
/** Thuế của một mức thu trong tháng */
export const taxOf = (rev: number) => CFG.tax.reduce((s, [from, k], i) => s + Math.max(0, Math.min(rev, CFG.tax[i + 1]?.[0] ?? Infinity) - from) * k, 0);
/** Doanh thu tính thuế của một tháng trong sổ */
export const revOf = (g: Game, k: string) => ['thue', 'hoantien', 'san', 'bien', 'maymoc', 'dv', 'sanh', 'xe'].reduce((s, x) => s + (g.books[k]?.[x] ?? 0), 0);
