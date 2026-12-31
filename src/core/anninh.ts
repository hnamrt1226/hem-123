/** An ninh năm cấp, mất trộm và khách bỏ trốn. Xác suất tính theo ngày trong game, một nhà lâu lâu mới gặp một lần. */
import type { Game, HH, Msg, RoomCon } from './types';
import { CHAINS } from '../content/house';
import { TROM, NGUYEN, type Trom } from '../content/trom';
import { TRAIT } from '../content/people';
import { clamp, pick, rnd, weighted } from './rng';
import { rainOn } from './weather';
import { fmt, owed, post, short, today } from './money';
import { bust, conH, hasSys, homes, living, rank, residents, U } from './home';
import { info, moveOut, msg } from './life';
import { buildSys, sysBlock, sysCost } from './estate';
import { baoHong } from './hong';
import { noi, xung } from './xung';

export const ACHAIN = CHAINS.find((c) => c.ids[0] === 'cong1')!, GIAM = [0, 25, 45, 65, 85, 98];
export const anNinh = (g: Game) => rank(g, ACHAIN.ids);
export const nguyCo = (g: Game) => 1 - GIAM[anNinh(g)] / 100;
/** Mức nguy cơ mỗi tháng cho cả khu, trước khi tính an ninh. Không nhân theo số phòng, chỉ xê dịch nhẹ theo cỡ nhà. */
export const NEN = { nho: .02, gia: .004, xe: .0008 };
export const heSo = (g: Game) => clamp(.85 + residents(g) / 80 + (g.mk.foot - 100) / 400 + (g.b.floors - 1) * .02, .8, 1.5);
export const NGHI = 60;
const dau = (g: Game, h: HH) => g.people[h.mem[0]], co = (h: HH, x: string) => h.own.includes(x);
/** Nhà nào thật sự có món đó thì mới mất được */
export const hopTrom = (g: Game, h: HH, k: string) => { const c = conH(g, h.id), p = dau(g, h), u = c && U(g, c.u); if (!u || !p) return false; switch (k) { case 'xedap': return !h.bikes && ['s', 'd'].includes(p.shift); case 'xemay': case 'non': return h.bikes > 0; case 'laptop': return co(h, 'pc') || ['f', 's'].includes(p.shift); case 'maychoi': return h.hobby === 'game'; case 'cay': return h.hobby === 'cay' || (u.fin.decor?.t ?? 0) >= 3; case 'dungcu': return /thợ|sửa|điện|máy/.test(p.job); case 'hang': return h.hobby === 'ban' || /bán|shop/.test(p.job); case 'quay': case 'gas': return g.stalls.some((s) => s.st === 'active' && s.spot.startsWith('san')); default: return true; } };
export function chonTrom(g: Game, nhom: 'nho' | 'gia' | 'xe'): { k: Trom; h: HH } | null { const d = today(g), L = TROM.filter((t) => t.nhom === nhom && !(t.id === 'phoi' && rainOn(g, d))).flatMap((k) => living(g).filter((h) => !conH(g, h.id)?.leave && d - (g.flags['xui' + h.id] ?? -999) > 150 && hopTrom(g, h, k.id)).map((h) => ({ k, h }))); return L.length ? pick(L, g.seed, 'trom', d, nhom) : null; }
export function tromNgay(g: Game) {
  const d = today(g); if (d - g.flags.start < 30 || !living(g).length || d - (g.flags.trom ?? -999) < NGHI) return; for (const n of ['xe', 'gia', 'nho'] as const) { const p = (NEN[n] * heSo(g)) / 30, r = rnd(g.seed, 'tr', n, d); if (r >= p) continue;
    if (r >= p * nguyCo(g)) { if (d - (g.flags.chan ?? -999) > 120) { g.flags.chan = g.flags.trom = d; const a = anNinh(g); info(g, 'Có người lạ lảng vảng', a >= 4 ? 'Bảo vệ thấy một người lạ đứng nhìn dãy xe, tới hỏi thì họ đi luôn. Không mất gì.' : a >= 2 ? 'Camera quay được một người lạ dòm vô cổng rồi bỏ đi khi thấy bảng báo ghi hình. Không mất gì.' : 'Đêm qua có người lay cổng. Cổng khoá nên họ đi. Không mất gì.'); } return; }
    const x = chonTrom(g, n); if (x) xayRa(g, x.k, x.h); return; }
}
export function xayRa(g: Game, k: Trom, h: HH): Msg {
  const d = today(g), gan = d - (g.flags.trom ?? -999) < 200; g.flags.trom = d; g.flags['xui' + h.id] = d; h.mods.push({ a: -k.sat, until: d + 70, why: `mất ${k.n}` }); h.memo.push({ d, t: `Bị mất ${k.n}` }); if (k.nhom === 'xe') g.rep = clamp(g.rep - 3); else if (gan) g.rep = clamp(g.rep - 2);
  const that = k.nhom === 'xe' ? 'trom' : weighted(k.ly, (x) => (x === 'trom' ? (k.nhom === 'nho' ? 1.2 : 2.4) : 1), g.seed, h.id, d, 'ly')!; return msg(g, { kind: 'trom', title: `${h.name} mất ${k.n}`, ref: h.id, data: { k: k.id, that, d }, until: d + 7, urgent: k.nhom !== 'nho' });
}
interface Lua { t: string; cost?: number; ok?: boolean; why?: string; run: () => string }
export function hoiTrom(g: Game, m: Msg): { say: string; note: string; ch: Lua[] } | null {
  const h = g.hhs[m.ref], c = h && conH(g, h.id), k = TROM.find((x) => x.id === m.data.k); if (!h || !c || !k) return null; const d = today(g), that = m.data.that as string, lanh = that !== 'trom', me = xung(dau(g, h)), roll = (x: string) => rnd(g.seed, m.id, x), bo = () => { h.mods = h.mods.filter((x) => x.why !== `mất ${k.n}`); }, vui = (a: number, why: string) => { h.mods.push({ a, until: d + 120, why }); };
  const ra = () => { bo(); vui(3, 'được giúp tìm lại đồ'); h.memo.push({ d, t: 'Được giúp tìm lại đồ' }); return `${NGUYEN[that].replace('{do}', k.n)} ${h.name} nhận lại ${k.n}, cười xoà.`; }, hut = (t: string) => { vui(2, 'được quan tâm lúc mất đồ'); return t; };
  const ho = Math.max(5e4, Math.round((k.gia * .3) / 5e4) * 5e4), next = ACHAIN.ids[anNinh(g)], gia = next ? sysCost(g, next) : 0;
  return { say: noi(g, k.say, me), note: k.nhom === 'xe' ? 'Chỗ để xe trống một ô. Đây là chuyện lớn, cả xóm đang nhìn mình.' : 'Chưa chắc là trộm. Có khi ai đó cầm nhầm hoặc để quên.', ch: [
    ...(hasSys(g, 'camera') ? [{ t: 'Xem lại camera', run: () => (roll('cam') < .72 ? (lanh ? ra() : roll('lay') < .35 ? (bo(), vui(4, 'được giúp tìm lại đồ'), `Camera thấy rõ mặt. Công an phường mời lên, ${k.n} được trả lại.`) : hut('Camera thấy một người đội nón kín mặt. Đã gửi hình cho công an phường, chưa tìm được đồ.')) : hut('Góc đó camera không thấy. Tua ba lần vẫn chỉ có con mèo.')) }] : []),
    { t: 'Hỏi cư dân trong nhà', run: () => (lanh && ['nham', 'nguoinha', 'shipper'].includes(that) ? ra() : lanh && roll('hoi') < .4 ? ra() : hut('Hỏi đủ các phòng, không ai thấy gì. Có một phòng hỏi ngược lại chuyện gì vui vậy.')) },
    { t: 'Đi một vòng khu chung', run: () => (lanh && ['quen', 'meo', 'gio'].includes(that) ? ra() : lanh && roll('tim') < .35 ? ra() : hut('Tìm từ sân tới mái, được một chiếc vớ và hai cái kẹp phơi đồ.')) },
    ...(k.nhom !== 'nho' ? [{ t: 'Báo công an phường', run: () => { if (!lanh && roll('ca') < (hasSys(g, 'camera') ? .45 : .2)) { bo(); vui(5, 'được giúp tìm lại đồ'); return `Hai tuần sau công an gọi lên nhận lại ${k.n}. ${h.name} mừng muốn khóc.`; } return lanh ? ra() : hut('Đã làm đơn, có biên nhận. Chưa có tin gì thêm.'); } }] : []),
    { t: `Hỗ trợ một phần`, cost: ho, ok: g.cash >= ho, why: 'Chưa đủ tiền', run: () => { post(g, 'chuyen', -ho, `Hỗ trợ ${h.name} mất ${k.n}`, { at: c.u }); h.buf += ho; bo(); h.mods.push({ a: -Math.round(k.sat * .3), until: d + 40, why: `mất ${k.n}` }); vui(6, 'được hỗ trợ lúc mất đồ'); h.memo.push({ d, t: 'Được hỗ trợ lúc mất đồ' }); return `${h.name} cảm ơn. Không đủ mua lại nhưng đỡ tủi.`; } },
    ...(next && !sysBlock(g, next) ? [{ t: 'Nâng an ninh một bậc', cost: gia, ok: g.cash >= gia, why: 'Chưa đủ tiền', run: () => { buildSys(g, next); for (const x of living(g)) x.mods.push({ a: 2, until: d + 90, why: 'chủ trọ lo an ninh' }); vui(3, 'được quan tâm lúc mất đồ'); return `Đã gọi thợ. ${h.name} kể cho cả xóm nghe, ai cũng yên tâm hơn.`; } }] : []),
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
