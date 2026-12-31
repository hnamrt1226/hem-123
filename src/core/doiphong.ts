/** Người thuê tự xin đổi phòng. Người chơi chọn phòng, báo giá, hứa sửa phòng cũ, ghi nhận hoặc từ chối. Sổ sách tự làm hết. */
import type { Game, HH, Msg, Person, Unit } from './types';
import { SLOT, TPL } from '../content/house';
import { TRAIT } from '../content/people';
import { pick, rint, rnd } from './rng';
import { dim, season, ym, ymd } from './cal';
import { fmt, issue, nid, post, receive, short, today } from './money';
import { bust, conH, homes, lift, living, market, rentNow, tierValue, U } from './home';
import { buySlot, slotBlock, slotCost } from './estate';
import { relocate, roomsFor } from './don';
import { soc, whoIs, loverOf } from './soc';
import { noi, xung } from './xung';

/** lý do: [tên ngắn, lời khách, muốn gì] */
export const LYDO: Record<string, [string, string[], string]> = {
  luong: ['Được tăng lương', ['Em mới được tăng lương. Em muốn đổi qua phòng tốt hơn một chút, ở đây thôi chứ không đi đâu.', 'Tháng này lương lên rồi. Có phòng nào đẹp hơn thì cho em coi với.'], 'phòng tốt hơn phòng đang ở'],
  viec: ['Có việc mới', ['Em nhận việc mới rồi. Giờ em muốn chỗ ở đàng hoàng hơn, có góc ngồi làm.', 'Đi làm chỗ mới, đồ đạc nhiều hơn. Em đổi phòng được không ạ?'], 'phòng tốt hơn phòng đang ở'],
  thatnghiep: ['Thu nhập giảm', ['Em mới mất việc. Em không muốn rời đây, cho em qua phòng rẻ hơn được không?', 'Tiền vô ít lại rồi. Em xin đổi qua phòng nhỏ hơn cho đỡ tiền.'], 'phòng rẻ hơn'],
  yeu: ['Có người yêu', ['Em có người yêu rồi. Bạn em hay qua ăn cơm, em muốn phòng gọn đẹp hơn.', 'Dạo này em hay có khách. Phòng này tiếp người ta hơi ngại.'], 'phòng tốt hơn phòng đang ở'],
  cuoi: ['Mới cưới', ['Tụi em cưới rồi. Tụi em muốn một căn hộ riêng cho ra nhà ra cửa.', 'Giờ là vợ chồng rồi, một phòng thấy chật quá.'], 'căn hộ'],
  chiatay: ['Mới chia tay', ['Em với người cũ ở gần nhau quá, ngày nào cũng đụng mặt. Cho em đổi chỗ khác nha.', 'Em muốn qua tầng khác. Gặp nhau ở cầu thang hoài, khó xử lắm.'], 'phòng ở tầng khác'],
  ghep: ['Ở ghép bị chật', ['Tụi em ở ghép mà phòng nhỏ quá. Có căn nào rộng hơn không ạ?', 'Hai đứa mà có một cái bàn. Tụi em muốn đổi căn rộng hơn.'], 'căn hộ'],
  be: ['Đón con về ở', ['Tụi em sắp đón con về ở chung. Phòng này không đủ chỗ cho con nít.', 'Bé nhà em sắp dọn vô ở với ba mẹ. Tụi em cần căn có phòng khách.'], 'căn hộ'],
  thu: ['Muốn nuôi thú cưng', ['Em muốn nuôi một con mèo. Phòng này chật quá, em xin phòng rộng hơn hoặc ở tầng thấp.', 'Em tính nhận nuôi con mèo hoang ngoài sân. Có phòng nào hợp không ạ?'], 'phòng rộng hơn hoặc tầng thấp'],
  hangxom: ['Không hợp hàng xóm', ['Em với phòng bên không nói chuyện được nữa. Cho em qua tầng khác cho yên.', 'Phòng kế bên làm em mệt quá. Em xin đổi chỗ.'], 'phòng ở tầng khác'],
  thap: ['Muốn ở tầng thấp', ['Leo cầu thang riết đau gối. Em muốn xuống tầng thấp hơn.', 'Ngày nào cũng leo mấy tầng, em đuối rồi. Dưới kia có phòng nào không?'], 'phòng tầng thấp hơn'],
  lanh: ['Muốn có máy lạnh', ['Nóng quá em ngủ không được. Có phòng nào gắn máy lạnh không ạ?', 'Trưa phòng em như cái lò. Em muốn đổi qua phòng có máy lạnh.'], 'phòng có máy lạnh'],
  canho: ['Muốn căn hộ riêng', ['Em ở đây lâu rồi, giờ dư dả hơn. Em muốn thuê hẳn một căn hộ.', 'Em để dành được rồi. Có căn hộ nào trống thì ưu tiên em nha.'], 'căn hộ'],
};
const r5 = (n: number) => Math.round(n / 5e4) * 5e4, HON = ['luong', 'viec', 'yeu'], TO = ['cuoi', 'ghep', 'be', 'canho'], XA = ['chiatay', 'hangxom'];
const gan = (h: HH, d: number, t: string, n = 45) => h.memo.some((m) => m.t === t && d - m.d <= n);
/** Người mà khách muốn ở xa ra */
const ne = (g: Game, h: HH, why: string): HH | undefined => { const d = today(g); for (const P of Object.values(soc(g).p)) { const mine = h.mem.includes(P.a) ? 0 : h.mem.includes(P.b) ? 1 : -1; if (mine < 0 || (h.mem.includes(P.a) && h.mem.includes(P.b))) continue; if (why === 'chiatay' ? !(P.ex && d - P.ex < 90) : P.gh < 2) continue; const o = whoIs(g, mine ? P.a : P.b); if (o && Math.abs(o.u.f - U(g, conH(g, h.id)!.u)!.f) < (why === 'chiatay' ? 2 : 1)) return o.h; } };
/** Các lý do đang đúng với một nhà, kèm độ thúc bách */
export function lyDo(g: Game, h: HH): [string, number][] {
  const c = conH(g, h.id), u = c && U(g, c.u); if (!u) return []; const d = today(g), o: [string, number][] = [], add = (k: string, w: number, ok: boolean) => { if (ok) o.push([k, w]); }, tro = u.k === 'tro', kid = h.mem.some((m) => g.people[m]?.age === 'kid'), P2 = h.mem.length === 2 ? Object.values(soc(g).p).find((P) => h.mem.includes(P.a) && h.mem.includes(P.b)) : undefined, doi = ['doi', 'vochong', 'moicuoi'].includes(h.type), old = g.people[h.mem[0]]?.age === 'old';
  add('viec', 5, gan(h, d, 'Tìm được việc mới')); add('luong', 3, gan(h, d, 'Tăng thu nhập')); add('thatnghiep', 5, !!h.mat || gan(h, d, 'Bị giảm thu nhập')); const L = loverOf(g, h); add('yeu', 1, h.mem.length === 1 && !!L && L.P.tinh === 'yeu' && !!L.P.dy && d - L.P.dy < 120);
  add('cuoi', 5, tro && P2?.tinh === 'cuoi' && !!P2.cuoi && d - P2.cuoi < 200); add('ghep', .6, tro && h.mem.length === 2 && !doi && !kid && d - h.since > 120); add('be', .7, tro && doi && !kid && h.mem.length === 2 && d - h.since > 240); add('thu', .5, !h.pet && (h.taste === 'vuoncay' || h.hobby === 'meo') && d - h.since > 90 && (tro || u.f > 1));
  add('chiatay', 5, !!ne(g, h, 'chiatay')); add('hangxom', 4, !!ne(g, h, 'hangxom')); add('thap', old ? 4 : .5, !lift(g) && u.f >= (old ? 1 : 4)); add('lanh', 1.6, season(d) === 'nang' && (u.fin.cool?.t ?? 0) < 3); add('canho', 1, tro && d - h.since > 420 && h.max > 4.6e6); return o;
}
export interface Hop { u: Unit; gia: number; vi: string[] }
/** Mức cao nhất khách chịu cho phòng này */
export const chiu = (g: Game, h: HH, u: Unit, why: string) => { const m = market(g, u), hag = TRAIT[g.people[h.mem[0]].trait].hag, c = conH(g, h.id)!; return Math.max(3e5, r5(Math.min(why === 'thatnghiep' ? Math.min(h.max, c.rent * .92) : Math.max(h.max, c.rent), m * (1.13 - .15 * hag + rnd(g.seed, h.id, u.id, 'ch') * .05)))); };
/** Tối đa ba phòng trống hợp nhất với điều khách đang cần */
export function phongHop(g: Game, h: HH, why: string): Hop[] {
  const c = conH(g, h.id), u = c && U(g, c.u); if (!c || !u) return []; const xa = XA.includes(why) ? ne(g, h, why) : undefined, xf = xa ? U(g, conH(g, xa.id)!.u)!.f : u.f, v0 = tierValue(u), cool = (x: Unit) => x.fin.cool?.t ?? 0, tran = why === 'thatnghiep' ? c.rent * .95 : Math.max(h.max, c.rent) * 1.12;
  return roomsFor(g, h.mem.length + (why === 'be' ? 1 : 0)).filter((x) => x.id !== u.id && market(g, x) <= tran && (HON.includes(why) ? tierValue(x) > v0 + 1e5 || (x.k === 'canho' && u.k === 'tro') : TO.includes(why) ? x.k === 'canho' : XA.includes(why) ? x.f !== xf : why === 'thap' ? x.f < u.f : why === 'lanh' ? cool(x) >= 3 : why === 'thu' ? x.k === 'canho' || x.f < u.f : true))
    .map((x) => { const m = market(g, x), s = HON.includes(why) ? tierValue(x) / 1e6 : why === 'thatnghiep' ? -m / 1e6 : XA.includes(why) ? Math.abs(x.f - xf) * 2 - Math.abs(m - c.rent) / 1e6 : why === 'thap' ? -x.f * 2 - Math.abs(m - c.rent) / 1e6 : -Math.abs(m - h.ok) / 1e6, vi = [TPL[x.k].n, x.f ? `tầng ${x.f + 1}` : 'tầng trệt', ...(cool(x) >= 3 ? ['có máy lạnh'] : []), ...(xa && x.f !== xf ? [`cách ${xa.name} ${Math.abs(x.f - xf)} tầng`] : [])]; return { u: x, gia: Math.max(3e5, r5(Math.min(m, tran))), vi, s }; }).sort((a, b) => b.s - a.s).slice(0, 3);
}
/** Món nên hứa làm ở phòng đang ở, để khách khỏi cần dời */
export function monHua(g: Game, h: HH, why: string): { s: string; t: number; n: string; cost: number } | null {
  const c = conH(g, h.id), u = c && U(g, c.u); if (!u) return null; const L = why === 'lanh' ? ['cool'] : why === 'viec' ? ['desk', 'bed', 'ward'] : why === 'luong' ? ['bed', 'desk', 'ward', 'decor'] : why === 'yeu' ? ['decor', 'bed'] : why === 'thu' ? ['decor'] : []; const o = L.map((s) => ({ s, t: s === 'cool' ? Math.max(3, (u.fin.cool?.t ?? 0) + 1) : (u.fin[s]?.t ?? 0) + 1 })).filter((x) => !slotBlock(g, u, x.s, x.t)).sort((a, b) => a.t - b.t)[0]; return o ? { ...o, n: `${SLOT[o.s].n.toLowerCase()} cấp ${o.t}`, cost: slotCost(u, o.s, o.t) } : null;
}
/** Phí dọn và sơn dặm phòng cũ, chủ trọ trả */
export const DON = 2e5;
/** Tính trước tiền nong khi đổi phòng, để giao diện và lúc làm thật dùng chung một công thức */
export function tinhTien(g: Game, h: HH, u: Unit, gia: number) { const c = conH(g, h.id)!, d = today(g), a = ymd(d), n = dim(a.y, a.m), bu = Math.round((gia - rentNow(g, c)) * (n - a.d + 1) / n), k = c.rent ? Math.round(c.dep / c.rent) : 0; let coc = k * gia - c.dep; if (coc > 0 && h.buf - Math.max(0, bu) < coc) coc = 0; void u; return { bu, coc, ngay: n - a.d + 1 }; }
/** Dọn thật: hợp đồng, tiền tháng này, cọc, phí dọn, đồ đạc và quan hệ đều theo người sang phòng mới */
export function doiThat(g: Game, h: HH, u: Unit, gia: number, why: string): string | null {
  const c = conH(g, h.id); if (!c || c.leave && c.leave.early) return null; const d = today(g), cu = c.u, T = tinhTien(g, h, u, gia); if (!relocate(g, h, u)) return null; c.rent = gia; c.nextRent = undefined; c.cut = undefined; c.leave = null;
  const v = g.inv.find((x) => x.con === c.id && x.kind === 'thue' && x.ym === ym(d) && x.st === 'open'); if (v) { v.amt = Math.max(v.paid, v.amt + T.bu); v.at = u.id; if (v.paid >= v.amt) v.st = 'paid'; }
  else if (T.bu > 0) { const q = issue(g, { con: c.id, who: h.id, at: u.id, ym: ym(d), kind: 'khac', label: `Bù tiền phòng ${u.id} tới cuối tháng`, amt: T.bu, due: d + 5, meter: 'doi' + d }); if (q && h.buf >= T.bu) { h.buf -= T.bu; receive(g, q, T.bu, 'đổi phòng'); } } else if (T.bu < 0) { post(g, 'hoantien', T.bu, `Trả tiền phòng dư · ${h.name}`, { at: u.id }); h.buf -= T.bu; }
  if (T.coc > 0) { post(g, 'coc', 0, `Thêm cọc ${h.name} · phòng ${u.id}`, { e: T.coc, at: u.id }); h.buf -= T.coc; c.dep += T.coc; } else if (T.coc < 0) { post(g, 'tracoc', 0, `Trả bớt cọc ${h.name}`, { e: T.coc, at: u.id }); h.buf -= T.coc; c.dep += T.coc; }
  post(g, 'baotri', -DON, `Dọn, sơn dặm phòng ${cu}`, { at: cu }); h.mods.push({ a: 11, until: d + 240, why: 'được đổi phòng hợp ý' }); h.low = 0; g.cho = (g.cho ?? []).filter((x) => x.h !== h.id); let them = '';
  if (why === 'be') { const p0 = g.people[h.mem[0]], id = nid(g, 'p'), nu = rnd(g.seed, id) < .5, p: Person = { id, n: pick(nu ? ['Bông', 'Na', 'Thỏ', 'Mít', 'Sóc'] : ['Tí', 'Bin', 'Cà Rốt', 'Gấu', 'Cốm'], g.seed, id, 't'), look: rint(112, g.seed, id, 'l'), job: 'học trò nhỏ', shift: 's', trait: p0.trait, habit: 'đi chân không ngoài hành lang', goal: 'tìm phòng lâu dài', off: 0, age: 'kid' }; g.people[id] = p; h.mem.push(id); h.tags = [...h.tags.filter((t) => t !== 'solo'), 'multi', 'kid'].filter((t, i, a) => a.indexOf(t) === i); h.memo.push({ d, t: `Đón bé ${p.n} về ở chung` }); them = ` Bé ${p.n} dọn vô cùng ba mẹ.`; }
  if (why === 'thu') { h.pet = 'mèo mướp'; h.petName = pick(['Mướp', 'Đậu', 'Bún', 'Mít'], g.seed, h.id, 'pet'); if (!h.tags.includes('pet')) h.tags.push('pet'); them = ` Có thêm con mèo tên ${h.petName}.`; }
  g.flags.doiN = (g.flags.doiN ?? 0) + 1; bust(); const ct = [T.bu ? (T.bu > 0 ? `khách bù ${fmt(T.bu)} cho ${T.ngay} ngày còn lại` : `trả lại khách ${fmt(-T.bu)} tiền phòng dư`) : 'tiền phòng tháng này không đổi', T.coc ? (T.coc > 0 ? `thu thêm cọc ${fmt(T.coc)}` : `trả bớt cọc ${fmt(-T.coc)}`) : 'cọc giữ nguyên', `dọn phòng cũ ${fmt(DON)}`].join(', ');
  return `${h.name} dọn từ phòng ${cu} sang phòng ${u.id}, giá ${fmt(gia)} một tháng. Đã tính xong: ${ct}.${them} Phòng ${cu} trống lại.`;
}
/** Khách trả lời khi được báo giá. Tối đa ba lượt cho cả cuộc nói chuyện. */
export function baoGia(g: Game, m: Msg, uid: string, gia: number): { ok: boolean; say: string; back?: number; het?: boolean } {
  const h = g.hhs[m.ref], u = U(g, uid), why = m.data.why as string; if (!h || !u || !phongHop(g, h, why).some((x) => x.u.id === uid)) return { ok: false, say: 'Phòng đó có người khác lấy rồi.' }; const W = chiu(g, h, u, why), me = xung(g.people[h.mem[0]]), n = (m.data.lan = (m.data.lan ?? 0) + 1);
  if (gia <= W) return { ok: true, say: noi(g, pick(['Dạ được, để em dọn liền.', 'Giá đó em chịu. Em đi gom đồ đây.', 'Vậy là tốt rồi, em cảm ơn.'], g.seed, m.id, n), me) };
  const back = Math.max(3e5, r5(W - Math.max(0, 2 - n) * W * .03)); if (n >= 3) return { ok: false, het: true, say: noi(g, `Thôi em không theo nổi giá đó. Em ở lại phòng cũ vậy.`, me) }; m.data.back = { u: uid, gia: back };
  return { ok: false, back, say: noi(g, pick([`${short(gia)} thì em hơi đuối. ${short(back)} được không ạ?`, `Em tính kỹ rồi, em lo được ${short(back)} thôi.`, `Bớt chút đi ạ. ${short(back)} là em dọn liền.`], g.seed, m.id, n, 'b'), me) };
}
interface Lua { t: string; hint?: string; cost?: number; ok?: boolean; why?: string; run: () => string }
/** Nội dung bảng hỏi. Các nút phòng ở đây dùng khi bấm nhanh, còn báo giá và trả giá nằm ở giao diện riêng. */
export function hoiDoi(g: Game, m: Msg): { say: string; note: string; ch: Lua[] } | null {
  const h = g.hhs[m.ref], c = h && conH(g, h.id), u = c && U(g, c.u); if (!h || !c || !u || h.st !== 'in') return null; const d = today(g), why = m.data.why as string, L = phongHop(g, h, why), q = monHua(g, h, why), me = xung(g.people[h.mem[0]]);
  const say = noi(g, m.data.bao ? pick(['Nghe nói có phòng trống rồi. Em còn muốn đổi nè.', 'Phòng em nhờ hôm bữa có chưa ạ? Em vẫn đang chờ.'], g.seed, m.id) : pick(LYDO[why][1], g.seed, m.id), me);
  return { say, note: `${LYDO[why][0]}. Đang ở phòng ${u.id}, giá ${fmt(rentNow(g, c))}. Cần ${LYDO[why][2]}, trả được khoảng ${short(why === 'thatnghiep' ? c.rent * .92 : Math.max(h.max, c.rent))}.${L.length ? '' : ' Hiện chưa có phòng trống nào hợp.'}`, ch: [
    ...L.map((x) => { const p = Math.min(x.gia, chiu(g, h, x.u, why)); return { t: `Đổi sang phòng ${x.u.id}, giá ${fmt(p)}`, ok: g.cash >= DON, why: 'Chưa đủ tiền dọn phòng', run: () => doiThat(g, h, x.u, p, why) ?? 'Phòng đó vừa có người lấy.' }; }),
    ...(q ? [{ t: `Làm ngay ${q.n} ở phòng ${u.id}`, cost: q.cost, ok: g.cash >= q.cost, why: 'Chưa đủ tiền', run: () => { buySlot(g, u, q.s, q.t); h.mods.push({ a: 9, until: d + 180, why: 'được sửa phòng' }); return `${h.name} ở lại phòng ${u.id}. Đội thợ nhận việc ${q.n}.`; } }, { t: `Hứa làm ${q.n} trong 45 ngày`, run: () => { g.vows.push({ id: nid(g, 'w'), h: h.id, what: `slot:${u.id}:${q.s}:${q.t}`, by: d + 45, st: 'open' }); h.mods.push({ a: 4, until: d + 45, why: 'đang chờ lời hứa' }); return `${h.name} đồng ý ở lại chờ. Nhớ làm ${q.n} cho phòng ${u.id}, xem lại trong hồ sơ khách.`; } }] : []),
    ...(m.data.bao ? [] : [{ t: 'Ghi nhận, có phòng sẽ báo', run: () => { g.cho = [...(g.cho ?? []).filter((x) => x.h !== h.id), { h: h.id, why, d }]; h.mods.push({ a: 2, until: d + 60, why: 'được ghi nhận' }); return `Đã ghi tên ${h.name}. Khi có ${LYDO[why][2]} trống, game sẽ nhắc bạn.`; } }]),
    { t: 'Từ chối', run: () => { g.cho = (g.cho ?? []).filter((x) => x.h !== h.id); const gap = ['cuoi', 'be', 'chiatay', 'thatnghiep', 'hangxom'].includes(why); h.mods.push({ a: gap ? -8 : -4, until: d + 90, why: 'không được đổi phòng' }); if (gap && !c.leave && rnd(g.seed, m.id, 'di') < .3) { c.leave = { day: Math.max(d + 20, Math.min(c.end ?? d + 30, d + 30)), early: false, why: 'cần chỗ ở khác', refund: true }; return `${h.name} suy nghĩ mấy hôm rồi báo sẽ trả phòng sau một tháng để tìm chỗ hợp hơn.`; } return `${h.name} gật, tiếp tục ở phòng ${u.id}.`; } }] };
}
/** Mỗi ngày xét một lần: ưu tiên người đang chờ phòng, sau đó mới tới đề nghị mới. Cả nhà cùng lúc chỉ có một đề nghị. */
export function doiNgay(g: Game, gui: (x: Partial<Msg> & { kind: string; title: string }) => Msg) {
  const d = today(g); if (g.msgs.some((m) => !m.done && m.kind === 'doi')) return; g.cho = (g.cho ?? []).filter((x) => g.hhs[x.h]?.st === 'in' && d - x.d < 200 && !conH(g, x.h)?.leave);
  for (const w of g.cho) if (d - w.d > 1 && phongHop(g, g.hhs[w.h], w.why).length) { g.cho = g.cho.filter((x) => x !== w); gui({ kind: 'doi', title: `Có phòng hợp cho ${g.hhs[w.h].name}`, ref: w.h, data: { why: w.why, bao: 1 } }); return; }
  if (homes(g).length < 5 || d - g.flags.start < 60 || d - (g.flags.doiD ?? 0) < 16 || rnd(g.seed, 'doi', d) > .16) return; const L: [HH, string, number][] = []; for (const h of living(g)) { const c = conH(g, h.id)!; if (c.leave || d - h.since < 40 || d - (g.flags['doi' + h.id] ?? -999) < 240 || g.cho.some((x) => x.h === h.id) || g.msgs.some((m) => !m.done && m.ref === h.id)) continue; for (const [k, w] of lyDo(g, h)) L.push([h, k, w]); }
  let r = rnd(g.seed, 'doi', d, 'ai') * L.reduce((s, x) => s + x[2], 0); for (const [h, why, w] of L) if ((r -= w) <= 0) { g.flags.doiD = d; g.flags['doi' + h.id] = d; gui({ kind: 'doi', title: `${h.name} xin đổi phòng`, ref: h.id, data: { why } }); return; }
}
/** Mất việc rồi tìm việc lại, để hoàn cảnh khách thay đổi thật */
export function viecLam(g: Game, h: HH, k: string) { const d = today(g), p = g.people[h.mem[0]]; if (h.mat) { if (d - h.mat.d > 50 && rnd(g.seed, h.id, k, 'lai') < .5) { h.inc = Math.round(h.mat.inc * 1.05); h.ok = Math.round(h.mat.ok * 1.03); h.max = Math.round(h.mat.max * 1.03); delete h.mat; h.memo.push({ d, t: 'Tìm được việc mới' }); } return; } if (p.age === 'old' || p.age === 'kid' || h.cast || rnd(g.seed, h.id, k, 'mat') > .005 * (100 / g.mk.job)) return; h.mat = { d, inc: h.inc, ok: h.ok, max: h.max }; h.inc = Math.round(h.inc * .6); h.ok = Math.round(h.ok * .85); h.max = Math.round(h.max * .9); h.memo.push({ d, t: 'Mất việc, đang tìm chỗ mới' }); }
