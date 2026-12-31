/** Cho thuê biển quảng cáo: một chỗ trước nhà, năm cấp. Mỗi biển giữ một mức ảnh hưởng tới từng khách, gỡ biển là hết. */
import type { Game, HH, Offer, SignCon, Unit } from './types';
import { BIENLV, DISAU, partnerOf, PARTNER, type Partner } from '../content/bien';
import { CHAINS } from '../content/house';
import { CTX } from '../content/people';
import { clamp, pick, rint, rnd, weighted } from './rng';
import { addMonths, dim, nextFirst, season, ym, ymd } from './cal';
import { issue, nid, post, prorate, receive, today } from './money';
import { bust, conH, hasSys, homes, living, rank, residents, U } from './home';

export const BIEN = 'bien', BCHAIN = CHAINS.find((c) => c.ids[0] === 'bat')!;
export const bienLv = (g: Game) => Math.max(1, rank(g, BCHAIN.ids));
export const bienNow = (g: Game) => g.signs.find((s) => s.st === 'active' && s.spot === BIEN);
export const partnerName = (id: string) => partnerOf(id).n;
export const signSpots = (g: Game) => [BIEN, ...g.signs.filter((s) => s.st === 'active' && s.spot !== BIEN).map((s) => s.spot)].map((id) => ({ id }));
/** 0 tới 1: nhà càng đông người thật, càng cao, hẻm càng đông khách thì biển càng đáng tiền. Nhà cao mà trống thì không ăn thua. */
export function giaTri(g: Game): number { const n = residents(g), kin = living(g).length / Math.max(1, homes(g).length); return clamp(Math.min(1, n / 45) * .3 + (g.b.floors / 10) * kin * .2 + clamp((g.mk.foot / 100) * CTX[g.ctx].foot * (1 + g.foot / 150) - .5, 0, 1) * .22 + (g.rep / 100) * .14 + Math.min(1, g.stalls.filter((s) => s.st === 'active').length / 6) * .14, 0, 1); }
/** Giá một tháng của một đối tác trên chỗ treo đang có. Đối tác nhỏ thuê chỗ xịn thì chỉ trả phần dưới của khoảng giá. */
export function giaBien(g: Game, p: Partner, months: number, k: string, tet = false): number {
  const L = BIENLV[bienLv(g) - 1], lo = p.nhay ? L.nlo : L.lo, hi = p.nhay ? L.nhi : L.hi, nho = p.lv < bienLv(g) && !p.nhay ? .4 : 1, q = clamp(giaTri(g) * .82 + rnd(g.seed, k, 'x') * .25, 0, 1) * nho, ky = months >= 12 ? .93 : months >= 6 ? .97 : months === 1 ? 1.06 : 1;
  return Math.round(clamp((lo + (hi - lo) * q) * ky, lo, hi) * (tet ? 1.5 : 1) / 5e4) * 5e4;
}
export function signOffer(g: Game, k: string, partner?: string): Offer | null {
  if (bienNow(g)) return null; const lv = bienLv(g), d = today(g), co = new Set(g.offers.filter((o) => o.kind === 'sign').map((o) => o.model)), L = PARTNER.filter((p) => !co.has(p.id) && (partner ? p.id === partner : p.lv <= lv)); if (!L.length) return null;
  const p = weighted(L, (x) => { const t = g.flags['hoi_' + x.id]; return (partner ? 1 : x.lv === lv ? 5 : lv - x.lv === 1 ? 2 : .7) * (t === undefined ? 1 : d - t > 700 ? .4 : d - t > 240 ? .1 : .004); }, g.seed, k, 'p')!;
  const tet = !partner && season(addMonths(d, 1)) === 'tet' && rnd(g.seed, k, 'tet') < .4, months = tet ? 1 : pick([1, 3, 6, 12], g.seed, k, 'm'), o: Offer = { id: nid(g, 'o'), kind: 'sign', until: d + 9, model: p.id, spot: BIEN, price: giaBien(g, p, months, k, tet), pct: 0, from: 18, to: 24, months, lit: lv >= 3, payer: 'ho', off: 23, note: '', tries: 0, ...(tet ? { tet } : {}) };
  g.flags['hoi_' + p.id] = d; g.offers.push(o); return o;
}
/** Mỗi đợt một tới ba bên cùng hỏi, chọn một bên thì các bên kia rút */
export function dotBien(g: Game, k: string) { const n = 1 + rint(bienLv(g) > 1 ? 3 : 2, g.seed, k, 'n'); let c = 0; for (let i = 0; i < n; i++) if (signOffer(g, k + i)) c++; return c; }
export function acceptSign(g: Game, o: Offer, t: { price: number; lit: boolean; off: number }): 'ok' | 'no' {
  if (bienNow(g)) return 'no'; const v = o.price * (1.04 + rnd(g.seed, o.id, 'lim') * .16); if (t.price > v) { o.tries++; if (o.tries > 2) g.offers = g.offers.filter((x) => x !== o); return 'no'; }
  g.offers = g.offers.filter((x) => x.kind !== 'sign'); treo(g, o.model, t.price, o.months, t.off); return 'ok';
}
/** Treo biển: thu ngay phần tháng này, từ tháng sau tự có hoá đơn mùng 1 */
export function treo(g: Game, partner: string, price: number, months: number, off = 23): SignCon {
  const d = today(g), lv = bienLv(g), c: SignCon = { id: nid(g, 'b'), spot: BIEN, partner, price, start: d, end: addMonths(d, months), off, payer: 'ho', excl: false, lit: lv >= 3, st: 'active', lv }; g.signs.push(c); g.flags.bienmoi = d;
  const amt = prorate(price, d), i = issue(g, { con: c.id, who: partner, at: 'bien-' + BIEN, ym: ym(d), kind: 'bien', label: `Biển ${partnerName(partner)}`, amt, due: d }); if (i) receive(g, i, amt, 'ký hợp đồng'); bust(); return c;
}
export function endSign(g: Game, s: SignCon, why: string) { if (s.st !== 'active') return; s.st = 'ended'; const d = today(g), v = g.inv.find((i) => i.con === s.id && i.ym === ym(d) && i.st === 'paid'), a = ymd(d), n = dim(a.y, a.m); if (v && a.d > 1) post(g, 'bien', -Math.round((v.amt * (n - a.d + 1)) / n), `Hoàn tiền biển (${why})`, { at: 'bien-' + s.spot }); for (const i of g.inv) if (i.con === s.id && i.st === 'open') { i.amt = i.paid; i.st = 'paid'; } bust(); }

/* ---------- KHÁCH NGHĨ GÌ ---------- */
const MEDEM = new Set(['n', 'e']);
/** Chỗ treo gần phòng nào: cấp thấp đứng trước cổng, màn LED ngang tầng trệt và tầng 2 bên trái, màn hình cấp 5 bên phải */
export function ganBien(g: Game, s: SignCon, u: Unit): number { const lv = s.lv ?? 2, ben = lv === 5 ? u.c + u.w >= g.b.cols : u.c === 0, f = lv >= 4 ? Math.min(Math.abs(u.f - 1), Math.abs(u.f)) : u.f, k = f === 0 ? (ben ? 1.25 : 1) : f === 1 ? (ben ? .95 : .75) : f < 4 ? .5 : .3; return k * (s.ne ? .5 : 1); }
/** Mức ảnh hưởng đang duy trì của biển tới một khách, trong khoảng -8 tới 6. Không cộng dồn theo tháng. */
export function bienSat(g: Game, h: HH, s = bienNow(g), u = U(g, conH(g, h.id)?.u ?? '')): number {
  if (!s || !u) return 0; const p = partnerOf(s.partner), P = g.people[h.mem[0]], lv = s.lv ?? 1, rem = (u.fin.decor?.t ?? 0) >= 3, gan = ganBien(g, s, u), doi = h.mem.length > 1 && ['doi', 'vochong', 'moicuoi'].includes(h.type), chia = Object.values(g.soc?.p ?? {}).some((x) => (h.mem.includes(x.a) || h.mem.includes(x.b)) && x.ex && today(g) - x.ex < 120); let v = p.sat;
  if (p.g === 'com' && P.shift === 's') v += 2; if (p.g === 'thu') v += h.pet ? 3 : 0; if (p.g === 'gym' && (h.hobby === 'tap' || /gym|thể|giao hàng/.test(P.job))) v += 3; if (p.g === 'cuoi') v += chia ? -6 : doi ? 1 : 0; if (p.g === 'lyhon' && doi) v -= 2; if (p.g === 'hoc' && P.shift === 's') v += 2; if (p.g === 'be' && h.tags.includes('kid')) v += 2; if (p.g === 'xe' && h.bikes) v += 1; if (['trasua', 'phim'].includes(p.g) && P.age === 'young') v += 1; if (p.g === 'cafe' && (P.shift === 'n' || P.shift === 'f')) v += 1;
  if (p.nhay) v -= h.taste === 'riengtu' ? 2 : 0; if (lv === 1 && h.max > 4.8e6) v -= 1.5; v *= gan; if (v < 0) v *= (P.trait === 'haypha' ? .3 : 1) * (rem ? .8 : 1);
  const sang = BIENLV[lv - 1].sang; if (sang && s.off > 22 && gan > .7) v -= sang * (s.off > 26 ? 1.5 : 1) * gan * (rem ? .35 : 1) * (MEDEM.has(P.shift) ? .3 : ['yentinh', 'matlanh'].includes(h.taste) || P.age === 'old' ? 1.4 : 1) * (hasSys(g, 'chansang') ? .4 : 1) * (hasSys(g, 'hengio') ? .15 : 1); if (s.rach) v *= .6; return Math.round(clamp(v, -8, 6) * 2) / 2;
}
/** Mức chung dự kiến cho cả nhà nếu treo biển này */
export function doanSat(g: Game, partner: string, off = 23): number { const s: SignCon = { id: 'thu', spot: BIEN, partner, price: 0, start: 0, end: 0, off, payer: 'ho', excl: false, lit: bienLv(g) >= 3, st: 'active', lv: bienLv(g) }, L = living(g); return L.length ? Math.round((L.reduce((q, h) => q + bienSat(g, h, s), 0) / L.length) * 2) / 2 : partnerOf(partner).sat; }
/** Khách đi coi phòng cũng nhìn thấy biển: xê dịch nhu cầu tối đa 5% */
export const bienCau = (g: Game) => { const s = bienNow(g); if (!s) return 1; const p = partnerOf(s.partner); return clamp(1 + p.sat * .008, .95, 1.05) * (s.partner === 'disau' ? .8 : 1); };
/** Quyền lợi tự chạy theo biển đang treo */
export const bienPerk = (g: Game, id: string) => bienNow(g)?.partner === id;
export function bienThang(g: Game) { const s = bienNow(g); if (!s) return; if (s.partner === 'songmanh') post(g, 'vanhanh', 300_000, 'Nhà mạng Sóng Mạnh bớt tiền mạng', { at: 'bien-' + BIEN }); const k: Record<string, number> = { comma: .012, giat: .006, doichua: .01, vietmart: .012, sieuthi: .006, banhmi: .004 }; if (k[s.partner]) for (const h of living(g)) h.buf += h.inc * k[s.partner]; }
export { DISAU, partnerOf, nextFirst };
