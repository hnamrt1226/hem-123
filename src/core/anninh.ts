/** An ninh năm cấp, mất trộm và khách bỏ trốn. Xác suất tính theo ngày trong game, một nhà lâu lâu mới gặp một lần. */
import type { Game, HH, Msg, RoomCon } from './types';
import { CHAINS } from '../content/house';
import { GIAM, TROM, TROMGOC, tromPc, type Trom } from '../content/trom';
import { ym, ymd } from './cal';
export { GIAM };
import { TRAIT } from '../content/people';
import { clamp, pick, rnd, weighted } from './rng';
import { rainOn } from './weather';
import { fmt, owed, post, short, today } from './money';
import { bust, conH, hasSys, homes, living, rank, residents, U } from './home';
import { info, moveOut, msg } from './life';
import { buildSys, sysBlock, sysCost } from './estate';
import { baoHong } from './hong';
import { noi, xung } from './xung';

export const ACHAIN = CHAINS.find((c) => c.ids[0] === 'cong1')!;
export const anNinh = (g: Game) => rank(g, ACHAIN.ids);
export const nguyCo = (g: Game) => 1 - GIAM[anNinh(g)] / 100;
/** Khi bị trộm thì mất loại nào: đồ nhỏ, đồ đáng tiền, hay xe máy */
export const LOAITROM = { nho: .6, gia: .28, xe: .12 };
/** Tháng đầu mới dọn về thì chưa bị để ý */
export const YENDAU = 30;
const dau = (g: Game, h: HH) => g.people[h.mem[0]], co = (h: HH, x: string) => h.own.includes(x);
/** Nhà nào thật sự có món đó thì mới mất được */
export const hopTrom = (g: Game, h: HH, k: string) => { const c = conH(g, h.id), p = dau(g, h), u = c && U(g, c.u); if (!u || !p) return false; switch (k) { case 'xedap': return !h.bikes && ['s', 'd'].includes(p.shift); case 'xemay': case 'non': return h.bikes > 0; case 'laptop': return co(h, 'pc') || ['f', 's'].includes(p.shift); case 'maychoi': return h.hobby === 'game'; case 'cay': return h.hobby === 'cay' || (u.fin.decor?.t ?? 0) >= 3; case 'dungcu': return /thợ|sửa|điện|máy/.test(p.job); case 'hang': return h.hobby === 'ban' || /bán|shop/.test(p.job); case 'quay': case 'gas': return g.stalls.some((s) => s.st === 'active' && s.spot.startsWith('san')); default: return true; } };
export function chonTrom(g: Game, nhom: Trom['nhom'], xui = 60): { k: Trom; h: HH } | null { const d = today(g), L = TROM.filter((t) => t.nhom === nhom && !(t.id === 'phoi' && rainOn(g, d))).flatMap((k) => living(g).filter((h) => !conH(g, h.id)?.leave && d - (g.flags['xui' + h.id] ?? -999) > xui && hopTrom(g, h, k.id)).map((h) => ({ k, h }))); return L.length ? pick(L, g.seed, 'trom', d, nhom) : null; }
/** Mỗi tháng rút thăm một lần, trộm tới vào một ngày trong tháng. An ninh tính theo bậc đang có đúng ngày đó, nên nâng giữa tháng vẫn kịp. */
export function tromNgay(g: Game) {
  const d = today(g), a = ymd(d), m = ym(d); if (d - g.flags.start < YENDAU || !living(g).length || a.d !== 2 + Math.floor(rnd(g.seed, 'trn', m) * 26)) return;
  const r = rnd(g.seed, 'tr', m) * 100; if (r >= TROMGOC) return;
  if (r >= TROMGOC * nguyCo(g)) { if (d - (g.flags.chan ?? -999) > 120) { g.flags.chan = d; const a = anNinh(g); info(g, 'Trộm tới mà về tay không', a >= 4 ? 'Bảo vệ thấy một người lạ đứng nhìn dãy xe, tới hỏi thì họ đi luôn. Không mất gì.' : a >= 2 ? 'Camera quay được một người lạ dòm vô cổng rồi bỏ đi khi thấy bảng báo ghi hình. Không mất gì.' : 'Đêm qua có người lay cổng. Cổng khoá nên họ đi. Không mất gì.'); } return; }
  const n = weighted(['nho', 'gia', 'xe'] as const, (k) => LOAITROM[k], g.seed, 'trl', m)!; for (const xui of [60, -1]) for (const k of [n, 'gia', 'nho'] as const) { const x = chonTrom(g, k, xui); if (x) { xayRa(g, x.k, x.h); return; } }
}
export function xayRa(g: Game, k: Trom, h: HH): Msg {
  const d = today(g); g.flags.trom = d; g.flags['xui' + h.id] = d; h.mods.push({ a: -k.sat, until: d + 70, why: `mất ${k.n}` }); h.memo.push({ d, t: `Bị mất ${k.n}` }); if (k.nhom === 'xe') { g.rep = clamp(g.rep - 2); if (k.id === 'xemay') { h.bikes = Math.max(0, h.bikes - 1); bust(); } }
  return msg(g, { kind: 'trom', title: `${h.name} mất ${k.n}`, ref: h.id, data: { k: k.id, that: 'trom', d }, until: d + 7, urgent: true });
}
interface Lua { t: string; cost?: number; ok?: boolean; why?: string; run: () => string }
/** Khách mất đồ thì đòi chủ trọ đền. Đền đủ, đền một nửa, tìm giúp, hoặc từ chối. Để quá hạn không trả lời thì coi như từ chối */
export function hoiTrom(g: Game, m: Msg): { say: string; note: string; ch: Lua[] } | null {
  const h = g.hhs[m.ref], c = h && conH(g, h.id), k = TROM.find((x) => x.id === m.data.k); if (!h || !c || !k) return null; const d = today(g), me = xung(dau(g, h)), ten = `mất ${k.n}`, bo = () => { h.mods = h.mods.filter((x) => x.why !== ten); }, vui = (a: number, why: string) => { h.mods.push({ a, until: d + 120, why }); }, xe = k.id === 'xemay', gia = k.gia;
  const next = ACHAIN.ids[anNinh(g)], phi = next ? sysCost(g, next) : 0, den = (tien: number, du: boolean) => { post(g, 'chuyen', -tien, `Đền ${h.name} ${ten}`, { at: c.u }); h.buf += tien; bo(); if (xe) { h.bikes++; bust(); } if (!du) h.mods.push({ a: -Math.round(k.sat * .35), until: d + 50, why: ten }); vui(du ? 6 : 3, 'được đền đồ bị mất'); h.memo.push({ d, t: du ? 'Được đền đủ đồ bị mất' : 'Được đền một nửa đồ bị mất' }); return du ? `${h.name} nhận tiền, nói nhà này ở được, có chuyện là chủ lo liền.` : `${h.name} cầm một nửa, gật đầu. Chưa vui hẳn nhưng hết giận.`; };
  const lo = () => { for (const x of living(g)) if (x.id !== h.id) { x.mods = x.mods.filter((q) => q.why !== 'lo mất đồ không ai đền'); x.mods.push({ a: -2, until: d + 60, why: 'lo mất đồ không ai đền' }); } };
  return { say: `${noi(g, k.say, me)} ${noi(g, `Nhà trọ giữ cửa không kỹ, đền em ${short(gia)} được không?`, me)}`, note: `An ninh đang ở bậc ${anNinh(g)}, mỗi tháng ${tromPc(anNinh(g))}% bị trộm.`, ch: [
    { t: 'Đền đủ', cost: gia, ok: g.cash >= gia, why: 'Chưa đủ tiền', run: () => den(gia, true) },
    { t: 'Đền một nửa', cost: gia / 2, ok: g.cash >= gia / 2, why: 'Chưa đủ tiền', run: () => den(gia / 2, false) },
    { t: hasSys(g, 'camera') ? 'Đưa hình camera cho công an' : 'Báo công an phường', run: () => { if (rnd(g.seed, m.id, 'ca') < (hasSys(g, 'camera') ? .45 : .15)) { bo(); if (xe) { h.bikes++; bust(); } vui(4, 'được giúp tìm lại đồ'); h.memo.push({ d, t: 'Được giúp tìm lại đồ' }); return `Hai tuần sau công an gọi lên nhận lại ${k.n}. ${h.name} mừng muốn khóc.`; } vui(-2, 'mất đồ chưa được đền'); return `Đã làm đơn, có biên nhận, chưa tìm ra. ${h.name} vẫn buồn vì chưa được đền.`; } },
    ...(next && !sysBlock(g, next) ? [{ t: 'Nâng an ninh một bậc', cost: phi, ok: g.cash >= phi, why: 'Chưa đủ tiền', run: () => { buildSys(g, next); for (const x of living(g)) x.mods.push({ a: 2, until: d + 90, why: 'chủ trọ lo an ninh' }); return `Đã gọi thợ. ${h.name} còn tiếc đồ, nhưng cả xóm yên tâm hơn.`; } }] : []),
    { t: 'Từ chối đền', run: () => { vui(-6, 'bị từ chối đền đồ mất'); h.memo.push({ d, t: 'Mất đồ mà chủ trọ không đền' }); g.rep = clamp(g.rep - 1); lo(); return `${h.name} quay vô phòng, đóng cửa mạnh tay. Mấy phòng khác nghe chuyện cũng bắt đầu lo.`; } },
  ] };
}

/* ---------- BÙNG TIỀN TRỌ ---------- */
export const NGHIBUNG = 180;
/** Xác suất một hộ bỏ trốn trong một tháng. Chỉ xét nợ, lời hứa và tình cảm với chủ trọ, không xét nghề, giới hay vẻ ngoài. */
export function xsBung(g: Game, h: HH, c: RoomCon): number {
  const d = today(g), no = g.inv.filter((v) => v.con === c.id && v.kind === 'thue' && v.st === 'open' && !v.ready && v.due < d), hua = no.some((v) => v.put), p = no.length > 1 || (no.length && hua) ? (hua ? .01 : .006) : no.length ? .003 : .0003, giup = h.memo.some((m) => /khất|hỗ trợ|giảm tiền/.test(m.t));
  return p * (h.sat > 65 ? .4 : h.sat < 35 ? 1.5 : 1) * (d - h.since > 365 ? .5 : 1) * (h.onTime > 6 ? .6 : 1) * (giup ? .5 : 1) * (c.dep >= c.rent ? .35 : 1);
}
export function bungNgay(g: Game) {
  const d = today(g); if (d - (g.flags.bung ?? -999) < NGHIBUNG || d - g.flags.start < 60) return; for (const c of g.con) { if (c.st !== 'active' || c.leave) continue; const h = g.hhs[c.h]; if (g.arcs.some((a) => Object.values(a.roles).includes(h.id))) continue; if (rnd(g.seed, 'bg', h.id, d) < xsBung(g, h, c) / 30) { bung(g, h, c); return; } }
}
export function bung(g: Game, h: HH, c: RoomCon) {
  const d = today(g), u = c.u, p = dau(g, h), coc = c.dep, truoc = new Set(g.inv.filter((v) => v.con === c.id && v.st === 'bad').map((v) => v.key)); g.flags.bung = d; const bua = rnd(g.seed, h.id, 'bua') < .4, do1 = pick(['một đôi dép', 'cái nồi cơm điện', 'chậu xương rồng', 'cuốn lịch còn khoanh đỏ mùng 1'], g.seed, h.id, 'do');
  moveOut(g, c, { early: true, why: 'đi trong đêm', refund: false, bung: true }); const L = g.inv.filter((v) => v.con === c.id && v.st === 'bad' && !truoc.has(v.key)), mat = L.reduce((s, v) => s + owed(v), 0), thue = L.some((v) => v.kind === 'thue'); if (bua) baoHong(g, u, undefined, true);
  msg(g, { kind: 'bung', title: `Phòng ${u} mất hút rồi`, ref: h.id, until: d + 8, data: { u, n: h.name, look: p.look, mat, coc, thue, bua, do1, keys: L.map((v) => v.key), flake: TRAIT[p.trait].flake } }); bust();
}
export function hoiBung(g: Game, m: Msg): { lines: { n: string; look: number; t: string }[]; ch: Lua[] } {
  const D = m.data, d = today(g), u = U(g, D.u), gt = D.mat > 0 ? `Sau khi trừ cọc còn thiếu ${fmt(D.mat)}, ${D.thue ? 'có cả tiền phòng' : 'chỉ là tiền điện nước'}.` : D.coc ? 'Cọc đủ bù, mình không mất đồng nào.' : 'May là họ không nợ gì.';
  return { lines: [{ n: '', look: -1, t: `Sáng nay chú Bảy thấy cửa phòng ${D.u} mở toang. Người đã đi, đồ cũng gần hết, chỉ còn lại ${D.do1}${D.mat > 0 ? ' và tờ hoá đơn chưa đóng' : ' và chùm chìa khoá trên bàn'}.` }, { n: '', look: -1, t: `${gt}${D.bua ? ' Phòng để lại bừa bộn, có món hư.' : ''}` }], ch: [
    { t: D.coc ? 'Khép sổ bằng tiền cọc' : 'Khép sổ, coi như xong', run: () => `Đã ghi sổ. ${D.mat > 0 ? `Phần thiếu ${short(D.mat)} nằm trong nợ khó đòi, lỡ có ngày họ gửi lại.` : 'Không thiệt gì thêm.'}` },
    ...(D.mat > 0 ? [{ t: 'Nhắn hỏi phần còn thiếu', run: () => { if (rnd(g.seed, m.id, 'doi') < .4 / Math.max(.6, D.flake)) { let s = 0; for (const v of g.inv) if (D.keys.includes(v.key) && v.st === 'bad') { v.st = 'open'; v.ready = owed(v); v.reminded = d; s += v.ready; } return `${D.n} nhắn lại: "Dạ em xin lỗi, hôm đó em hoảng quá." Rồi gửi ${short(s)}, vô mục Tài chính bấm nhận.`; } return 'Tin nhắn hiện đã xem. Vậy thôi.'; } }] : []),
    { t: 'Thuê người dọn để cho thuê lại liền', cost: 3e5, ok: g.cash >= 3e5, why: 'Chưa đủ tiền', run: () => { post(g, 'baotri', -300_000, `Dọn phòng ${D.u}`, { at: D.u }); if (u) u.next = d; g.hong = (g.hong ?? []).filter((x) => x.u !== D.u || x.d < m.d); return `Phòng ${D.u} sạch bong. Hôm nay treo bảng cho thuê lại được rồi.`; } },
    { t: 'Chúc họ bình an', run: () => { if (rnd(g.seed, m.id, 've') < .3) g.follow.push({ id: 'f_quaylai', d: d + 90 }); return `Bạn cất ${D.do1} vô kho. Biết đâu có ngày họ ghé lấy.`; } },
  ] };
}
