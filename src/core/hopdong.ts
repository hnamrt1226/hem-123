/** Mời dọn đi, đổi phòng do chủ trọ đề nghị, chỉnh giá thuê. Giao diện và lúc làm thật dùng chung một công thức tiền. */
import type { Game, HH, RoomCon, Unit } from './types';
import { TRAIT } from '../content/people';
import { clamp, pick, rnd } from './rng';
import { addMonths, dim, firstOf, fmtDay, nextFirst, ym, ymd } from './cal';
import { fmt, owed, post, short, today } from './money';
import { bust, conH, homes, living, market, rentNow, tierValue, U } from './home';
import { chiu, doiThat, tinhTien } from './doiphong';
import { roomsFor } from './don';
import { noi, xung } from './xung';

const r5 = (n: number) => Math.round(n / 5e4) * 5e4, dau = (g: Game, h: HH) => g.people[h.mem[0]];
const nho = (g: Game, h: HH, t: string) => { h.memo.push({ d: today(g), t }); };
const loi = (g: Game, h: HH, L: string[], k: string) => noi(g, pick(L, g.seed, h.id, k, today(g)), xung(dau(g, h)));
const mod = (g: Game, h: HH, a: number, n: number, why: string) => { h.mods = h.mods.filter((x) => x.why !== why); h.mods.push({ a, until: today(g) + n, why }); };

/* ---------- MỜI DỌN ĐI ---------- */
export interface Moi { hd: boolean; con: number; coc: number; boi: number; hoan: number; no: number; chi: number; du: boolean; ngay: number }
/** Tiền nong nếu mời dọn ngay. Cọc, đền và tiền chưa ở đều lấy từ ví, no là khoản khách còn thiếu được trừ vào cọc. */
export function tinhMoi(g: Game, h: HH): Moi {
  const c = conH(g, h.id)!, d = today(g), hd = !!c.end && c.end > d, ngay = d + 2, a = ymd(ngay), k = ym(ngay), n = dim(a.y, a.m); let hoan = 0;
  for (const v of g.inv) if (v.con === c.id && v.kind === 'thue' && v.paid > 0 && v.ym >= k) hoan += v.ym === k ? Math.min(v.paid, Math.round((rentNow(g, c) * (n - a.d + 1)) / n)) : v.paid;
  const boi = hd ? c.dep || c.rent : 0, no = g.inv.reduce((s, v) => s + (v.con === c.id && v.st === 'open' ? owed(v) : 0), 0); const chi = boi + hoan + Math.max(0, c.dep - no); return { hd, con: hd ? c.end! - d : 0, coc: c.dep, boi, hoan, no, chi, du: g.cash >= chi, ngay };
}
/** Cuối tháng gần nhất còn đủ một tuần để khách thu xếp */
export const cuoiThang = (g: Game) => { const d = today(g), n = nextFirst(d); return n - d >= 7 ? n : nextFirst(n); };
const buon = (g: Game, h: HH, a: number) => { mod(g, h, -a, 60, 'bị mời dọn đi'); for (const x of living(g)) if (x !== h && (x.rel[h.id] ?? 0) > 20) mod(g, x, -3, 45, 'hàng xóm bị mời dọn đi'); };
/** Người ở sẵn từ trước khi mình về trông nhà */
export const nguoiCu = (g: Game, h: HH) => { const c = conH(g, h.id); return !!c && c.start < g.flags.start; };
/** Người ở sẵn mà chuyện riêng còn dang dở thì chưa mời đi được, xong chuyện là mời thoải mái */
export const dangChuyen = (g: Game, h: HH) => nguoiCu(g, h) && !!h.cast && g.arcs.some((a) => a.id === h.cast);
export function moiNgay(g: Game, h: HH): string {
  const c = conH(g, h.id); if (!c || c.leave || dangChuyen(g, h)) return ''; const T = tinhMoi(g, h); if (!T.du) return ''; const d = today(g); if (T.boi) { post(g, 'chuyen', -T.boi, `Bồi thường mời dọn sớm · ${h.name}`, { at: c.u }); h.buf += T.boi; }
  c.leave = { day: d + 1 + Math.floor(rnd(g.seed, h.id, d, 'moi') * 3), early: false, why: 'chủ trọ mời dọn', refund: true, moi: 'a' }; buon(g, h, T.hd ? 12 : 7); g.rep = clamp(g.rep - (h.sat > 60 ? 2 : 1)); nho(g, h, 'Bị mời dọn đi'); bust();
  return `${loi(g, h, ['Dạ… để em gom đồ. Hơi bất ngờ chút.', 'Em hiểu rồi. Em xin vài bữa kiếm chỗ.', 'Vậy là em phải đi thiệt hả?'], 'a')}\n\n${h.name} dọn đi ngày ${fmtDay(c.leave.day)}. ${T.boi ? `Đã đền ${fmt(T.boi)} vì hợp đồng còn hạn. ` : ''}${c.dep ? 'Cọc và tiền' : 'Tiền'} phòng dư tính khi trả chìa khoá.`;
}
/** Khách có chịu kết thúc sớm vào cuối tháng không. 0 là chịu, số dương là xin hỗ trợ, -1 là không chịu. */
export function yCuoiThang(g: Game, h: HH): number { const c = conH(g, h.id)!, T = TRAIT[dau(g, h).trait], x = rnd(g.seed, h.id, ym(today(g)), 'yct') + (T.flake - .8) * .25 + (h.sat < 45 ? .25 : 0) - (h.sat > 70 ? .15 : 0); return x > .62 ? 0 : x > .22 ? r5(c.rent * (.4 + T.hag * .5)) : -1; }
export function moiCuoiThang(g: Game, h: HH, tra = 0): { ok: boolean; say: string; xin?: number } {
  const c = conH(g, h.id); if (!c || c.leave || dangChuyen(g, h)) return { ok: false, say: '' }; const d = today(g), day = cuoiThang(g), hd = !!c.end && c.end > day, chot = (s: string) => { c.leave = { day, early: false, why: 'chủ trọ mời dọn', refund: true, moi: 'b' }; mod(g, h, -4, 40, 'bị mời dọn đi'); nho(g, h, 'Được báo trước là sẽ trả phòng'); bust(); return { ok: true, say: `${s}\n\n${h.name} ở tới ${fmtDay(day)}.${c.dep ? ' Cọc trả lại sau khi tính xong tiền phòng và điện nước.' : ''}` }; };
  if (!hd) return chot(loi(g, h, ['Dạ, báo trước vậy là em cảm ơn rồi.', 'Để em tranh thủ kiếm phòng mới.'], 'b')); const y = yCuoiThang(g, h);
  if (y === 0) return chot(loi(g, h, ['Dạ được. Em cũng đang tính đổi chỗ.', 'Cuối tháng thì em kịp thu xếp.'], 'b0')); if (y > 0 && tra >= y) { if (g.cash < y) return { ok: false, say: 'Chưa đủ tiền.' }; post(g, 'chuyen', -y, `Hỗ trợ dọn đi · ${h.name}`, { at: c.u }); h.buf += y; return chot(loi(g, h, ['Dạ vậy thì được, em cảm ơn.', 'Có tiền thuê xe là em đi được rồi.'], 'b1')); }
  g.flags['moi' + h.id] = d; if (y > 0) return { ok: false, xin: y, say: loi(g, h, [`Hợp đồng em còn dài. Hỗ trợ em ${short(y)} tiền dọn thì em đồng ý.`, `Dọn giữa chừng tốn lắm. Em xin ${short(y)} được không ạ?`], 'b2') };
  return { ok: false, say: loi(g, h, ['Em ký hợp đồng rồi mà. Em xin ở cho hết hạn.', 'Chỗ này gần chỗ làm, em chưa đi được đâu.'], 'b3') + ' Tháng sau hỏi lại được.' };
}
export function khongGiaHan(g: Game, h: HH): string { const c = conH(g, h.id); if (!c || !c.end || c.leave) return ''; c.leave = { day: c.end, early: false, why: 'chủ trọ không gia hạn', refund: true, moi: 'c' }; c.asked = true; mod(g, h, -3, 60, 'sắp hết chỗ ở'); g.msgs = g.msgs.filter((m) => m.done || m.kind !== 'renew' || m.ref !== h.id); bust(); return `${h.name} ở hết hợp đồng, tới ${fmtDay(c.end, true)} thì trả phòng. Đổi ý thì mở lại bảng này.`; }
/** Đổi ý. Dọn ngay thì đã đền tiền và khách đã tìm chỗ nên không rút lại được. */
export function giuLai(g: Game, h: HH): string { const c = conH(g, h.id); if (!c?.leave?.moi || c.leave.moi === 'a') return ''; if (h.sat < 42 || rnd(g.seed, h.id, c.leave.day, 'giu') < .15) return loi(g, h, ['Em lỡ đặt cọc phòng khác rồi ạ.', 'Thôi, em quyết đi rồi.'], 'g0'); c.leave = null; c.asked = false; if (c.end && c.end <= today(g)) c.end = null; h.mods = h.mods.filter((x) => !['bị mời dọn đi', 'sắp hết chỗ ở'].includes(x.why)); delete g.flags['rao' + c.u]; bust(); return loi(g, h, ['Vậy em ở lại nha. May chưa gói đồ.', 'Dạ, em cũng chưa muốn đi.'], 'g1'); }
/** Rao phòng trước khi trống: người quan tâm hẹn dần, chỉ được xem và vào ở sau khi khách cũ trả chìa khoá */
export function raoTruoc(g: Game, u: string) { g.flags['rao' + u] ??= 1; }
export function raoNgay(g: Game) { for (const c of g.con) if (c.st === 'active' && g.flags['rao' + c.u]) { if (!c.leave) delete g.flags['rao' + c.u]; else if (g.flags['rao' + c.u] < 5 && rnd(g.seed, c.u, today(g), 'rao') < .3 + g.rep / 400) g.flags['rao' + c.u]++; } }
export const henXem = (g: Game, u: string) => Math.max(0, (g.flags['rao' + u] ?? 0) - 1);

/* ---------- ĐỀ NGHỊ CHUYỂN PHÒNG ---------- */
export interface Cho { u: Unit; gia: number }
export const phongChuyen = (g: Game, h: HH): Cho[] => { const c = conH(g, h.id); return !c ? [] : roomsFor(g, h.mem.length).filter((u) => u.id !== c.u).map((u) => ({ u, gia: Math.max(3e5, r5(Math.min(market(g, u), Math.max(c.rent, h.max)))) })).sort((a, b) => Math.abs(a.gia - c.rent) - Math.abs(b.gia - c.rent)).slice(0, 4); };
/** Mức khách chịu trả cho phòng được đề nghị: so chất lượng hai phòng, cộng thêm khi được dọn miễn phí hoặc bớt giá */
export function chiuChuyen(g: Game, h: HH, u: Unit, free: boolean, bot: boolean) { const c = conH(g, h.id)!, cu = U(g, c.u)!, hon = clamp((tierValue(u) - tierValue(cu)) / 4e6, -.3, .3), leo = (u.f - cu.f) * (h.tags.includes('kid') || dau(g, h).age === 'old' ? .05 : .015); return r5(Math.min(chiu(g, h, u, ''), c.rent * (1 + hon - Math.max(0, leo) + (free ? .05 : 0) + (bot ? .06 : 0)) + Math.max(0, market(g, u) - market(g, cu)) * .5)); }
export function deNghiChuyen(g: Game, h: HH, uid: string, gia: number, free: boolean, bot: boolean): { ok: boolean; say: string; back?: number } {
  const c = conH(g, h.id), u = U(g, uid); if (!c || !u || !roomsFor(g, h.mem.length).includes(u)) return { ok: false, say: 'Phòng đó vừa có người khác giữ chỗ.' }; const W = chiuChuyen(g, h, u, free, bot), phi = free ? 3e5 : 0; if (g.cash < 2e5 + phi + Math.max(0, -tinhTien(g, h, u, gia).bu)) return { ok: false, say: 'Chưa đủ tiền lo việc dọn phòng.' };
  if (gia > W) { const back = W; if (gia > W * 1.35 || back < 3e5) return { ok: false, say: loi(g, h, ['Em ở phòng này quen rồi, em xin không đổi.', 'Đổi vậy em thấy không hơn gì phòng cũ.'], 'c0') }; return { ok: false, back, say: loi(g, h, [`Phòng đó mà ${short(back)} thì em dọn qua.`, `Em tính kỹ rồi, ${short(back)} là em đi liền.`], 'c1') }; }
  if (phi) post(g, 'chuyen', -phi, `Thuê người khiêng đồ · ${h.name}`, { at: c.u }); const cu = c.u, r = doiThat(g, h, u, gia, 'moi'); if (!r) return { ok: false, say: 'Chưa dọn được, thử lại sau.' }; if (bot) c.cut = { pct: 10, until: addMonths(nextFirst(today(g)), 2) }; delete g.flags['rao' + cu]; return { ok: true, say: `${loi(g, h, ['Dạ được, để em khiêng đồ.', 'Đổi gió chút cũng hay.'], 'c2')}\n\n${r}${bot ? ' Bớt 10% trong hai tháng tới.' : ''}` };
}

/* ---------- CHỈNH GIÁ THUÊ ---------- */
export type Han = 1 | 3 | 6 | 'hd' | 'mai';
export const HAN: [Han, string][] = [[1, '1 tháng'], [3, '3 tháng'], [6, '6 tháng'], ['hd', 'Hết hợp đồng'], ['mai', 'Lâu dài']];
/** Giá mới áp dụng từ ngày nào */
export function apTu(g: Game, h: HH, gia: number): { day: number; t: string } { const c = conH(g, h.id)!, d = today(g), chua = g.inv.some((v) => v.con === c.id && v.kind === 'thue' && v.ym === ym(d) && v.st === 'open' && !v.paid); if (gia < c.rent && chua) return { day: firstOf(d), t: 'Tính ngay tháng này vì khách chưa đóng' }; if (gia > c.rent && c.end && c.end - d <= 60 && c.end > d) return { day: c.end, t: `Từ lúc gia hạn, ${fmtDay(c.end, true)}` }; const n = nextFirst(d); return { day: n, t: `Từ ${fmtDay(n)}${gia > c.rent && c.end ? ', nếu khách đồng ý sửa hợp đồng' : ''}` }; }
/** Mức tăng khách còn chịu được, tính từ thu nhập, độ vui, giá hợp lý, thời gian ở và độ lớn của lần tăng */
export function tranTang(g: Game, h: HH) { const c = conH(g, h.id)!, u = U(g, c.u)!, m = market(g, u), y = (today(g) - h.since) / 365, T = TRAIT[dau(g, h).trait], hd = !!c.end && c.end - today(g) > 60; return Math.min(h.max, m * (1.04 - T.hag * .06), c.rent * (1.02 + Math.max(0, h.sat - 40) * .0034 + Math.min(.05, y * .015) + (rnd(g.seed, h.id, ym(today(g)), 'tt') - .4) * .05) * (hd ? .97 : 1)); }
/** Lời đoán hiện trước khi bấm, không nói chắc */
export function doan(g: Game, h: HH, gia: number): string { const c = conH(g, h.id)!, W = tranTang(g, h); return gia === c.rent ? 'Giá không đổi.' : gia < c.rent ? 'Chắc chắn vui.' : gia <= W * .98 ? 'Có vẻ chịu được.' : gia <= W * 1.06 ? 'Sẽ trả giá lại.' : gia > h.max ? 'Quá sức của họ, có thể dọn đi.' : 'Khó chịu với mức này.'; }
export function chinhGia(g: Game, h: HH, gia0: number, han: Han = 'mai'): { ok: boolean; say: string; back?: number } {
  const c = conH(g, h.id); if (!c || c.leave) return { ok: false, say: 'Khách này sắp dọn đi rồi.' }; const d = today(g), gia = Math.max(3e5, Math.round(gia0 / 1e4) * 1e4), T = apTu(g, h, gia); if (gia === c.rent) return { ok: false, say: 'Giá này đang áp dụng rồi.' };
  if (gia < c.rent) { const pct = (1 - gia / c.rent) * 100, tu = T.day; c.nextRent = undefined; c.cut = undefined; if (han === 'mai') { if (tu <= d) c.rent = gia; else c.nextRent = { rent: gia, day: tu }; } else c.cut = { pct, until: han === 'hd' ? Math.max(c.end ?? addMonths(tu, 12), tu + 2) : addMonths(tu, han - 1) + 2 };
    if (tu <= d) for (const v of g.inv) if (v.con === c.id && v.kind === 'thue' && v.ym === ym(d) && v.st === 'open' && !v.paid) v.amt = Math.max(v.ready, Math.min(v.amt, gia)); mod(g, h, Math.min(10, 2 + pct * .5), 90, 'được giảm tiền phòng'); nho(g, h, `Được giảm tiền phòng còn ${short(gia)}`); bust(); return { ok: true, say: `${loi(g, h, ['Thiệt hả? Em cảm ơn nhiều nha.', 'Đỡ quá trời luôn. Em nhớ ơn này.', 'Tháng này được ăn thêm hai bữa lẩu rồi.'], 'd')}\n\n${T.t}${han === 'mai' ? '.' : `, ${HAN.find((x) => x[0] === han)![1].toLowerCase()}. Hết hạn thì tự về ${fmt(c.rent)}.`}` }; }
  const K = 'gia' + h.id; if (d - (g.flags[K] ?? -999) < 60) return { ok: false, say: 'Mới bàn chuyện giá gần đây, để một hai tháng nữa.' }; const W = tranTang(g, h);
  if (gia <= W) { g.flags[K] = d; c.cut = undefined; c.nextRent = { rent: gia, day: T.day }; mod(g, h, -Math.min(6, 1 + (gia / c.rent - 1) * 40), 60, 'mới bị tăng giá'); nho(g, h, `Đồng ý giá mới ${fmt(gia)}`); return { ok: true, say: `${loi(g, h, ['Dạ, mức đó em chịu được.', 'Phòng này đáng giá vậy, em đồng ý.', 'Lên giá hả… thôi cũng được.'], 'e')}\n\n${fmt(gia)}, ${T.t.toLowerCase()}.` }; }
  const back = r5(Math.max(c.rent, W * .985)); if (gia <= W * 1.12 && back > c.rent) return { ok: false, back, say: loi(g, h, [`${short(gia)} thì căng quá. ${short(back)} được không ạ?`, `Em lo nổi ${short(back)} thôi.`], 'f') }; g.flags[K] = d; mod(g, h, -5, 60, 'bị hỏi tăng giá');
  if (!c.end && gia > h.max && h.sat < 60) { c.leave = { day: cuoiThang(g), early: false, why: 'giá mới cao quá', refund: true }; nho(g, h, 'Dọn đi vì giá tăng quá sức'); return { ok: false, say: `${loi(g, h, ['Mức đó em theo không nổi. Em xin trả phòng cuối tháng.', 'Vậy chắc em kiếm chỗ khác.'], 'h')}` }; }
  return { ok: false, say: `${loi(g, h, ['Hợp đồng ghi giá cũ mà. Em xin giữ y vậy.', 'Em xin giữ giá cũ, tháng nào em cũng vừa đủ.'], 'i')} Giữ giá cũ.` };
}
export const hanLai = (g: Game, c: RoomCon) => (c.end ? Math.max(0, c.end - today(g)) : 0);
