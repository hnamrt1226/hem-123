/** Hết tiền và phá sản: két âm liền 2 tháng là phá sản. Được làm lại 3 lần, lần thứ tư là thua. */
import type { Game, Msg } from './types';
import { addMonths, fmtDay } from './cal';
import { advanceLoan, fmt, short, post, today } from './money';
import { bust, living } from './home';
import { msg } from './life';
import { CHAINS, SYSM } from '../content/house';
import { perOf } from './bank';

export const LANTOIDA = 3, THANGAM = 2, VONLAI = 5e6;
/** Ngày sẽ phá sản nếu két cứ âm */
export const hanAm = (g: Game) => (g.flags.amD === undefined ? null : addMonths(g.flags.amD, THANGAM));
const MAY = CHAINS.filter((c) => c.g === 'sanh').flatMap((c) => c.ids), MAI = ['cafe', 'rap', 'hoboi', 'dienmt'];
const mayCo = (g: Game) => MAY.filter((k) => g.b.sys[k]);
export const giaMay = (g: Game) => Math.round((mayCo(g).reduce((s, k) => s + SYSM[k].cost, 0) * .5) / 1e5) * 1e5;
const boMay = (g: Game) => { const n = mayCo(g).length; for (const k of mayCo(g)) delete g.b.sys[k]; bust(); return n; };
const dong = (g: Game) => { for (const m of g.msgs) if (!m.done && m.kind === 'am') m.done = true; };
/** Xét mỗi tối 23 giờ, chỉ ở khu đang mở vì ví dùng chung */
export function xetAm(g: Game) {
  const f = g.flags, d = today(g); if (f.hetvan) return; if (g.cash >= 0) { if (f.amD !== undefined) { delete f.amD; delete f.amB; dong(g); } return; }
  if (f.amD === undefined) { f.amD = d; f.amB = 0; msg(g, { kind: 'am', title: 'Két hết tiền', ref: '', data: { b: 0 }, until: d + 8, urgent: true }); return; }
  if (d >= hanAm(g)!) phaSan(g); else if (d >= addMonths(f.amD, 1) && !f.amB) { f.amB = 1; dong(g); msg(g, { kind: 'am', title: 'Chủ nợ gõ cửa', ref: '', data: { b: 1 }, until: d + 8, urgent: true }); }
}
function phaSan(g: Game) {
  const f = g.flags, d = today(g), n = (f.phasan ?? 0) + 1, mat: string[] = []; f.phasan = n; dong(g); delete f.amD; delete f.amB; if (n > LANTOIDA) { f.hetvan = d; return; }
  if (g.nv && Object.keys(g.nv).length) { delete g.nv; mat.push('người làm nghỉ hết'); } if (boMay(g)) mat.push('máy ở sảnh bị chở đi');
  if (n >= 2 && g.b.roof.some((r) => MAI.includes(r.id))) { g.b.roof = g.b.roof.filter((r) => !MAI.includes(r.id)); for (const k of MAI) for (const b of ['2', '3']) delete g.b.sys[k + b]; mat.push('đồ trên mái bị gỡ bán'); }
  const tru = 5 + n * 5; g.rep = Math.max(0, g.rep - tru); mat.push(`uy tín −${tru}`); for (const h of living(g)) h.mods.push({ a: -6, until: d + 90, why: 'nhà trọ phá sản' });
  post(g, 'phasan', VONLAI - g.cash, `Xoá nợ sau phá sản lần ${n}`); g.loan = null; if (g.bank) { g.bank.per = perOf(g.bank.left, 36); g.bank.miss = 0; mat.push('nợ ngân hàng giãn ra 36 tháng'); } bust();
  g.news.push({ d, t: `${g.name} phá sản lần ${n}.`, sure: true }); msg(g, { kind: 'phasan', title: `Phá sản lần ${n}/${LANTOIDA}`, ref: '', data: { n, mat: mat.join(', ') }, until: d + 10, urgent: true });
}
interface Lua { t: string; cost?: number; ok?: boolean; why?: string; run: () => string }
type Cau = { n: string; look: number; t: string };
const may = (t: string): Cau => ({ n: 'Dì May', look: 87, t }), ke = (t: string): Cau => ({ n: '', look: -1, t });
export function hoiAm(g: Game, m: Msg): { lines: Cau[]; ch: Lua[] } | null {
  if (g.cash >= 0 || g.flags.amD === undefined) return null; const d = today(g), b = m.data.b as number, am = -g.cash, L = living(g), vui = L.filter((h) => h.sat >= 65), gop = vui.length * 3e5, ban = giaMay(g), muon = Math.ceil((am + 3e6) / 1e6) * 1e6;
  return { lines: [b ? { n: 'Anh Dũng đòi nợ', look: 52, t: 'Một tháng rồi đó nha. Tháng sau còn vậy là tui cho xe tới chở đồ.' } : may('Mở két ra thấy tờ giấy nợ hả con? Ai trông trọ cũng có lúc vậy.'), ke(`Đang âm ${fmt(am)}. Còn âm tới ngày ${fmtDay(hanAm(g)!)} là phá sản.`)], ch: [
    ...(!g.loan ? [{ t: `Mượn Dì May ${short(muon)}`, run: () => { advanceLoan(g, muon); return 'Dì móc trong túi áo bà ba ra cuộn tiền cột dây thun. Mỗi tháng trả dần, dì không tính lãi.'; } }] : []),
    ...(ban ? [{ t: `Bán hết máy ở sảnh, được ${short(ban)}`, run: () => { boMay(g); post(g, 'khac', ban, 'Bán máy ở sảnh', { at: 'nha' }); return 'Xe ba gác chở đi một chuyến là hết. Sảnh trống trơn, két đỡ trống.'; } }] : []),
    ...(b && gop ? [{ t: `Nhờ ${vui.length} nhà thân góp ${short(gop)}`, run: () => { post(g, 'khac', gop, 'Xóm góp giúp', { at: 'nha' }); for (const h of vui) { h.mods.push({ a: -3, until: d + 60, why: 'phải góp tiền giúp chủ trọ' }); h.memo.push({ d, t: 'Góp tiền giúp chủ trọ lúc ngặt' }); } return 'Cái nón lá đi một vòng hành lang, về đầy tiền lẻ.'; } }] : []),
    { t: 'Tự xoay', run: () => (b ? 'Anh Dũng ghi ngày vào sổ, gạch chân hai lần.' : 'Dì May gật đầu, để lại ổ bánh mì.') }] };
}
export function hoiPhaSan(g: Game, m: Msg): { lines: Cau[]; ch: Lua[] } | null {
  const n = m.data.n as number, d = today(g), con = LANTOIDA - n, L = living(g), T = ['', 'Sáng nay người ta tới chở đồ. Dì đứng coi mà không nói gì được. Thôi, làm lại nha con.', 'Lần này họ gỡ luôn đồ trên mái. Dì chỉ còn mấy bài học cũ cho con mượn.', 'Hết lần này là hết cửa đó con. Nhà còn đứng đây là may rồi.'];
  return { lines: [may(T[n] ?? T[3]), ke(`Nợ cũ xoá, còn vốn ${fmt(VONLAI)}. Mất: ${m.data.mat}. ${con ? `Còn được làm lại ${con} lần.` : 'Phá sản thêm lần nữa là thua.'}`)], ch: [
    { t: 'Họp cả xóm, xin lỗi từng nhà', run: () => { for (const h of L) { h.mods.push({ a: 8, until: d + 90, why: 'chủ trọ xin lỗi đàng hoàng' }); h.memo.push({ d, t: 'Chủ trọ phá sản mà vẫn tới xin lỗi' }); } return 'Có người khóc trước cả mình. Không ai nói tới chuyện dọn đi.'; } },
    { t: 'Nhờ Dì May ứng thêm 15 triệu', run: () => { advanceLoan(g, 15e6); return 'Dì bán đôi bông tai. Dì nói đeo hoài cũng nặng tai.'; } },
    { t: 'Bán xe và đồ riêng, được 8 triệu', run: () => { post(g, 'khac', 8e6, 'Bán đồ riêng', { at: 'nha' }); g.rep = Math.max(0, g.rep - 3); return 'Chiều đó đi bộ về. Hẻm dài hơn mình tưởng.'; } }] };
}
