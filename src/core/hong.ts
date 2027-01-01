/** Đồ hỏng: báo, tự hẹn thợ, tự sửa, để lâu thì khách bực dần. Không có thanh độ bền. */
import type { Game, HH, Hong, Msg, RoomCon, Unit } from './types';
import { HONG, HONGM, slotHong, XSHONG, type HongDef } from '../content/hong';
import { CHAINS, SLOT, SYSM } from '../content/house';
import { clamp, pick, rnd, weighted } from './rng';
import { addMonths, fmtDay, season, ym } from './cal';
import { rainHours, rainOn } from './weather';
import { coNv } from './nv';
import { NGAP, ngapPc, RUT } from './ngap';
import { fmt, nid, post, today } from './money';
import { bust, conH, conOf, hasSys, homes, living, rank, U } from './home';
import { bienLv, bienNow, bienPerk } from './bien';
import { buildSys, buySlot, slotBlock, slotCost, sysBlock, sysCost } from './estate';
import { botSua } from './tiem';
import { msg } from './life';
import { noi, xung } from './xung';

export const CHUNG = 'chung', MAXTHANG = 3;
export const hongO = (g: Game, u: string) => (g.hong ?? []).filter((x) => x.u === u);
export const tuoiHong = (g: Game, x: Hong) => today(g) - x.d;
const dau = (g: Game, h: HH) => g.people[h.mem[0]], cap = (u: Unit, k: string) => u.fin[k]?.t ?? 0;
/** Khu chung hỏng thì chỉ ai thật sự dùng mới phiền */
export function dungChung(g: Game, h: HH, ai: string): boolean { const c = conH(g, h.id), u = c && U(g, c.u); if (!u) return false; const p = dau(g, h); return ai === 'het' ? true : ai === 'mang' ? ['f', 's'].includes(p.shift) || h.taste === 'nguoilam' || h.hobby === 'game' : ai === 'antoan' ? h.taste === 'giutre' || h.bikes > 0 : ai === 'tren' ? u.f >= 1 : ai === 'cao' ? u.f >= 2 : ai === 'xe' ? h.bikes > 0 : ai === 'giat' ? h.taste === 'giatdo' || h.mem.length > 1 : u.f === 0; }
const coMon = (g: Game, dk: string) => dk === '*' ? true : dk === 'ngap' ? false /* chỉ xảy ra khi mưa lớn, xem ngapGio */ : dk === 'giat' ? g.b.units.some((u) => u.st === 'fac' && u.k.startsWith('giat')) : dk.startsWith('fl') ? g.b.floors >= +dk.slice(2) : dk === 'bien1' ? !!bienNow(g) && bienLv(g) < 3 : dk === 'bien4' ? !!bienNow(g) && bienLv(g) >= 4 : dk === 'camera' ? hasSys(g, 'camera') : hasSys(g, dk);
const hop = (g: Game, u: Unit, x: HongDef) => x.o === 'p' && (x.min === 0 || (cap(u, x.slot) >= x.min && cap(u, x.slot) <= x.max)) && (x.dk !== 'duoi' || u.f < g.b.floors - 1);
const he = (g: Game, x: HongDef) => { const s = season(today(g)), m = rainOn(g, today(g)) > 0; return (x.dk === 'mua' ? (m ? 2.4 : .4) : x.dk === 'nang' ? (s === 'nang' ? 1.8 : 1) : 1) * (x.o === 'c' ? .5 : 1); };
/** Khả năng hỏng của cả phòng trong một tháng */
export function xsPhong(g: Game, u: Unit): number { const c = conOf(g, u.id), h = c && g.hhs[c.h], d = today(g); let s = 0; for (const [k, f] of Object.entries(u.fin)) if (f.t && SLOT[k] && !(f.d !== undefined && d - f.d < 60)) s += XSHONG[f.t]; if (!h) return s * .2; const T = dau(g, h).trait; return s * (['kytinh', 'lochuadao', 'dunghen'].includes(T) ? .75 : ['hayquen', 'nonglong'].includes(T) ? 1.25 : 1) * (1 + (h.mem.length - 1) * .1); }
/** Ghi một món hỏng. Không nói rõ món nào thì chọn món hợp với phòng. slot: chỉ chọn trong hạng mục đó. */
export function baoHong(g: Game, uid: string, slot?: string, im = false, k?: string): Hong | null {
  const d = today(g), u = U(g, uid), co = new Set(hongO(g, uid).map((x) => x.k)); const L = HONG.filter((x) => (k ? x.id === k : uid === CHUNG ? x.o === 'c' && coMon(g, x.dk) : !!u && hop(g, u, x) && (!slot || x.slot === slot) && !(u.fin[x.slot]?.d !== undefined && d - u.fin[x.slot].d! < 60 && !slot)) && !co.has(x.id)); const x = weighted(L, (q) => he(g, q), g.seed, 'hg', uid, d, slot ?? ''); if (!x) return null;
  const o: Hong = { id: nid(g, 'z'), k: x.id, u: uid, d }; (g.hong ??= []).push(o); bust(); if (!im && !coNv(g, 'tho')) moHong(g, o.id); return o;
}
/** Mở phiếu sửa cho món này. Đang có phiếu thì dùng lại. */
export function moHong(g: Game, id: string): Msg | null { const x = g.hong?.find((q) => q.id === id); if (!x) return null; const cu = g.msgs.find((m) => !m.done && m.kind === 'hong' && m.data.id === id); if (cu) return cu; const D = HONGM[x.k], c = conOf(g, x.u); return msg(g, { kind: 'hong', title: x.u === CHUNG ? D.n : `Phòng ${x.u}: ${D.n.toLowerCase()}`, ref: c?.h ?? '', data: { id }, until: today(g) + 9 }); }
/** Đã đặt lịch rồi mà muốn làm liền thì chỉ trả thêm phần chênh */
export const giaHong = (g: Game, x: Hong) => { const D = HONGM[x.k]; return Math.round((D.gia * (x.hen !== undefined ? .35 : 1) * (1 + (x.them ?? 0)) * (hasSys(g, 'dungcu') ? .75 : 1) * botSua(g) * (['toilet', 'cong', 'c_congn'].includes(x.k) && bienPerk(g, 'hamcau') ? .8 : 1) * (['gian', 'chuot'].includes(x.k) && bienPerk(g, 'dietgian') ? .8 : 1) * (D.slot === 'cool' && bienPerk(g, 'nhanhtay') ? .85 : 1)) / 1e4) * 1e4; };
/** Điểm trừ đang có của một món với một nhà. Trên 5 ngày thì thêm 3, có hẹn thợ rồi thì nhẹ còn một nửa. */
export function truHong(g: Game, h: HH, x: Hong): number { const D = HONGM[x.k]; if (!D || (x.u === CHUNG ? !dungChung(g, h, D.slot) : conH(g, h.id)?.u !== x.u)) return 0; return (D.sat + (tuoiHong(g, x) > 5 ? 3 : 0)) * (x.hen !== undefined ? .5 : 1); }
export const hongSat = (g: Game, h: HH) => 0 - Math.min(14, (g.hong ?? []).reduce((s, x) => s + truHong(g, h, x), 0));
/** Để quá nửa tháng thì khách tính chuyện không gia hạn */
export const deLau = (g: Game, c: RoomCon) => hongO(g, c.u).some((x) => tuoiHong(g, x) > 15);
function xong(g: Game, x: Hong, cong: number) { g.hong = (g.hong ?? []).filter((q) => q !== x); for (const m of g.msgs) if (!m.done && m.kind === 'hong' && m.data.id === x.id) { m.done = true; m.res ??= 'Đã sửa xong.'; } const f = U(g, x.u)?.fin[slotHong(x.k)]; if (f) { delete f.b; f.w = Math.min(f.w, 25); } const c = conOf(g, x.u), h = c && g.hhs[c.h], n = tuoiHong(g, x), d = today(g); if (h) { const D = HONGM[x.k].n.toLowerCase(); if (cong) { h.mods = h.mods.filter((m) => m.why !== 'đồ hỏng được sửa liền'); h.mods.push({ a: cong, until: d + 45, why: 'đồ hỏng được sửa liền' }); } h.memo.push({ d, t: n > 5 ? `Chờ sửa lâu: ${D}` : `Được sửa nhanh: ${D}` }); } bust(); }
export function suaNgay(g: Game, x: Hong): boolean { const c = giaHong(g, x); if (g.cash < c) return false; post(g, 'sua', -c, `${HONGM[x.k].n}${x.u === CHUNG ? '' : ' · ' + x.u}`, { at: x.u === CHUNG ? 'nha' : x.u }); xong(g, x, tuoiHong(g, x) <= 3 ? 2 : 0); return true; }
export const giaHet = (g: Game, u: string) => hongO(g, u).reduce((s, x) => s + giaHong(g, x), 0);
export function suaHet(g: Game, u: string): boolean { const L = hongO(g, u); if (!L.length || g.cash < giaHet(g, u)) return false; for (const x of L) suaNgay(g, x); return true; }
/** Nâng hoặc thay món nào thì món đó hết hỏng */
export function thayMon(g: Game, u: string, s: string) { for (const x of hongO(g, u)) if (slotHong(x.k) === s) { const m = g.msgs.find((q) => !q.done && q.kind === 'hong' && q.data.id === x.id); if (m) { m.done = true; m.res = 'Đã thay món mới.'; } g.hong = g.hong!.filter((q) => q !== x); } }
/** Mỗi giờ: mưa lớn được một tiếng thì rút thăm ngập sảnh, mỗi trận một lần. Lắp thêm cống hoặc để đủ ngày thì nước rút. */
export function ngapGio(g: Game, h: number) {
  const d = today(g), x = g.hong?.find((q) => q.k === 'c_ngap'); if (x) { if (d - x.d >= RUT && h >= 7) xong(g, x, 0); return; }
  const r = rainHours(g, d); if (!r || rainOn(g, d) < 2 || h !== r[0] + 1 || d - g.flags.start < 12 || d - (g.flags.ngapD ?? -999) < 15) return;
  if (rnd(g.seed, 'ngap', d) * 100 < ngapPc(g) && baoHong(g, CHUNG, undefined, false, 'c_ngap')) g.flags.ngapD = d;
}
/** Thợ thuê tháng sửa hết đồ đang hỏng, không tốn thêm tiền */
export const nvSua = (g: Game) => { const L = [...(g.hong ?? [])]; for (const x of L) xong(g, x, tuoiHong(g, x) <= 3 ? 2 : 0); return L.length; };
/** Vừa lắp thêm cống thì nước rút liền */
export const hetNgap = (g: Game) => { const x = g.hong?.find((q) => q.k === 'c_ngap'); if (x) xong(g, x, 2); };
export function hongNgay(g: Game) {
  const d = today(g); g.hong = (g.hong ?? []).filter((x) => HONGM[x.k] && (x.u === CHUNG || U(g, x.u))); if (!g.hong.length) delete g.hong; for (const x of [...(g.hong ?? [])]) { if (x.hen !== undefined && x.hen <= d) { xong(g, x, 0); continue; }
    const c = conOf(g, x.u), h = c && g.hhs[c.h], n = tuoiHong(g, x); if (h && n === 11 && x.hen === undefined && !x.bac) { x.bac = 1; msg(g, { kind: 'xingiam', title: `${h.name} xin bớt tiền phòng`, ref: h.id, data: { id: x.id }, until: d + 5 }); } }
  const K = +ym(d).replace('-', ''); if (g.flags.hongM !== K) { g.flags.hongM = K; g.flags.hongN = 0; } if (d - g.flags.start < 12 || (g.flags.hongN ?? 0) >= MAXTHANG) return;
  const H = homes(g).map((u) => [u, xsPhong(g, u)] as const), s = H.reduce((q, x) => q + x[1], 0), pc = .1 + g.b.floors * .03, lam = Math.min(1.7, s + pc) * (coNv(g, 'tho') ? .5 : 1); if (rnd(g.seed, 'hgn', d) >= lam / 30) return;
  const chung = rnd(g.seed, 'hgc', d) < pc / (s + pc), u = weighted(H, (x) => x[1] * (hongO(g, x[0].id).length ? .15 : 1) * (d - (g.flags['hu' + x[0].id] ?? -999) < 45 ? .2 : 1), g.seed, 'hgu', d)?.[0]; if (chung ? baoHong(g, CHUNG) : u && baoHong(g, u.id)) { g.flags.hongN = (g.flags.hongN ?? 0) + 1; if (!chung && u) g.flags['hu' + u.id] = d; }
}
interface Lua { t: string; hint?: string; cost?: number; ok?: boolean; why?: string; run: () => string }
/** Hàng xóm có nghề chịu phụ một tay, trừ chính người đang hỏng đồ nếu là khu chung thì ai cũng được */
export function thoNha(g: Game, x: Hong): HH | undefined { const t = HONGM[x.k].tho; if (!t) return; const L = living(g).filter((h) => h.sat >= 55 && (t === 'khoá' ? h.cast === 'baykhoa' : t === 'IT' ? /IT|lập trình|kỹ sư phần mềm|máy tính/i.test(dau(g, h).job) : dau(g, h).job.includes(t))); return L.length ? pick(L, g.seed, x.id, 'tn') : undefined; }
export function hoiHong(g: Game, m: Msg): { h?: HH; say: string; note: string; ch: Lua[] } | null {
  const x = g.hong?.find((q) => q.id === m.data.id); if (!x) return null; const D = HONGM[x.k], c = conOf(g, x.u), u = U(g, x.u), d = today(g), gia = giaHong(g, x); if (x.k === 'c_ngap') return hoiNgap(g, x, gia); const re = Math.round((gia * .75) / 1e4) * 1e4; const h = c ? g.hhs[c.h] : living(g).find((q) => x.u === CHUNG && dungChung(g, q, D.slot)); const tru = h ? truHong(g, h, x) : 0, n = tuoiHong(g, x), tn = thoNha(g, x), s = slotHong(x.k), t = u && s ? cap(u, s) + 1 : 0, len = u && s && t <= 5 && !slotBlock(g, u, s, t) ? slotCost(u, s, t) : 0, no = 'Chưa đủ tiền';
  return { h, say: h ? noi(g, D.say, xung(dau(g, h))) : '', note: `${x.u === CHUNG ? 'Khu chung' : 'Phòng ' + x.u}${n ? `, hỏng đã ${n} ngày` : ''}${x.hen !== undefined ? `, thợ hẹn ngày ${fmtDay(x.hen)}` : ''}. ${tru ? `Đang trừ tới ${Math.round(tru)} điểm hài lòng${x.u === CHUNG ? ' của người hay dùng' : ''}.` : 'Chưa ai bị phiền.'}`, ch: [
    { t: 'Gọi thợ ngay', cost: gia, ok: g.cash >= gia, why: no, run: () => { suaNgay(g, x); return `Thợ tới trong ngày, sửa xong còn quét luôn chỗ mình đứng.${h ? ` ${h.name} cảm ơn rối rít.` : ''}`; } },
    ...(x.hen === undefined ? [{ t: 'Đặt lịch, hai ngày nữa sửa', cost: re, ok: g.cash >= re, why: no, run: () => { post(g, 'sua', -re, `Hẹn thợ: ${D.n.toLowerCase()}`, { at: x.u === CHUNG ? 'nha' : x.u }); x.hen = d + 2; return `Đã đặt lịch rẻ hơn. Ngày ${fmtDay(x.hen)} thợ tới.`; } }] : []),
    ...(tn && x.hen === undefined ? [{ t: `Nhờ ${tn.name} sửa giúp`, cost: Math.round((gia * (D.tho === 'khoá' ? .5 : .3)) / 1e4) * 1e4, ok: g.cash >= gia * .5, why: no, run: () => { const k = Math.round((gia * (D.tho === 'khoá' ? .5 : .3)) / 1e4) * 1e4; post(g, 'sua', -k, `${tn.name} sửa giúp: ${D.n.toLowerCase()}`, { at: x.u === CHUNG ? 'nha' : x.u }); tn.buf += k; tn.mods.push({ a: 3, until: d + 60, why: 'được nhờ đúng nghề' }); xong(g, x, 2); return `${tn.name} mở túi đồ nghề, mười phút là xong. Chỉ lấy tiền đồ thay.`; } }] : []),
    ...(x.hen === undefined ? [{ t: 'Tự sửa', cost: 5e4, ok: g.cash >= 5e4, why: no, run: () => { post(g, 'sua', -50_000, `Tự sửa: ${D.n.toLowerCase()}`, { at: x.u === CHUNG ? 'nha' : x.u }); if (rnd(g.seed, x.id, 'tu', x.them ?? 0) < .55) { xong(g, x, 1); return 'Loay hoay một hồi mà được thiệt. Dư ra hai con ốc, chắc không sao.'; } x.them = Math.min(.6, (x.them ?? 0) + .2); g.flags.tuhut = d; return `Sửa xong thì hỏng thêm một chỗ. Giờ gọi thợ phải trả khoảng ${fmt(giaHong(g, x))}.`; } }] : []),
    ...(len && u && x.hen === undefined ? [{ t: `Thay luôn ${SLOT[s].n.toLowerCase()} cấp ${t}`, cost: len, ok: g.cash >= len, why: no, run: () => { buySlot(g, u, s, t); thayMon(g, u.id, s); return `${SLOT[s].n} mới, hết hỏng.${h ? ` ${h.name} đi khoe cả tầng.` : ''}`; } }] : []),
    { t: x.hen !== undefined ? 'Chờ thợ tới' : 'Để sau', run: () => (x.hen !== undefined ? 'Thợ sẽ tới đúng hẹn.' : `Để đó đã. Bấm hình cờ lê ngoài toà nhà để mở lại.`) }] };
}
function hoiNgap(g: Game, x: Hong, gia: number): { h?: HH; say: string; note: string; ch: Lua[] } {
  const h = living(g)[0], c = CHAINS.find((q) => q.ids[0] === 'thoatnuoc')!, lv = rank(g, c.ids), id = c.ids[lv], gc = id ? sysCost(g, id) : 0, con = Math.max(1, RUT - tuoiHong(g, x)), no = 'Chưa đủ tiền';
  return { h, say: h ? noi(g, HONGM[x.k].say, xung(dau(g, h))) : '', note: `Máy ở sảnh ngừng bán, cả nhà trừ tới ${Math.round(HONGM[x.k].sat)} điểm hài lòng. Nước tự rút sau ${con} ngày.`, ch: [
    { t: 'Thuê máy bơm', cost: gia, ok: g.cash >= gia, why: no, run: () => { suaNgay(g, x); return 'Bơm chạy một tiếng là sảnh khô, máy bán lại bình thường.'; } },
    ...(id ? [{ t: `Lắp ${SYSM[id].n.toLowerCase()}, mưa lớn còn ${NGAP[lv + 1]}% ngập`, cost: gc, ok: g.cash >= gc && !sysBlock(g, id), why: g.cash < gc ? no : sysBlock(g, id), run: () => { if (buildSys(g, id)) { return 'Nước rút theo đường cống mới, cả nhà ra coi mà vỗ tay.'; } return 'Chưa lắp được lúc này.'; } }] : []),
    { t: 'Chờ nước tự rút', run: () => 'Ai cũng xắn ống quần đi qua sảnh. Bấm hình cờ lê để mở lại.' }] };
}
export function hoiGiam(g: Game, m: Msg): { say: string; note: string; ch: Lua[] } | null {
  const h = g.hhs[m.ref], c = h && conH(g, h.id), x = g.hong?.find((q) => q.id === m.data.id); if (!h || !c || !x) return null; const D = HONGM[x.k], d = today(g), gia = giaHong(g, x); return { say: noi(g, `${D.n} mà em chờ mười ngày hơn rồi. Hay cho em bớt chút tiền phòng nha?`, xung(dau(g, h))), note: `Đang thuê ${fmt(c.rent)}. Tiền thợ ${fmt(gia)}.`, ch: [
    { t: 'Gọi thợ liền', cost: gia, ok: g.cash >= gia, why: 'Chưa đủ tiền', run: () => { suaNgay(g, x); return `Sửa xong trong ngày. ${h.name} nói vậy là được rồi, khỏi bớt.`; } },
    { t: 'Bớt 10% một tháng, sẽ sửa sau', run: () => { c.cut = { pct: 10, until: addMonths(d, 1) }; h.mods.push({ a: 4, until: d + 40, why: 'được bớt tiền vì đồ hỏng' }); return `${h.name} đồng ý chờ thêm.`; } },
    { t: 'Ráng chờ thêm', run: () => { h.mods.push({ a: -4, until: d + 60, why: 'chờ sửa đồ quá lâu' }); h.memo.push({ d, t: 'Xin sửa đồ mà phải chờ' }); return `${h.name} dạ một tiếng rất nhỏ.`; } }] };
}

