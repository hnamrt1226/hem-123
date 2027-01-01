/** Điều kiện ở: những thứ đo được của từng phòng, do tầng, hướng, mùa, số người và đồ đã xây quyết định.
 * Ai ở phòng đó cũng chịu, không như chỉ số ngầm chỉ tính với người quan tâm. */
import type { Attr, Game, HH, Unit } from './types';
import { kindOf } from './fam';
import { CHAINS, HOBBY, SHOP, SLOT, slotsOf, SYSM } from '../content/house';
import { ATTR, HABIT, TASTE } from '../content/people';
import { tromPc } from '../content/trom';
import { ymd } from './cal';
import { conOf, ganh, BAI, bikeCap, bikesNow, bust, conH, kwCap, kwUse, lift, living, mood, rank, residents, U, withFin } from './home';
import { today } from './money';

export type DK = 'nong' | 'giat' | 'mang' | 'nuoc' | 'dien' | 'canhan' | 'trom' | 'toi' | 'chay' | 'leo' | 'xe' | 'on';
/** lv: -2 rất tệ, -1 hơi tệ, 0 bình thường, 1 tốt, 2 rất tốt. them: điểm cộng thêm của từng bậc nhỏ. v: số đo, t: nhận xét */
export interface Song { id: DK; n: string; lv: number; them: number; v: string; t: string; fix: string }
export const DAY: Record<DK, { n: string; ids: string[]; te: string; tot: string }> = {
  nong: { n: 'Nhiệt độ', ids: ['maicach', 'mai2', 'mai3', 'mai4', 'mai5'], te: 'Phòng nóng hầm hập', tot: 'Phòng mát' },
  mang: { n: 'Mạng', ids: ['router', 'mangtang', 'mangdoi', 'mang4', 'mang5'], te: 'Mạng chậm, hay lag', tot: 'Mạng nhanh' },
  nuoc: { n: 'Nước', ids: ['bonnuoc', 'bomtang', 'nuoc3', 'nuoc4', 'nuoc5'], te: 'Nước yếu, hay hết', tot: 'Nước sạch, có nước nóng' },
  dien: { n: 'Điện', ids: ['dien2', 'dienmt', 'dienmt2', 'dienmt3'], te: 'Hay nhảy cầu dao', tot: 'Cúp điện vẫn sáng' },
  canhan: { n: 'Nhu cầu cá nhân', ids: [], te: 'Phòng thiếu món mình cần', tot: 'Phòng đủ hết món mình cần' },
  trom: { n: 'An ninh', ids: ['cong1', 'camera', 'cong2', 'baove', 'cong3'], te: 'Lo mất trộm', tot: 'Ra vô yên tâm' },
  toi: { n: 'Hành lang', ids: ['hanhlang', 'hall2', 'hall3', 'hall4', 'hall5'], te: 'Hành lang tối', tot: 'Hành lang sáng đẹp' },
  chay: { n: 'Chữa cháy', ids: ['pccc', 'pccc2', 'pccc3', 'pccc4', 'pccc5'], te: 'Nhà cao mà thiếu chữa cháy', tot: 'Có báo khói từng phòng' },
  giat: { n: 'Giặt phơi', ids: ['maygiat', 'maygiat2', 'maygiat3', 'sanphoi', 'sanphoi2', 'sanphoi3', 'sanphoi4', 'sanphoi5'], te: 'Giặt tay, phơi trong phòng', tot: 'Giặt sấy tiện, đồ thơm' },
  leo: { n: 'Lên xuống', ids: ['thangmay1', 'thangmay2', 'thangmay3', 'thangmay4', 'thangmay5'], te: 'Leo thang bộ mệt', tot: 'Thang máy nhanh' },
  on: { n: 'Tiếng ồn', ids: [], te: 'Nghe ồn, khó ngủ', tot: 'Phòng yên tĩnh' },
  xe: { n: 'Chỗ xe', ids: ['baixe1', 'baixe2', 'baixe3', 'baixe4'], te: 'Thiếu chỗ để xe', tot: 'Bãi xe đẹp, dễ dắt' },
};
const TROI = [28, 29, 32, 34, 33, 31, 31, 31, 31, 30, 30, 28];
export const nhietTroi = (g: Game) => TROI[ymd(today(g)).m - 1];
/** Nhiệt độ buổi trưa trong phòng */
export function nhiet(g: Game, u: Unit): number {
  const top = u.f + u.h >= g.b.floors, mai = Math.max(rank(g, DAY.nong.ids), g.b.sys.maixanh ? 3 : 0), c = u.fin.cool?.t ?? 0, T = nhietTroi(g) + (top ? [4, 1, 0, -2, -3, -4][mai] : -1) + (u.c + u.w >= g.b.cols ? 1 : 0) - ((u.fin.reno?.t ?? 0) >= 3 ? 1 : 0);
  return c >= 3 && kwUse(g) <= kwCap(g) ? Math.min(T, [28, 27, 25][c - 3]) : T - Math.min(2, c);
}
/** Tường theo cấp Cải tạo phòng chặn được bao nhiêu dB */
export const CACHAM = [0, 0, 3, 8, 14, 20];
/** Tiếng ồn ban đêm trong phòng: xe cộ, cầu thang, hàng ăn, công trình, nhà bên. Tường tốt thì bớt */
export function onDB(g: Game, u: Unit): number {
  let x = 41 + ([9, 6, 3][u.f] ?? 0) + (u.c === 0 ? 4 : 0); if (u.f <= 1) x += Math.min(8, g.stalls.reduce((s, q) => s + (q.st === 'active' && SHOP[q.model].food ? SHOP[q.model].noise : 0), 0));
  if (g.b.roof.some((r) => r.id === 'cafe') && u.f + u.h >= g.b.floors) x += 5; if (g.town.includes('site')) x += u.f < 3 ? 6 : 3; if (g.b.units.some((q) => q.f === u.f && q.st === 'build' && (q.c + q.w === u.c || u.c + u.w === q.c))) x += 10;
  let ben = 0; for (const q of g.b.units) { if (q.f !== u.f || (q.c + q.w !== u.c && u.c + u.w !== q.c)) continue; const c = conOf(g, q.id), h = c && g.hhs[c.h]; if (h) for (const [k, v] of HABIT[g.people[h.mem[0]]?.habit]?.fx ?? []) if (k === 'quiet' && v < 0) ben -= v; } return Math.round(x + Math.min(8, ben) - CACHAM[u.fin.reno?.t ?? 0]);
}
/** Mb chia cho mỗi người. Chưa có bộ phát từng tầng thì lên cao sóng yếu dần. */
export function mbNguoi(g: Game, u: Unit): number { const r = rank(g, DAY.mang.ids); return ([25, 90, 170, 340, 720, 1500][r] * (r >= 2 ? 1 : Math.max(.4, 1 - u.f * .18))) / Math.max(4, residents(g)); }
export interface Nhu { id: string; n: string; /** đáp ứng bao nhiêu phần trăm */ pt: number; /** món cần nâng, hoặc 'gac' */ fix: string }
/** Từng nhu cầu riêng của người đang ở phòng này. Phòng trống thì tính theo một người bình thường. */
export function nhuCau(g: Game, u: Unit): Nhu[] {
  const c = conOf(g, u.id), h = c && g.hhs[c.h], P = h ? h.mem.map((i) => g.people[i]).filter(Boolean) : [], o: Nhu[] = [], tre = P.some((p) => p.age === 'kid'), gia = P.some((p) => p.age === 'old'), T = h?.taste ?? '', mon = (id: string, n: string, slot: string, can: number) => o.push({ id, n, fix: slot, pt: Math.min(100, Math.round(((u.fin[slot]?.b ? 0 : (u.fin[slot]?.t ?? 0)) / can) * 100)) });
  mon('ngu', 'Ngủ nghỉ', 'bed', tre || gia || P.length > 1 ? 3 : 2); mon('ve', 'Vệ sinh', 'wc', T === 'riengtu' || h?.hobby === 'dep' || T === 'gon' ? 3 : 2); mon('do', 'Chỗ để đồ', 'ward', T === 'nhieudo' || P.length > 1 ? 3 : 2);
  if (P.some((p) => p.shift === 's' || p.shift === 'f' || /văn phòng|kế toán|lập trình|phiên dịch|thiết kế/.test(p.job)) || h?.hobby === 'game') mon('lam', 'Học, làm việc', 'desk', T === 'nguoilam' || h?.hobby === 'game' ? 4 : 2);
  if (u.k === 'canho' && (tre || T === 'bepnuc' || h?.hobby === 'bep')) mon('an', 'Ăn uống', 'kit', 3); if (u.k === 'canho') mon('choi', 'Chỗ sinh hoạt', 'living', tre ? 3 : 2); mon('thu', 'Thư giãn', 'decor', T === 'songao' || T === 'vuoncay' ? 3 : 1);
  if (P.length > 1) o.push({ id: 'rieng', n: 'Riêng tư', pt: u.k === 'canho' || u.gac ? 100 : 40, fix: 'gac' }); return o;
}
const MG = ['maygiat', 'maygiat2', 'maygiat3'], SP = ['sanphoi', 'sanphoi2', 'sanphoi3', 'sanphoi4', 'sanphoi5'];
/** Máy giặt, sân phơi từng bậc đủ cho bao nhiêu người */
export const GIATCHUA = [0, 14, 32, 70], PHOICHUA = [0, 16, 34, 70, 110, 160];
export function song(g: Game, u: Unit): Song[] {
  const o: Song[] = [], f = u.f, add = (id: DK, lv: number, v: string, t: string, them = 0) => { const r = rank(g, DAY[id].ids), D = DAY[id]; o.push({ id, n: D.n, lv, them, v, t, fix: lv < 0 ? D.ids[Math.min(r, D.ids.length - 1)] : '' }); };
  const T = Math.round(nhiet(g, u)); add('nong', T >= 34 ? -2 : T >= 32 ? -1 : T <= 27 ? 1 : 0, `${T}°C`, T >= 34 ? 'hầm hập' : T >= 32 ? 'hơi nóng' : T <= 27 ? 'mát' : 'dễ chịu', T < 32 ? (32 - T) * .2 : 0); if (o[0].fix && f + u.h < g.b.floors) o[0].fix = 'cool';
  const m = mbNguoi(g, u); add('mang', m < 1.6 ? -2 : m < 3.4 ? -1 : m >= 9 ? 1 : 0, `${m < 10 ? m.toFixed(1).replace('.', ',') : Math.round(m)} Mb/người`, m < 1.6 ? 'lag, giật' : m < 3.4 ? 'hơi chậm' : m >= 9 ? 'rất nhanh' : 'đủ xài', m < 3.4 ? 0 : Math.min(1.5, m * .1));
  { const x = onDB(g, u), r = u.fin.reno?.t ?? 0; add('on', x >= 57 ? -2 : x >= 50 ? -1 : x <= 32 ? 2 : x <= 40 ? 1 : 0, `${x} dB`, x >= 57 ? 'rất ồn' : x >= 50 ? 'hơi ồn' : x <= 40 ? 'yên tĩnh' : 'vừa phải'); if (x >= 50 && r < 5) o[o.length - 1].fix = 'reno'; }
  const w = rank(g, DAY.nuoc.ids), yeu = f >= 3 && w < 2, het = residents(g) > 12 && w < 1; add('nuoc', yeu && (het || f >= 5) ? -2 : yeu || het ? -1 : w >= 4 ? 2 : w >= 3 ? 1 : 0, yeu ? 'Vòi chảy yếu' : het ? 'Hay hết nước' : w >= 5 ? 'Nóng lạnh có liền' : w >= 4 ? 'Có nước nóng' : w >= 3 ? 'Uống từ vòi' : 'Đủ nước', '', w >= 5 ? 1 : 0);
  const k = kwUse(g) / kwCap(g); add('dien', k > 1 ? -2 : k > .93 ? -1 : g.b.sys.dien4 || g.b.sys.dienmt3 ? 1 : 0, `Tải ${Math.round(k * 100)}%`, k > 1 ? 'nhảy cầu dao' : k > .93 ? 'chập chờn' : g.b.sys.dien4 || g.b.sys.dienmt3 ? 'có máy phát' : 'ổn');
  { const N = nhuCau(g, u), tb = N.reduce((q, x) => q + x.pt, 0) / N.length, it = N.reduce((q, x) => (x.pt < q.pt ? x : q)); add('canhan', tb < 40 ? -1 : tb >= 95 ? 2 : tb >= 80 ? 1 : 0, `${Math.round(tb)}%`, it.pt < 100 ? `thiếu nhất: ${it.n.toLowerCase()}` : 'đủ hết'); o[o.length - 1].fix = tb < 40 ? it.fix : ''; }
  const a = rank(g, DAY.trom.ids), moi = today(g) - (g.flags.trom ?? -999) < 60; add('trom', a < 3 && moi ? -2 : !a ? -1 : a >= 5 ? 2 : a >= 3 ? 1 : 0, a < 3 && moi ? 'Mới có trộm' : !a ? 'Cổng chưa khoá' : a >= 4 ? 'Có bảo vệ' : a >= 2 ? 'Có camera' : 'Cổng có khoá', `nguy cơ trộm ${tromPc(a)}%/tháng`, a * .5);
  if (f > 0) { const r = rank(g, DAY.toi.ids); add('toi', !r ? -1 : Math.min(2, r - 1), !r ? 'Hành lang tối' : r > 3 ? 'Hành lang rất đẹp' : r > 1 ? 'Hành lang đẹp' : 'Hành lang có đèn', '', Math.max(0, r - 3) * .8); }
  if (g.b.floors >= 3) { const r = rank(g, DAY.chay.ids); add('chay', !r ? -1 : Math.min(2, r - 1), !r ? 'Chưa có bình chữa cháy' : r >= 5 ? 'Báo cháy thông minh' : r >= 4 ? 'Vòi nước mỗi tầng' : r >= 3 ? 'Có vòi phun tự động' : r >= 2 ? 'Có báo khói' : 'Có bình chữa cháy', '', r * .5); }
  if (f >= 2) { const l = lift(g), r = rank(g, DAY.leo.ids); add('leo', !l ? (f >= 4 ? -2 : -1) : l > 1 ? 1 : 0, !l ? `Leo bộ ${f} tầng` : r > 2 ? 'Thang kính' : l > 1 ? 'Thang máy nhanh' : 'Có thang máy', '', Math.max(0, r - 2) * .6); }
  const mg = rank(g, MG), sp = rank(g, SP), km = mg ? ganh(g, GIATCHUA[mg]) : 0, kp = sp ? ganh(g, PHOICHUA[sp]) : 0, du = Math.max(km, kp), dong = (mg || sp) && du < .8, lo = Math.max(GIATCHUA[mg], PHOICHUA[sp]), tot = mg + sp >= 5 ? 2 : mg > 1 || sp > 1 ? 1 : 0;
  add('giat', !mg && !sp || du < .5 ? -1 : dong ? 0 : tot, !mg && !sp ? 'Giặt tay' : dong ? `Giặt phơi chỉ đủ ${lo}/${residents(g)} người` : mg > 1 ? 'Có máy giặt sấy' : mg ? 'Có máy giặt' : ['', 'Phơi ngoài nắng', 'Phơi có mái che', 'Phơi mái kính, có bàn ủi', 'Có tủ sấy', 'Giặt phơi cao cấp'][sp], !mg && !sp ? 'phơi trong phòng' : dong ? 'chờ lâu mới tới lượt' : sp > 1 ? 'phơi khỏi lo mưa' : '', (mg * km + sp * kp) * .5); if (o[o.length - 1].lv < 0) o[o.length - 1].fix = sp < 5 && (sp <= mg || mg > 2) ? SP[sp] : mg < 3 ? MG[mg] : '';
  const x = bikesNow(g) - bikeCap(g); const bx = rank(g, BAI); add('xe', x > 3 ? -2 : x > 0 ? -1 : bx >= 3 ? 2 : bx ? 1 : 0, `${bikesNow(g)}/${bikeCap(g)} chỗ xe`, x > 0 ? `thiếu ${x} chỗ` : bx >= 3 ? 'nhà xe đẹp' : bx ? 'có mái che' : 'sân đất, đủ chỗ'); return o;
}
/** Mỗi kiểu khách để ý một khác. r: rất để ý, b: gần như không để ý. Ghi mã gu, tính nết, hoặc già, trẻ em, khuya (đi làm về đêm), nhà (ở nhà làm việc, học) */
const GU: Record<DK, { r: string; b: string }> = {
  nong: { r: 'matlanh giutre old kid', b: 'vuoncay mexe reben' }, mang: { r: 'nguoilam nha choigame', b: 'coxua reben vuoncay old' }, nuoc: { r: 'giatdo bepnuc riengtu', b: 'mexe reben' },
  dien: { r: 'matlanh nguoilam', b: 'coxua vuoncay reben' }, canhan: { r: 'kytinh lochuadao gon', b: '' }, trom: { r: 'mexe giutre nhieudo riengtu', b: 'vuicheo coxua reben' },
  toi: { r: 'khuya giutre lochuadao', b: 'coxua nghesi phieuluu' }, chay: { r: 'giutre lochuadao kytinh', b: 'vuicheo phieuluu reben' }, giat: { r: 'giatdo giutre gon kid', b: 'phieuluu mexe reben' }, leo: { r: 'old kid nhieudo', b: 'phieuluu vuoncay' }, xe: { r: 'mexe', b: '' }, on: { r: 'yentinh nguoilam khuya nha giutre', b: 'vuicheo nghesi' },
};
/** 0 là không để ý, 1 là bình thường, 1.7 là rất để ý */
export function nang(g: Game, h: HH, id: DK): number {
  if (id === 'xe' && !h.bikes) return 0; const P = h.mem.map((i) => g.people[i]).filter(Boolean), T = new Set<string>([h.taste, h.hobby === 'game' ? 'choigame' : '', ...P.flatMap((p) => [p.trait, p.age, p.shift === 'e' || p.shift === 'n' ? 'khuya' : p.shift === 'f' || p.shift === 's' ? 'nha' : ''])]), co = (t: string) => t.split(' ').some((k) => k && T.has(k));
  return co(GU[id].r) ? 1.7 : co(GU[id].b) ? 0 : 1;
}
/** Người ở một mình gọi theo gu cho dễ hình dung, còn cặp đôi, gia đình thì giữ tên kiểu hộ */
const MOT: Record<string, string> = { gon: 'Người ưa sạch', songao: 'Dân sống ảo', yentinh: 'Người cần yên tĩnh', nguoilam: 'Dân làm việc tại nhà', bepnuc: 'Người mê nấu ăn', reben: 'Người tiết kiệm', vuicheo: 'Người thích đông vui', vuoncay: 'Người mê cây', nhieudo: 'Người nhiều đồ', matlanh: 'Người sợ nóng', mexe: 'Dân mê xe', giutre: 'Người kỹ chuyện an toàn', giatdo: 'Người mê đồ thơm', riengtu: 'Người kín tiếng', nghesi: 'Dân nghệ sĩ', coxua: 'Người hoài cổ' };
export const kieu = (h: HH) => (kindOf(h) === 'Một mình' ? MOT[h.taste] ?? 'Một mình' : kindOf(h));
const SO: Record<DK, string> = { nong: 'nóng', mang: 'mạng chậm', nuoc: 'nước yếu', dien: 'chập điện', canhan: 'thiếu đồ dùng', trom: 'mất trộm', toi: 'hành lang tối', chay: 'thiếu chữa cháy', giat: 'giặt tay', leo: 'leo thang bộ', xe: 'thiếu chỗ xe', on: 'ồn' };
/** Thích gì, ghét gì. Lấy đúng từ các số đang tính điểm hài lòng. */
export function gu(g: Game, h: HH): { thich: string[]; ghet: string[] } { const w = Object.entries(TASTE[h.taste].w).filter((x) => x[1]! >= 2).sort((a, b) => b[1]! - a[1]!).slice(0, 2), D = Object.keys(SO) as DK[]; return { thich: [...w.map((x) => ATTR[x[0] as Attr].toLowerCase()), HOBBY[h.hobby].n], ghet: D.filter((k) => nang(g, h, k) > 1).slice(0, 2).map((k) => SO[k]) }; }
/** Người ở nghĩ gì về một điều kiện */
export const nghi = (g: Game, h: HH, s: Song) => { const n = nang(g, h, s.id); return !n ? '' : s.lv < 0 ? (n > 1 ? 'rất khó chịu' : 'khó chịu') : s.lv > 0 ? (n > 1 ? 'rất thích' : 'thích') : 'thấy ổn'; };
const DIEM: Record<string, number> = { '-2': -5, '-1': -2.2, 0: 0, 1: 1.8, 2: 3.2 };
/** Điểm hài lòng do điều kiện ở, đã ghìm để không chuyện nào kéo sập một mình */
export function songSat(g: Game, h: HH): [DK, number][] { const c = conH(g, h.id), u = c && U(g, c.u); if (!u) return []; const L = song(g, u).map((s) => [s.id, (DIEM[s.lv] + s.them) * nang(g, h, s.id)] as [DK, number]).filter((x) => x[1]), am = L.reduce((s, x) => s + Math.min(0, x[1]), 0), du = L.reduce((s, x) => s + Math.max(0, x[1]), 0); return L.map(([k, v]) => [k, v < 0 ? v * Math.min(1, 15 / -am) : (v * 24 * (1 - Math.exp(-du / 24))) / du]); }
/** Nâng một món trong phòng thì điều kiện nào đổi */
export function doiO(g: Game, u: Unit, fin: Unit['fin']): { a: Song; b: Song }[] { const a = song(g, u), b = withFin(u, fin, () => song(g, u)); return b.flatMap((y) => { const x = a.find((q) => q.id === y.id); return x && x.v !== y.v ? [{ a: x, b: y }] : []; }); }
export interface Cach { t: string; slot?: string; sys?: string; di?: 'gia' | 'phong' | 'tien' | 'xe'; gac?: boolean }
/** Muốn hết một lý do không vui thì làm món nào. Trả về tối đa hai cách, cách hiệu quả nhất trước. */
export function cachSua(g: Game, u: Unit, k: string): Cach[] {
  if (k === 'hong') return [{ t: 'Sửa đồ hỏng', di: 'phong' }]; if (k === 'gia') return [{ t: 'Giảm giá', di: 'gia' }]; if (k === 'dien') return [{ t: 'Đổi giá điện nước', di: 'tien' }]; if (k === 'phixe') return [{ t: 'Giảm phí gửi xe', di: 'xe' }];
  const slot = (s: string, t: number): Cach => ({ t: `${SLOT[s].n} cấp ${t}`, slot: s }), sys = (id: string): Cach => ({ t: SYSM[id].n, sys: id }), cap = (s: string) => u.fin[s]?.t ?? 0;
  if (k.startsWith('d_')) { const q = song(g, u).find((x) => x.id === k.slice(2)), f = q?.fix; return f === 'gac' ? [{ t: 'Xây gác lửng', gac: true }] : !f || g.b.sys[f] ? [] : SLOT[f] ? (cap(f) < 5 ? [slot(f, cap(f) + 1)] : []) : [sys(f)]; }
  const A = k as Attr, L: [number, Cach][] = [];
  for (const s of slotsOf(u.k)) { const c = cap(s.id), v = (t: number) => (t ? s.t[t - 1].fx[A] ?? 0 : 0); for (let t = c + 1; t <= 5; t++) if (v(t) - v(c) >= 3) { L.push([(v(t) - v(c)) / (t - c), slot(s.id, t)]); break; } }
  for (const C of CHAINS) { const id = C.ids[rank(g, C.ids)], v = id && SYSM[id]?.fx[A]; if (v) L.push([v, sys(id)]); }
  return L.sort((a, b) => b[0] - a[0]).slice(0, 2).map((x) => x[1]);
}
/** Lắp món này thì phòng nào đổi gì, bao nhiêu nhà vui hơn. Tính thử bằng đúng phép tính điểm hài lòng. */
export function doiSong(g: Game, id: string): { t: string; diem: number; ho: number } | null {
  if (!SYSM[id] || g.b.sys[id]) return null; const L = living(g).map((h) => ({ h, c: conH(g, h.id)!, u: U(g, conH(g, h.id)!.u)! })), chup = () => L.map(({ h, c, u }) => ({ s: song(g, u), d: mood(g, h, c).s }));
  const a = chup(); g.b.sys[id] = { d: today(g) }; bust(); const b = chup(); delete g.b.sys[id]; bust(); let ho = 0, diem = 0, best = 0, t = '';
  L.forEach(({ u }, i) => { const e = b[i].d - a[i].d; if (e > .25) { ho++; diem += e; } for (const y of b[i].s) { if (!DAY[y.id].ids.includes(id)) continue; const x = a[i].s.find((q) => q.id === y.id); if (x && x.v !== y.v) { const k = (y.lv - x.lv) * 10 + 1 + (y.id === 'nong' ? u.f : 0); if (k > best) { best = k; t = `Phòng ${u.id}: ${x.v} → ${y.v}`; } } } });
  return { t, ho, diem: ho ? Math.max(1, Math.round(diem / ho)) : 0 };
}
