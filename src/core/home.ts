import { bienCau, bienSat } from './bien';
import { bvNow, phiCau, phiSat } from './guixe';
import { coNv } from './nv';
import { hongSat } from './hong';
import { songSat } from './song';
import type { Attr, Attrs, Game, HH, RoomCon, Unit } from './types';
import { ATTRS, CTX, HABIT, TASTE } from '../content/people';
import { GAC, DEC, FAC, FINISH, FLOOR, ROOF, SHOP, SIGNSPOT, SLOT, slotsOf, SYSM, theoRong, TPL, INC, SYSV, THUTIEN } from '../content/house';
import { clamp } from './rng';
import { today } from './money';
import { addMonths, firstOf } from './cal';

export const uid = (f: number, c: number) => `${f + 1}${String(c + 1).padStart(2, '0')}`;
export const U = (g: Game, id: string) => g.b.units.find((u) => u.id === id);
export const conOf = (g: Game, u: string) => g.con.find((c) => c.st === 'active' && c.u === u);
export const conH = (g: Game, h: string) => g.con.find((c) => c.st === 'active' && c.h === h);
export const homes = (g: Game) => g.b.units.filter((u) => u.st === 'home');
export const vacant = (g: Game) => homes(g).filter((u) => !conOf(g, u.id));
export const living = (g: Game) => g.con.filter((c) => c.st === 'active').map((c) => g.hhs[c.h]);
export const hasSys = (g: Game, s: string) => !!g.b.sys[s];
/** Đã có món này, dù là thiết bị chung, đồ ở sảnh hay món trên mái */
export const owns = (g: Game, id: string) => hasSys(g, id) || g.b.dec.includes(id) || g.b.roof.some((r) => r.id === id);
/** Bậc đang có của một dãy, 0 là chưa có gì */
export const rank = (g: Game, ids: string[]) => { for (let i = ids.length; i > 0; i--) if (owns(g, ids[i - 1])) return i; return 0; };
/** Tiền thu thêm mỗi tháng của một bậc trên */
export const incOf = (g: Game, id: string) => { const x = INC[id]; return !x ? 0 : x[0] * (x[1] === 'deu' ? 1 : x[1] === 'nguoi' ? Math.min(1.6, .35 + residents(g) / 22) : .5 + CTX[g.ctx].foot * (1 + g.foot / 150) * .5); };
export const lift = (g: Game) => (hasSys(g, 'thangmay2') ? 2 : hasSys(g, 'thangmay1') ? 1 : 0);
/** ô (tầng, cột) thuộc căn nào */
export const cellUnit = (g: Game, f: number, c: number) => g.b.units.find((u) => f >= u.f && f < u.f + u.h && c >= u.c && c < u.c + u.w);
export const jobOn = (g: Game, u: string) => g.jobs.find((j) => j.units.includes(u));
export const residents = (g: Game) => living(g).reduce((s, h) => s + h.mem.length, 0);
export const bikesNow = (g: Game) => living(g).reduce((s, h) => s + h.bikes, 0);
/** Bãi xe năm bậc: sân đất có sẵn, rồi bốn lần nâng cấp */
export const BAI = ['baixe1', 'baixe2', 'baixe3', 'baixe4'], CHOXE = [6, 12, 20, 36, 60];
export const baiLv = (g: Game) => rank(g, BAI) + 1;
export const bikeCap = (g: Game) => CHOXE[baiLv(g) - 1];
export const kwUse = (g: Game) => { let k = 0; for (const u of g.b.units) for (const [s, f] of Object.entries(u.fin)) k += SLOT[s]?.t[f.t - 1]?.kw ?? 0; for (const s of Object.keys(g.b.sys)) k += Math.max(0, SYSM[s].kw); return k * .55; };
export const kwCap = (g: Game) => 8 + Object.keys(g.b.sys).reduce((s, k) => s + Math.max(0, -SYSM[k].kw), 0) + (g.b.roof.some((r) => r.id === 'dienmt') ? 30 : 0);

type Fx = Partial<Record<Attr, number>>;
export interface Tag { id: string; n: string; fx: Fx; good: boolean }
/** Đặc điểm vị trí, tính lại từ kiến trúc hiện tại nên phòng góc có thể hết là phòng góc. */
export function posTags(g: Game, u: Unit): Tag[] {
  const t: Tag[] = [], b = g.b, add = (id: string, n: string, good: boolean, fx: Fx) => t.push({ id, n, good, fx });
  const real = (c: number) => { const x = cellUnit(g, u.f, c); return x && x.st !== 'frame'; };
  const L = u.c === 0, R = u.c + u.w >= b.cols, topF = u.f + u.h >= b.floors;
  const roofed = b.roof.filter((r) => r.c >= u.c - 1 && r.c < u.c + u.w);
  if (!real(u.c + u.w) || R) add('goc', 'Phòng góc', true, { quiet: 6, light: 4 });
  if (R) add('cuoi', 'Cuối hành lang', true, { quiet: 4, wc: 2 });
  if (L) add('thang', 'Sát cầu thang', false, { quiet: -5, social: 3 });
  if (L && lift(g)) add('lift', 'Gần thang máy', true, { safe: 2, park: 2 });
  if (R) add('tay', 'Nắng chiều', false, { cool: -7, light: 4 }); if (L) add('dong', 'Nắng sớm', true, { light: 6 });
  if (topF) { const cachn = hasSys(g, 'maicach') || hasSys(g, 'maixanh'); add('mai', cachn ? 'Dưới mái mát' : 'Dưới mái nóng', cachn, { cool: cachn ? 1 : -11 }); if (roofed.some((r) => ['vuonrau', 'vuonhoa', 'nhakinh'].includes(r.id))) add('vuon', 'Sát vườn mái', true, { green: 9 }); }
  if (u.f === 0) add('duong', 'Nghe tiếng xe', false, { quiet: -6 });
  if (u.f <= 1) add('san', 'Nhìn xuống sân', true, { social: 3, green: 2 });
  if (u.f >= 5) add('pho', 'Ngắm thành phố', true, { light: 4 + ((u.fin.reno?.t ?? 0) >= 4 ? 9 : 0) });
  if (u.w >= 2 && (R || L)) add('thoang', 'Hai mặt thoáng', true, { cool: 7 });
  if ((u.fin.reno?.t ?? 0) <= 1 && !L && !R) add('toi', 'Khuất nắng', false, { light: -9, cool: 3 });
  const food = g.stalls.filter((s) => s.st === 'active' && SHOP[s.model].food);
  if (food.length && u.f <= 1) { const n = Math.min(12, food.reduce((s, x) => s + SHOP[x.model].noise, 0)); add('an', 'Gần hàng ăn', true, { kitchen: 7, quiet: -n * .7, clean: -Math.min(8, food.reduce((s, x) => s + SHOP[x.model].smell, 0)) * (hasSys(g, 'gomrac') ? .4 : 1) }); }
  for (const c of [u.c - 1, u.c + u.w]) { const x = cellUnit(g, u.f, c); if (x?.st === 'fac' && FAC[x.k].noise >= 3) add('on' + c, `Sát ${FAC[x.k].n.replace('Phòng ', 'phòng ')}`, false, { quiet: -FAC[x.k].noise * 1.6 }); if (x?.st === 'build') add('bui', 'Cạnh công trình', false, { quiet: -11, clean: -8 }); }
  if (u.f >= 2 && !lift(g)) add('leo', 'Leo bộ mỏi chân', false, { safe: -4 * (u.f - 1), social: -2 * (u.f - 1), store: -2 * (u.f - 1) });
  const rn = u.fin.reno?.t ?? 0, cl = u.fin.cool?.t ?? 0; for (const x of t) { if (rn >= 3 && (x.fx.quiet ?? 0) < 0) x.fx.quiet = x.fx.quiet! * [.75, .5, .25][rn - 3]; if (cl && (x.fx.cool ?? 0) < 0) x.fx.cool = x.fx.cool! * (cl >= 3 ? .15 : 1 - cl * .17); }
  return t;
}
export interface Inter { id: string; n: string; attr: Attr; a: number; why: string; fix: string }
/** Tương tác chéo giữa hạng mục, hàng quán, biển và phòng. */
export function interactions(g: Game, u: Unit): Inter[] {
  const o: Inter[] = [], t = (s: string) => u.fin[s]?.t ?? 0, add = (id: string, n: string, attr: Attr, a: number, why: string, fix: string) => o.push({ id, n, attr, a, why, fix });
  const over = kwUse(g) - kwCap(g); if (over > 0 && t('cool') >= 3) add('taidien', 'Quá tải điện', 'cool', -Math.min(22, 8 + over * 2), 'Máy lạnh nhảy cầu dao giờ cao điểm.', 'Nâng tải điện');
  if (t('cool') >= 3 && t('reno') >= 5 && t('decor') < 3) add('kinhnong', 'Kính hứng nắng', 'cool', -6, 'Cửa kính lớn không rèm làm máy lạnh đuối.', 'Nâng trang trí lên cấp 3 để có rèm');
  const signs = g.signs.filter((s) => s.st === 'active' && s.lit && s.spot !== 'bien'); for (const s of signs) { const sp = SIGNSPOT.find((x) => x.id === s.spot)!; if (Math.abs(sp.f - u.f) < 1 && s.off > 22) { let a = -4 * sp.bright; if (hasSys(g, 'hengio')) a *= .15; if (hasSys(g, 'chansang')) a *= .4; if (t('decor') >= 3) a *= .4; add('biensang', 'Biển sáng khuya', 'quiet', Math.round(a), 'Đèn biển rọi qua cửa sổ.', 'Hẹn giờ, tấm chắn hoặc rèm cản sáng'); } }
  if (t('kit') >= 1 && t('kit') < 4 && t('reno') <= 1) add('amkhoi', 'Khói bếp quẩn', 'clean', -7, 'Có bếp mà phòng bí.', 'Cải tạo phòng hoặc bếp có hút mùi');
  if (t('wc') >= 4 && kwUse(g) > kwCap(g)) add('nuocnguoi', 'Nước nóng chập chờn', 'wc', -7, 'Máy nước nóng thiếu điện.', 'Nâng tải điện');
  if (bikesNow(g) > bikeCap(g)) add('chenxe', 'Chen chỗ xe', 'park', -Math.min(26, 6 + (bikesNow(g) - bikeCap(g)) * 4), 'Xe nhiều hơn chỗ, sáng phải dắt giùm nhau.', 'Nâng bãi xe');
  if (hasSys(g, 'hanhcay') && !hasSys(g, 'thoatnuoc') && u.f === 0) add('muoi', 'Muỗi sân', 'clean', -4, 'Cây nhiều mà nước đọng.', 'Cống thoát nước sân');
  if (t('decor') >= 4 && (u.c === 0 || u.f + u.h >= g.b.floors)) add('goccay', 'Góc cây trọn vẹn', 'green', 8, 'Nhiều cây lại đủ nắng.', ''); if (t('desk') >= 4 && hasSys(g, 'router')) add('goclam', 'Góc làm chuẩn', 'desk', 6, 'Bàn tốt đi với mạng tốt.', '');
  if (g.b.roof.some((r) => r.id === 'cafe') && u.f + u.h >= g.b.floors) add('cafetren', 'Quán ngay trên đầu', 'quiet', -7, 'Tiếng ghế kéo trên mái.', 'Cách âm'); if (g.town.includes('site')) add('congtruong', 'Công trường đầu hẻm', 'quiet', u.f < 3 ? -8 : -4, 'Đang đào đường.', 'Cách âm hoặc chờ xong'); if (g.town.includes('metro2')) add('metro', 'Gần ga metro', 'park', 10, 'Bớt phải đi xe.', '');
  return o;
}
let memoKey = '', memo: Record<string, Attrs> = {};
export function bust() { memoKey = ''; }
export function attrs(g: Game, u: Unit): Attrs {
  const key = `${g.id}|${g.tick}|${g.nid}`; if (key !== memoKey) { memoKey = key; memo = {}; } if (memo[u.id]) return memo[u.id];
  const a = Object.fromEntries(ATTRS.map((k) => [k, 28])) as Attrs, add = (fx: Fx, k = 1) => { for (const x in fx) a[x as Attr] += fx[x as Attr]! * k; };
  add(TPL[u.k]?.fx ?? {}); add(FLOOR[u.f].fx);
  for (const [s, f] of Object.entries(u.fin)) if (f.t > 0 && SLOT[s]) add(SLOT[s].t[f.t - 1].fx, f.b ? 0 : 1 - f.w / 260);
  for (const s of Object.keys(g.b.sys)) add(SYSM[s].fx); for (const x of posTags(g, u)) add(x.fx); for (const x of interactions(g, u)) a[x.attr] += x.a;
  // đồ vui, sân thượng, tiện ích: cộng có trần để không chồng vô hạn
  const c: Fx = {}, cap = (fx: Fx, k = 1) => { for (const x in fx) c[x as Attr] = (c[x as Attr] ?? 0) + fx[x as Attr]! * k; };
  for (const d of g.b.dec) cap(DEC[d].fx, .7); for (const r of g.b.roof) cap(ROOF[r.id].fx, .8); for (const x of g.b.units) if (x.st === 'fac') cap(FAC[x.k].fx, (x.paid ? .8 : 1) * (x.f === 2 ? 1.1 : 1));
  for (const k in c) a[k as Attr] += c[k as Attr]! > 0 ? 34 * (1 - Math.exp(-c[k as Attr]! / 30)) : c[k as Attr]!;
  for (const m of g.mods) if (m.until > today(g)) a[m.attr] += m.a; if (u.st === 'leak') a.dry = 0;
  for (const h of living(g)) if (h) { const hb = HABIT[g.people[h.mem[0]]?.habit]; const uu = conH(g, h.id)?.u; if (hb && uu && uu !== u.id) { const x = U(g, uu); if (x && x.f === u.f && Math.abs(x.c - u.c) <= Math.max(x.w, u.w)) for (const [k, v] of hb.fx) a[k] += v; } }
  for (const k of ATTRS) a[k] = clamp(a[k]); return (memo[u.id] = a);
}
export function fit(a: Attrs, taste: string) { const w = TASTE[taste].w; let s = 0, n = 0; for (const k in w) { s += a[k as Attr] * w[k as Attr]!; n += w[k as Attr]!; } return s / n; }
/** 0..11, mức hoàn thiện suy ra từ cấp các hạng mục */
export function finish(u: Unit) { const L = slotsOf(u.k); let s = 0; for (const x of L) { const t = u.fin[x.id]; if (t && !t.b) s += t.t * (1 - t.w / 400); } return Math.min(11, Math.round((s / (L.length * 5)) * 11)); }
export const finName = (u: Unit) => FINISH[finish(u)];
export const tierValue = (u: Unit) => slotsOf(u.k).reduce((s, x) => { const f = u.fin[x.id]; return s + (f?.t ? x.t[f.t - 1].v * theoRong(x.id, u.w) * (f.b ? .3 : 1 - f.w / 500) : 0); }, 0);
/** Gác lửng: thêm chỗ ngủ trên cao, ở thêm được một người, giá thuê tăng 15 tới 50% tuỳ bậc */
export const gacTang = (u: Unit) => (u.gac ? GAC[u.gac - 1].tang : 0);
export const capO = (u: Unit) => (TPL[u.k]?.cap ?? 0) + (u.gac ? 1 : 0), /** Diện tích cố định, nâng cấp gì cũng không đổi */ dienTich = (u: Unit) => (u.k === 'canho' ? 45 : 20);
/** Phòng thường chưa có gác, hai người trở lên thấy chật */
export const thieuGac = (u: Unit) => u.k === 'tro' && !u.gac;
export const segment = (u: Unit): 'dan' | 'cap' | 'ghep' => (tierValue(u) > (u.k === 'canho' ? 5.5e6 : 2.6e6) ? 'cap' : u.k === 'canho' ? 'ghep' : 'dan');
/** Giá hợp lý, làm tròn 50 ngàn */
export const market = (g: Game, u: Unit) => Math.round(marketRaw(g, u) / 50_000) * 50_000;
/** Giá hợp lý: chỉ theo loại phòng, từng món đã nâng trong phòng và gác lửng. Đồ dùng chung tính riêng ở Tiện ích. Hàm này chưa làm tròn. */
export const marketRaw = (g: Game, u: Unit): number => { const t = TPL[u.k]; return t ? (t.rent + tierValue(u)) * CTX[g.ctx].price * (1 + gacTang(u)) : 0; };
const r10 = (x: number) => Math.round(x / 1e4) * 1e4;
/** Một món dùng chung thu của mỗi nhà đang ở bao nhiêu một tháng, tròn 10 ngàn. Nhu cầu cơ bản thì không thu */
export const tiMon = (g: Game, id: string) => (THUTIEN.includes(id) ? Math.max(1e4, r10(SYSV[id] * CTX[g.ctx].price * 1.8)) : 0);
/** Số nhà đang ở, tiện ích nhân theo số này */
export const nhaO = (g: Game) => homes(g).filter((u) => conOf(g, u.id)).length;
/** Thu của phòng nào: thang máy từ tầng 3 trở lên, mạng là cả nhà */
export const tiCho = (id: string, u: Unit) => !id.startsWith('thangmay') || u.f >= 2;
/** Căn hộ đóng gấp 1,4 lần phòng thường */
const heO = (u: Unit) => (u.w > 1 ? 1.4 : 1), coO = (g: Game) => homes(g).filter((u) => conOf(g, u.id)), tong = (L: Unit[]) => L.reduce((s, u) => s + heO(u), 0);
/** Một món thu mỗi tháng bao nhiêu: máy giặt theo số người ở và có mức trần, món khác theo từng nhà dùng được */
export const tiThang = (g: Game, id: string) => (INC[id]?.[1] === 'nguoi' ? r10(incOf(g, id)) : tiMon(g, id) * tong(coO(g).filter((u) => tiCho(id, u))));
/** Tiện ích một phòng đóng mỗi tháng, chưa kể máy giặt */
export const tiNha = (g: Game, u: Unit) => Object.keys(g.b.sys).reduce((s, k) => s + (tiCho(k, u) ? tiMon(g, k) : 0), 0) * heO(u);
/** Cả mục Tiện ích mỗi tháng */
export const tienIchThang = (g: Game) => Math.round(Object.keys(g.b.sys).reduce((s, k) => s + (INC[k] && INC[k][1] !== 'nguoi' ? 0 : tiThang(g, k)), 0));
/** Tính thử với hạng mục khác mà không đụng vào phòng thật */
export function withFin<T>(u: Unit, fin: Unit['fin'], fn: () => T): T { const old = u.fin; u.fin = fin; bust(); try { return fn(); } finally { u.fin = old; bust(); } }
/** mức hút khách theo giá: 1 là đúng giá */
export function interest(g: Game, u: Unit, price = market(g, u)) { const m = market(g, u) || 1, seg = g.mk[segment(u)] / 100; return clamp(Math.exp(-(price / m - 1) * 4.2) * seg * CTX[g.ctx].dem * (.75 + g.rep / 200) * (110 / (60 + g.mk.riv * .5)) * bienCau(g) * phiCau(g), .02, 2.4); }
export const interestName = (x: number) => (x > 1.5 ? 'Rất cao' : x > 1.05 ? 'Cao' : x > .65 ? 'Trung bình' : x > .35 ? 'Thấp' : 'Rất thấp');
/** Ghìm từng lý do: lệch ít thì tính gần đủ, lệch nhiều thì chậm dần, không lý do nào một mình cộng hay trừ quá 12 điểm */
const ghim = (x: number) => (x < 0 ? -12 * (1 - Math.exp(x / 12)) : 12 * (1 - Math.exp(-x / 12)));
/** Lời khen cộng tối đa chừng này, lời chê trừ tối đa chừng này, tính từ mức thường 60 */
const THUOC = 40;
const HANG = ['hang1', 'hang2', 'hang3', 'hang4', 'hang5'];
/** Khu nhận hàng từng bậc cộng mấy điểm hài lòng. Sức chứa chỉ để vẽ, không giới hạn gì. */
export const HANGSAT = [0, 1, 2, 3.5, 5, 6.5];
/** Bếp chung ở sảnh, từng bậc cộng mấy điểm hài lòng. Người mê nấu ăn thích gấp rưỡi */
export const BEP = ['bep1', 'bep2', 'bep3', 'bep4', 'bep5'], BEPSAT = [0, 1, 2, 3, 4, 5], /** đủ cho bao nhiêu người */ BEPCHUA = [0, 12, 22, 34, 48, 70];
/** Món chung lo nổi bao nhiêu phần số người đang ở. Bếp chung thì không kể nhà ở căn hộ vì họ có bếp riêng */
export const ganh = (g: Game, chua: number, bep = false) => Math.min(1, chua / Math.max(1, g.con.reduce((s, c) => s + (c.st !== 'active' || (bep && U(g, c.u)?.k === 'canho') ? 0 : g.hhs[c.h].mem.length), 0)));
/** Sảnh đẹp từng bậc cộng mấy điểm hài lòng */
const SANH = ['sanhdep', 'sanhdep2', 'sanhdep3'], SANHSAT = [0, .8, 1.8, 3];
/** Thoát nước tốt thì cả nhà đỡ lo mưa ngập */
const THOAT = ['thoatnuoc', 'thoat2', 'thoat3', 'thoat4', 'thoat5'], NGAPSAT = [0, 1, 1.8, 2.6, 3.3, 4];
/** Độ hài lòng đích và ba lý do nổi bật */
export function mood(g: Game, h: HH, c: RoomCon) {
  const u = U(g, c.u)!, a = attrs(g, u), d = today(g), rent = rentNow(g, c), m = market(g, u); const why: [number, string][] = [], parts: [string, number][] = [];
  let s = 60.2 - Math.min(7, (d - h.since) / 110); const w = TASTE[h.taste].w; let wn = 0; for (const k in w) wn += w[k as Attr]!; parts.push(['quen', -Math.min(7, (d - h.since) / 110)]);
  for (const k in w) { const v = a[k as Attr]; const q = ghim((.82 * w[k as Attr]! * (v - 60)) / wn); s += q; parts.push([(v < 60 ? '' : '+') + k, q]); if (v < 34) why.push([(v - 40) * w[k as Attr]!, k]); else if (v > 64) why.push([(v - 60) * w[k as Attr]! * .6, '+' + k]); }
  const pr = clamp(((m - rent) / m) * 60, -14, 10); s += pr; parts.push([pr < 0 ? 'gia' : '+gia', pr]); if (pr < -8) why.push([pr * 4, 'gia']); if (pr > 8) why.push([pr * 3, '+gia']);
  for (const x of h.mods) if (x.until > d) { const n = (x.a > 0 ? '+' : '') + '~' + x.why, o = parts.find((q) => q[0] === n); if (o) o[1] += x.a; else parts.push([n, x.a]); if (Math.abs(x.a) >= 5) why.push([x.a * 5, (x.a > 0 ? '+' : '') + '~' + x.why]); }
  // chuyện trong hẻm: mỗi chuyện tối đa 12, cộng hết lại khen hay chê cũng không quá 14
  { const L = parts.filter((p) => p[0].includes('~')); for (const p of L) p[1] = clamp(p[1], -12, 12); for (const dau of [1, -1]) { const N = L.filter((p) => p[1] * dau > 0), t = N.reduce((q, p) => q + p[1] * dau, 0); if (t > 14) for (const p of N) p[1] *= 14 / t; } for (const p of L) s += p[1]; }
  const bi = bienSat(g, h), ho = hongSat(g, h); if (bi) { s += bi; parts.push([bi < 0 ? 'bien' : '+bien', bi]); if (Math.abs(bi) > 3) why.push([bi * 5, bi < 0 ? 'bien' : '+bien']); } if (ho) { s += ho; parts.push(['hong', ho]); why.push([ho * 6, 'hong']); }
  for (const [k, v] of songSat(g, h)) { s += v; parts.push([(v < 0 ? 'd_' : '+d_') + k, v]); if (Math.abs(v) >= 2) why.push([v * 6, (v < 0 ? 'd_' : '+d_') + k]); }
  if (g.pol.dienCao || d - (g.flags.dienD ?? -99) < 30) { s -= 5; parts.push(['dien', -5]); why.push([-24, 'dien']); }
  if (coNv(g, 'don')) { s += 5; parts.push(['+~nhà sạch, có người lau dọn', 5]); }
  const bv = h.bikes ? bvNow(g).vui : 0; if (bv) { s += bv; parts.push(['+~bãi xe có người trông', bv]); }
  const px = phiSat(g, h); if (px) { s += px; parts.push([px > 0 ? '+~gửi xe miễn phí' : 'phixe', px]); if (px < -2) why.push([px * 5, 'phixe']); }
  const nh = HANGSAT[rank(g, HANG)] * (h.taste === 'nhieudo' || h.mem.length > 2 ? 1.5 : 1); if (nh) { s += nh; parts.push(['+~chỗ nhận hàng tiện', nh]); }
  const nb = BEPSAT[rank(g, BEP)] * ganh(g, BEPCHUA[rank(g, BEP)], true) * (u.k === 'canho' ? .2 : 1) * (h.taste === 'bepnuc' || h.hobby === 'bep' ? 1.5 : 1); if (nb) { s += nb; parts.push(['+~có bếp chung', nb]); }
  const nt = NGAPSAT[rank(g, THOAT)]; if (nt) { s += nt; parts.push(['+~sảnh khỏi lo ngập', nt]); }
  const ns = SANHSAT[rank(g, SANH)]; if (ns) { s += ns; parts.push(['+~sảnh sạch đẹp', ns]); } if (g.b.sys.so3) { s += 1; parts.push(['+~đóng tiền trên điện thoại', 1]); }
  const fr = Object.values(h.rel).reduce((q, v) => q + (v > 40 ? 2 : v < -20 ? -2 : 0), 0); s += clamp(fr, -8, 9); parts.push([fr < 0 ? 'ghet' : '+than', clamp(fr, -8, 9)]);
  { const q = !u.gac ? 0 : h.mem.length > 1 ? 3 + u.gac : u.gac - 1; if (q) { s += q; parts.push(['+~có gác rộng rãi', q]); } } if (h.mem.length > capO(u)) { s -= 9; parts.push(['chat', -9]); why.push([-60, 'chat']); } if (h.pet && !g.pol.pet) { s -= 7; parts.push(['thu', -7]); why.push([-50, 'thu']); }
  // khen và chê ghìm chung một thước: càng nhiều lý do cùng phía thì mỗi lý do càng nhẹ, nên điểm không dồn về 0 hay 100
  for (const dau of [1, -1]) { const N = parts.filter((p) => p[1] * dau > 0), t = N.reduce((q, p) => q + p[1] * dau, 0); if (t > 0) { const k = (THUOC * (1 - Math.exp(-t / THUOC))) / t; for (const p of N) p[1] *= k; } }
  s = 60 + parts.reduce((q, p) => q + p[1], 0); return { s: clamp(s), parts, why: why.sort((x, y) => Math.abs(y[0]) - Math.abs(x[0])).slice(0, 3).map((x) => x[1]) };
}
/** Tháng này điểm hài lòng thay đổi ra sao: đầu tháng, bây giờ, dự kiến cuối tháng, và từng lý do. Mức thường là 60, cộng trừ các lý do ra mức khách đang tiến tới. */
export function satMonth(g: Game, h: HH, c: RoomCon) {
  const M = mood(g, h, c), d = today(g), left = addMonths(firstOf(d), 1) - d, from = Math.round(h.s0 ?? h.sat), now = Math.round(h.sat), end = Math.round(h.sat + (M.s - h.sat) * (1 - .89 ** left)); const P = M.parts.map(([k, v]) => [k, Math.round(v)] as [string, number]).filter((x) => x[1]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  return { from, now, end, d: end - from, to: Math.round(M.s), up: P.filter((x) => x[1] > 0), down: P.filter((x) => x[1] < 0) };
}
export const rentNow = (g: Game, c: RoomCon) => { const d = today(g); return Math.round(c.cut && c.cut.until > d ? c.rent * (1 - c.cut.pct / 100) : c.rent); };
