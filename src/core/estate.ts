import type { Fin, Game, Job, Offer, SignCon, StallCon, Unit, Vendor } from './types';
import { heChi, heDong } from './suchut';
import { GAC, DEC, FAC, PITCH, ROOF, SHOP, SHOPS, SLOT, slotsOf, SYSM, theoRong, TPL, FACV, CHAINS, ICHLOI, INC, THUTIEN, type Chain } from '../content/house';
import { CTX, NAMES } from '../content/people';
import { SEASON } from '../content/biz';
import { clamp, pick, rint, rnd, weighted } from './rng';
import { addMonths, dim, fmtDay, season, ym, ymd } from './cal';
import { issue, nid, post, short, today, traDon } from './money';
import { bay, dvGia, dvLuot, dvThang, isDv } from './sanh';
import { endSign } from './bien';
import { ACHAIN } from './anninh';
import { BV } from './guixe';
import { tromPc } from '../content/trom';
import { chayPc, phatChay } from './chay';
import { hetNgap, thayMon } from './hong';
import { NGAP } from './ngap';
import { bikeCap, bikesNow, bust, cellUnit, conOf, hasSys, homes, incOf, jobOn, owns, rank, kwCap, kwUse, lift, living, market, marketRaw, tiCho, tiMon, tiNha, tiThang, residents, U, uid, vacant, withFin } from './home';

/* ---------- PHÒNG ---------- */
/** Phòng mới: cải tạo và nhà vệ sinh luôn có cấp 1, căn hộ có sẵn phòng khách và bếp cấp 1 */
export function freshFin(k: string): Record<string, Fin> { const f: Record<string, Fin> = {}; for (const s of slotsOf(k)) if (s.min) f[s.id] = { t: s.min, w: 0 }; f.bed = { t: 1, w: 0 }; return f; }
export function mkUnit(g: Game, f: number, c: number, k: string, st: Unit['st'] = 'home'): Unit { const t = TPL[k], u: Unit = { id: uid(f, c), f, c, w: t?.w ?? 1, h: t?.h ?? 1, k, st, fin: st === 'home' ? freshFin(k) : {}, vac: today(g), next: today(g) + 2 + rint(14, g.seed, f, c, 'nx'), q: 0, hist: [] }; return u; }
export const canTouch = (g: Game, u: Unit) => !conOf(g, u.id) && !jobOn(g, u.id) && u.st !== 'build' && !g.stalls.some((s) => s.st === 'active' && s.spot === u.id);
export interface Opt { k: string; n: string; kind: 'tpl' | 'split' | 'merge'; cost: number; days: number; ids: string[]; f: number; c: number; w: number; h: number; no?: string; back?: number }
const val = (s: string, t: number) => (t ? SLOT[s].t[t - 1].cost : 0);
/** Phòng trống liền kề có thể gộp thành căn hộ */
export function mergeWith(g: Game, u: Unit): Unit[] { const ok = (x?: Unit) => !!x && x.st === 'home' && x.k === 'tro' && canTouch(g, x) && !g.guests.some((q) => q.unit === x.id && q.hold); return ok(u) ? [cellUnit(g, u.f, u.c - 1), cellUnit(g, u.f, u.c + 1)].filter((x): x is Unit => ok(x)) : []; }
export const mergedFin = (a: Unit, b: Unit) => { const f = freshFin('canho'); for (const s of slotsOf('tro')) { const x = a.fin[s.id], y = b.fin[s.id], q = (x?.t ?? 0) >= (y?.t ?? 0) ? x : y; if (q?.t) f[s.id] = { ...q }; } return f; };
/** Đồ dư tính thu hồi 30%, trừ thẳng vào tiền cải tạo, có mức sàn nên gộp tách nhiều lần chỉ tốn thêm */
export function mergeOpt(g: Game, u: Unit, v: Unit): Opt { const a = u.c < v.c ? u : v, b = a === u ? v : u; let back = 0; for (const s of slotsOf('tro')) back += Math.min(val(s.id, a.fin[s.id]?.t ?? 0), val(s.id, b.fin[s.id]?.t ?? 0)) * .3; for (const q of [a, b]) if (q.gac) back += GAC[q.gac - 1].cost * .3; back = Math.min(26e6, Math.round(back / 1e5) * 1e5); void g; return { k: 'canho', n: 'Gộp thành căn hộ', kind: 'merge', cost: TPL.canho.cost - back, back, days: TPL.canho.days, ids: [a.id, b.id], f: a.f, c: a.c, w: 2, h: 1 }; }
/** Tách căn hộ: trả phí tách, hai phòng quay về phòng thường, món nào cũng cấp 2. Đồ xịn hơn được thu hồi một phần. */
export const PHITACH = 26e6, fin2 = () => { const f = freshFin('tro'); for (const s of slotsOf('tro')) f[s.id] = { t: 2, w: 0 }; return f; };
export function splitOpt(u: Unit): Opt { const back = Math.min(14e6, Math.round(((val('living', u.fin.living?.t ?? 1) + val('kit', u.fin.kit?.t ?? 1)) * .3) / 1e5) * 1e5); return { k: 'split', n: 'Tách thành hai phòng thường', kind: 'split', cost: PHITACH - back, back, days: 0, ids: [u.id], f: u.f, c: u.c, w: 2, h: 1 }; }
/** Gác lửng cho phòng thường: lên từng bậc một, có ngay, phòng đang có người vẫn làm được. Gác cũ thu lại một nửa. */
export const gacDuoc = (g: Game, u: Unit, t = 1) => u.k === 'tro' && u.st === 'home' && t <= GAC.length && t === (u.gac ?? 0) + 1 && !jobOn(g, u.id);
export const giaGac = (u: Unit, t: number) => Math.round((GAC[t - 1].cost - (u.gac ? GAC[u.gac - 1].cost * .5 : 0)) / 1e5) * 1e5;
/** Giá thuê tăng thêm nếu lên bậc gác này */
export const gacLoi = (g: Game, u: Unit, t = 1) => { const a = market(g, u), cu = u.gac; u.gac = t; const b = market(g, u); if (cu) u.gac = cu; else delete u.gac; return b - a; };
/** Tiền nâng và tiền phòng tăng của riêng một bậc gác */
export const buocGac = (g: Game, u: Unit, t: number) => { const a = t > 1 ? gacLoi(g, u, t - 1) : 0; return { gia: giaGac({ ...u, gac: t > 1 ? t - 1 : undefined } as Unit, t), loi: Math.max(0, gacLoi(g, u, t) - a) }; };
export function xayGac(g: Game, u: Unit, t = 1): boolean { if (!gacDuoc(g, u, t)) return false; const gia = giaGac(u, t), moi = !u.gac; if (g.cash < gia) return false; post(g, 'xay', -gia, `Gác bậc ${t} phòng ${u.id}`, { at: u.id }); u.gac = t; u.hist.push({ d: today(g), t: moi ? 'Xây gác lửng' : `Nâng gác lên bậc ${t}` }); const c = conOf(g, u.id), h = c && g.hhs[c.h]; if (h) h.mods.push({ a: moi ? 8 : 4, until: today(g) + 120, why: moi ? 'phòng có thêm gác' : 'gác đẹp hơn' }); g.flags.xong = today(g); bust(); return true; }
/** Đang gộp mà đổi ý: thợ dựng lại vách ngay, cũng tính phí tách */
export const gopDo = (g: Game, id: string) => g.jobs.find((j) => j.kind === 'merge' && j.units.includes(id));
export function huyGop(g: Game, id: string): boolean { const j = gopDo(g, id); if (!j || g.cash < PHITACH) return false; post(g, 'xay', -PHITACH, 'Phí tách phòng', { at: id, ref: j.id + 'h' }); g.jobs = g.jobs.filter((x) => x !== j); for (const i of j.units) { const u = U(g, i); if (!u) continue; u.st = 'home'; u.k = 'tro'; u.fin = fin2(); delete u.gac; u.vac = today(g); } bust(); return true; }
/** Khung trống, hoặc phòng tiện ích, mặt bằng của ván cũ: làm thành phòng trọ */
export function lamPhong(g: Game, u: Unit): Opt | undefined { if (u.st === 'home' || !canTouch(g, u) || u.w > 1 || u.st === 'leak' || (u.st === 'frame' && u.c >= MAXO)) return undefined; return { k: 'tro', n: 'Phòng trọ thường', kind: 'tpl', cost: Math.round((TPL.tro.cost * (1 + (g.mk.dat - 100) / 900)) / 1e5) * 1e5, days: TPL.tro.days, ids: [u.id], f: u.f, c: u.c, w: 1, h: 1 }; }
export const spend = (g: Game, cost: number) => g.cash >= cost;
/** Việc lớn cần ngày thi công, còn lại mua là có ngay */
export const CONG: Partial<Record<Job['kind'], number>> = { merge: 30, floor: 60 };
function enqueue(g: Game, j: Omit<Job, 'id' | 'left' | 'began'>): boolean {
  const cost = Math.round(j.cost / 1e4) * 1e4; if (!spend(g, cost) || coNguoi(g, j)) return false; const id = nid(g, 'j'), d = today(g);
  post(g, 'xay', -cost, j.n, { at: j.units[0] ?? 'nha', ref: id }); const days = CONG[j.kind] ?? 0, J: Job = { ...j, id, cost, days, left: days, began: d };
  if (days) { g.jobs.push(J); for (const i of j.units) { const u = U(g, i); if (u) u.st = 'build'; } bust(); } else { finishJob(g, J); g.flags.xong = d; } return true;
}
const coNguoi = (g: Game, j: { kind: Job['kind']; units: string[] }) => j.kind !== 'slot' && j.kind !== 'leak' && j.units.some((i) => conOf(g, i));
export function buildOpt(g: Game, o: Opt): boolean { if (o.no || !o.ids.every((i) => { const u = U(g, i); return u && canTouch(g, u); })) return false; return enqueue(g, { kind: o.kind === 'split' || o.kind === 'merge' ? o.kind : 'unit', units: o.ids, k: o.k, n: `${o.n} · ${o.ids.join('+')}`, v: { kind: o.kind, f: o.f, c: o.c, w: o.w, h: o.h }, cost: o.cost, days: o.days, crew: 'thuong' }); }
/** Mỗi tầng tối đa bốn phòng */
export const MAXO = 4;
/** Báo giá xây tầng, gộp luôn móng còn thiếu */
export function floorQuote(g: Game, mode: string) {
  const f = g.b.floors, c = MAXO; let cost = (18 + f * 9 + f * f * 3 + Math.max(0, f - 2) ** 3 * 1.5) * 1e6, days = 18 + f * 2; const notes: string[] = [], add: string[] = [];
  if (f + 1 >= 5 && !hasSys(g, 'mong')) add.push('mong'); if (f + 1 >= 8 && !hasSys(g, 'mong2')) add.push('mong2'); if (f + 1 >= 4) for (const s of ['bonnuoc', 'bomtang']) if (!hasSys(g, s)) add.push(s); { let cap = kwCap(g); const use = kwUse(g) * (f + 1) / f; for (const s of ['dien2', 'dien3', 'dien4']) if (!hasSys(g, s) && use > cap) { add.push(s); cap -= SYSM[s].kw; } } /* đang tự làm dở món nào thì không tính tiền lần hai */ for (const s of add.filter((q) => !g.jobs.some((j) => j.k === q))) { cost += SYSM[s].cost; days += Math.round(SYSM[s].days * .6); notes.push(SYSM[s].n.toLowerCase()); }
  let units: { k: string; c: number; st: Unit['st'] }[] = []; const fill = (k: string) => { const t = TPL[k]; units = []; let x = 0; for (; x + t.w <= c; x += t.w) units.push({ k, c: x, st: 'home' }); for (; x < c; x++) units.push({ k: 'tro', c: x, st: 'home' }); };
  if (mode === 'khung') for (let x = 0; x < c; x++) units.push({ k: '', c: x, st: 'frame' }); else if (mode === 'chep') { for (const u of g.b.units.filter((x) => x.f === f - 1 && x.h === 1)) units.push(u.st === 'home' ? { k: u.k, c: u.c, st: 'home' } : { k: 'tro', c: u.c, st: 'home' }); for (let x = 0; x < c; x++) if (!units.some((u) => x >= u.c && x < u.c + (TPL[u.k]?.w ?? 1))) units.push({ k: 'tro', c: x, st: 'home' }); } else fill(mode === 'coban' ? 'tro' : mode);
  for (let x = c; x < g.b.cols; x++) units.push({ k: '', c: x, st: 'frame' }); // nhà cũ từng mở rộng ngang: phần dư để trống
  for (const u of units) if (u.k) { cost += TPL[u.k].cost * .57; } if (mode !== 'khung') days += 10; const off = g.flags.giamxay ?? 0; cost *= 1 - off / 100; const vac = vacant(g).length, warn = [...(vac ? [`Nhà đang còn ${vac} phòng trống. Xây thêm tầng bây giờ có thể khiến thời gian hoàn vốn lâu hơn.`] : []), ...(g.rep < 45 ? ['Uy tín nhà mình đang thấp nên phòng mới có thể khó kín.'] : []), ...(f >= 3 && !lift(g) ? ['Từ tầng 4 trở lên mà chưa có thang máy thì khách khó ưng hơn.'] : [])];
  return { cost: Math.round(cost / 1e5) * 1e5, days, notes, warn, off, units, add, no: f >= 10 ? 'Đã đủ 10 tầng' : g.jobs.some((j) => j.kind === 'floor') ? 'Đang xây một tầng' : g.b.units.some((u) => u.st === 'build' && u.f === f - 1 && u.h > 1) ? 'Đang có căn thông tầng thi công' : '' };
}
/** Tiền thuê thêm mỗi tháng nếu tầng mới kín phòng, gồm cả tiện ích, theo giá phòng cấp cơ bản quanh đây lúc này */
export function floorGain(g: Game, mode: string) { return floorQuote(g, mode).units.filter((u) => u.k).reduce((s, x) => { const u = mkUnit(g, g.b.floors, x.c, x.k); return s + market(g, u) + tiNha(g, u); }, 0); }
export const FLOORMODE = [['coban', 'Đủ phòng trọ', 'Xong là cho thuê được liền.'], ['canho', 'Toàn căn hộ', 'Hai ô một căn, hợp gia đình.'], ['chep', 'Giống tầng dưới', 'Cùng số phòng và căn hộ, cấp cơ bản.'], ['khung', 'Khung trống', 'Rẻ nhất, tính sau.']];
export function buildFloor(g: Game, mode: string) { const q = floorQuote(g, mode); if (q.no || !enqueue(g, { kind: 'floor', units: [], k: mode, n: `Xây tầng ${g.b.floors + 1}`, v: { units: q.units, add: q.add }, cost: q.cost, days: q.days, crew: 'thuong' })) return false; delete g.flags.giamxay; return true; }
export function sysBlock(g: Game, id: string) { const s = SYSM[id]; if (hasSys(g, id)) return 'Đã có'; if (g.jobs.some((j) => j.k === id)) return 'Đang làm'; if (s.req && !owns(g, s.req)) return 'Cần làm bậc trước'; if (g.b.floors < s.minFl) return `Cần ${s.minFl} tầng`; return ''; }
/** Món dùng chung phải lắp tới từng phòng nên nhà quá 6 phòng thì giá tăng theo số phòng */
const PER = new Set(CHAINS.filter((c) => c.g === 'gia' && !/^(mai|thangmay)/.test(c.ids[0])).flatMap((c) => c.ids));
/** Giá tăng theo số phòng. Món không thu tiền người ở thì tăng chậm hơn */
export const sysCost = (g: Game, id: string) => Math.round(SYSM[id].cost * (PER.has(id) ? Math.max(1, (homes(g).length / 6) * (THUTIEN.includes(id) ? 1 : .6)) : 1) / 1e5) * 1e5;
export function buildSys(g: Game, id: string) { const s = SYSM[id], cost = sysCost(g, id); if (sysBlock(g, id) || !enqueue(g, { kind: 'sys', units: [], k: id, n: s.n, cost, days: s.days, crew: 'thuong' })) return false; if (/^thoat/.test(id)) hetNgap(g); return true; }
export const roofFree = (g: Game, w: number) => { for (let c = 0; c + w <= g.b.cols; c++) { let ok = true; for (let x = c; x < c + w; x++) if (g.b.roof.some((r) => x >= r.c && x < r.c + ROOF[r.id].w) || g.jobs.some((j) => j.kind === 'roof' && x >= j.v.c && x < j.v.c + ROOF[j.k].w)) ok = false; if (ok) return c; } return -1; };
export function roofBlock(g: Game, id: string) { if (g.b.roof.some((r) => r.id === id) || g.jobs.some((j) => j.k === id && j.kind === 'roof')) return 'Đã có'; if (g.b.floors < ROOF[id].minFl) return `Cần ${ROOF[id].minFl} tầng`; if (roofFree(g, ROOF[id].w) < 0) return 'Hết chỗ trên mái'; return ''; }
export function buildRoof(g: Game, id: string) { if (roofBlock(g, id)) return false; const r = ROOF[id]; return enqueue(g, { kind: 'roof', units: [], k: id, n: r.n, v: { c: roofFree(g, r.w) }, cost: r.cost, days: 3 + r.w * 3, crew: 'thuong' }); }
export function removeRoof(g: Game, id: string) { g.b.roof = g.b.roof.filter((r) => r.id !== id); if (id === 'bienlon') for (const s of g.signs) if (s.st === 'active' && s.spot === 'mai') endSign(g, s, 'gỡ khung biển'); bust(); }
export function buyDec(g: Game, id: string) { const d = DEC[id]; if (g.b.dec.includes(id) || !spend(g, d.cost)) return false; post(g, 'xay', -d.cost, d.n, { at: 'nha' }); g.b.dec.push(id); bust(); return true; }
/** Nâng một hạng mục trong phòng. Mua là có ngay, không cần thợ, có người ở vẫn làm được. */
export function slotBlock(g: Game, u: Unit, s: string, t: number) { const x = SLOT[s]; if (t < 1 || t > 5) return 'Đã cao nhất'; const cur = u.fin[s]?.t ?? 0; if (x.apt && u.k !== 'canho') return 'Chỉ có ở căn hộ'; if (cur >= t && !u.fin[s]?.b) return 'Đã có'; if (t > cur + 1) return `Cần cấp ${t - 1} trước`; if (jobOn(g, u.id)) return 'Phòng đang sửa'; if (u.st !== 'home') return 'Chưa phải phòng ở'; return ''; }
export function slotCost(u: Unit, s: string, t: number) { const cur = u.fin[s]?.t ?? 0; return Math.max(50_000, Math.round(((val(s, t) - (cur < t ? val(s, cur) * .3 : 0)) * theoRong(s, u.w)) / 5e4) * 5e4); }
export const upFin = (u: Unit, s: string, t: number) => ({ ...u.fin, [s]: { t, w: 0 } });
/** Tiền nâng và tiền phòng tăng của riêng một bậc, tính như đã làm xong bậc ngay trước đó */
export const buocO = (g: Game, u: Unit, s: string, t: number) => { const cu = upFin(u, s, t - 1); if (t === (u.fin[s]?.t ?? 0) + 1) return { gia: slotCost(u, s, t), loi: Math.max(0, slotGain(g, u, s, t)) }; const v = (f: Unit['fin']) => withFin(u, f, () => marketRaw(g, u)); return { gia: slotCost({ ...u, fin: cu }, s, t), loi: Math.max(0, Math.round((v(upFin(u, s, t)) - v(cu)) / 1e4) * 1e4) }; };
/** Giá thuê đề xuất tăng thêm nếu nâng */
export const slotGain = (g: Game, u: Unit, s: string, t: number) => Math.round((withFin(u, upFin(u, s, t), () => marketRaw(g, u)) - marketRaw(g, u)) / 1e4) * 1e4;
export function buySlot(g: Game, u: Unit, s: string, t: number): boolean {
  if (slotBlock(g, u, s, t)) return false; const c = slotCost(u, s, t), k = conOf(g, u.id), n = `${SLOT[s].n} cấp ${t} · ${u.id}`; if (!spend(g, c)) return false;
  post(g, 'xay', -c, n, { at: u.id }); u.fin[s] = { t, w: 0, d: today(g) }; thayMon(g, u.id, s); bust(); if (k) thank(g, k.h); return true;
}
const thank = (g: Game, h: string) => { if (!g.hhs[h].mods.some((m) => m.why === 'phòng vừa được nâng cấp')) g.hhs[h].mods.push({ a: 7, until: today(g) + 75, why: 'phòng vừa được nâng cấp' }); };
export const LEAK = { cost: 6_000_000, days: 10 };
export const fixLeak = (g: Game, u: Unit) => u.st === 'leak' && !jobOn(g, u.id) && enqueue(g, { kind: 'leak', units: [u.id], k: 'leak', n: `Sửa dột phòng ${u.id}`, cost: LEAK.cost, days: LEAK.days, crew: 'thuong' });
/** Mở lịch cho các đội thợ. Việc lớn phá phòng chỉ bắt đầu khi phòng trống. */
function finishJob(g: Game, j: Job) {
  const d = today(g), b = g.b;
  if (j.kind === 'floor') { b.floors++; g.flags.tangmoi = d; for (const s of j.v.add) b.sys[s] ??= { d }; for (const x of j.v.units) b.units.push(mkUnit(g, b.floors - 1, x.c, x.k, x.st)); bust(); for (const u of vacant(g)) u.next = Math.min(u.next, d + 1); }
  else if (j.kind === 'merge') { const A = U(g, j.units[0])!, B = U(g, j.units[1])!, u = mkUnit(g, A.f, A.c, 'canho'); u.fin = mergedFin(A, B); u.hist = [...A.hist, ...B.hist, { d, t: `Gộp phòng ${A.id} và ${B.id} thành căn hộ` }]; b.units = b.units.filter((x) => x !== A && x !== B); b.units.push(u); }
  else if (j.kind === 'unit' || j.kind === 'split') { const from = U(g, j.units[0]); b.units = b.units.filter((u) => !j.units.includes(u.id)); const { f, c, w, h, kind } = j.v; if (j.kind === 'split') for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = mkUnit(g, f + y, c + x, 'tro'); n.fin = fin2(); if (!x && from) n.hist = [...from.hist, { d, t: 'Tách căn hộ thành hai phòng' }]; b.units.push(n); } else b.units.push(mkUnit(g, f, c, j.k, kind === 'tpl' ? 'home' : kind)); }
  else if (j.kind === 'sys') { b.sys[j.k] = { d }; if (j.k.startsWith('ngang')) { const c = b.cols++; for (let f = 0; f < b.floors; f++) b.units.push(mkUnit(g, f, c, '', 'frame')); } }
  else if (j.kind === 'roof') b.roof.push({ id: j.k, c: j.v.c }); else if (j.kind === 'slot') { const u = U(g, j.units[0]); if (u) { for (const [s, t] of j.v) { u.fin[s] = { t, w: 0, d }; thayMon(g, u.id, s); } const k = conOf(g, u.id); if (k) thank(g, k.h); } }
  else if (j.kind === 'leak') { const u = U(g, j.units[0])!; u.st = 'home'; u.fin.reno = { t: Math.max(2, u.fin.reno?.t ?? 0), w: 0 }; u.vac = d; u.next = d; bust(); }
  b.units.sort((a, c) => a.f - c.f || a.c - c.c); bust();
}
/** Bản lưu cũ còn việc đang chờ thợ thì cho xong luôn */
export function workDay(g: Game): Job[] {
  const done: Job[] = []; for (const j of [...g.jobs]) { if (coNguoi(g, j)) continue; const n = CONG[j.kind] ?? 0; if (n) { if (j.began === null) { j.began = today(g); j.days = n; j.left = n; for (const i of j.units) { const u = U(g, i); if (u) u.st = 'build'; } bust(); } if (--j.left > 0) continue; } g.jobs = g.jobs.filter((x) => x !== j); finishJob(g, j); done.push(j); } return done;
}

/* ---------- SÂN & TIỆM ---------- */
const CLEAN = 30;
const span = (from: number, to: number) => { const a = from * 60, b = (to <= from ? to + 24 : to) * 60 + CLEAN; return [a, b]; };
/** Hai ca chồng nhau nếu giao trên vòng 24 giờ, tính cả 30 phút dọn */
export function overlap(a: { from: number; to: number }, b: { from: number; to: number }) { const [a1, a2] = span(a.from, a.to), [b1, b2] = span(b.from, b.to); for (const k of [-1440, 0, 1440]) if (a1 < b2 + k && b1 + k < a2) return true; return false; }
export const pitches = (g: Game) => PITCH.filter((p) => { const k = +p.id.slice(3); return k < 3 || hasSys(g, ['sanrong', 'sanrong2', 'sanrong3'][k - 3]); });
export const spotName = (g: Game, s: string) => PITCH.find((p) => p.id === s)?.n ?? `Mặt bằng ${s}`;
export const spotFree = (g: Game, spot: string, m: { from: number; to: number }) => !g.stalls.some((s) => s.st === 'active' && s.spot === spot && (spot.startsWith('san') ? overlap(s, m) : true));
export function mkVendor(g: Game, k: string, h?: string): Vendor { const K = [g.seed, k] as const; return { id: nid(g, 'v'), n: h ? g.hhs[h].name : pick(['Cô ', 'Chú ', 'Anh ', 'Chị ', 'Dì '], ...K, 'x') + pick(NAMES, ...K, 'n'), look: h ? g.people[g.hhs[h].mem[0]].look : rint(112, ...K, 'l'), cap: 6e6 + rint(20, ...K, 'c') * 1e6, reg: rnd(...K, 'r'), hag: rnd(...K, 'g'), h }; }
/** Ưu tiên người chưa tới hỏi bao giờ, rồi tới người lâu chưa hỏi, nên ít khi gặp lại mặt cũ */
function fresh<T>(g: Game, L: T[], id: (x: T) => string, w: (x: T) => number, k: string, s: string): T { const d = today(g); return weighted(L, (x) => { const t = g.flags['hoi_' + id(x)]; return w(x) * (t === undefined ? 1 : d - t > 700 ? .4 : d - t > 240 ? .08 : .002); }, g.seed, k, s)!; }
/** Hàng hợp với từng khu trọ thứ hai */
const HANG: Record<string, string[]> = { dat: ['caycanh', 'traicay', 'chedau'], tro: ['xoi', 'banhmi', 'vaquan', 'khoa'], khucn: ['xoi', 'banhmi', 'hutieu', 'bunrieu'], daihoc: ['tratac', 'banhtrang', 'sachcu', 'phukien'], matien: ['cafe', 'takoyaki', 'nuocep'] };
export function stallOffer(g: Game, k: string, model?: string, name?: { n: string; look: number }, h?: string): Offer | null {
  const spots = [...pitches(g).map((p) => p.id), ...g.b.units.filter((u) => u.st === 'shop').map((u) => u.id)]; const can: { s: string; m: string }[] = []; const same = (m: string) => g.stalls.some((x) => x.st === 'active' && x.model === m);
  for (const s of spots) for (const m of SHOPS) { if (model && m.id !== model) continue; if ((m.t === 'xe') !== s.startsWith('san') || (!model && SEASON[m.id] && !SEASON[m.id].includes(ymd(today(g)).m))) continue; if (!spotFree(g, s, m) || (!model && same(m.id))) continue; if (g.offers.some((o) => o.spot === s && o.model === m.id)) continue; can.push({ s, m: m.id }); }
  if (!can.length) { if (model && SHOP[model].t === 'tiem') { const alt = SHOP[model].food ? 'traicay' : 'cafe'; return stallOffer(g, k + 'x', alt, name, h); } return null; }
  const c = model ? pick(can, g.seed, k, 'c') : fresh(g, can, (x) => x.m, (x) => (SEASON[x.m] ? 3 : 1) * (g.khu && HANG[g.khu]?.includes(x.m) ? 6 : 1), k, 'c'), m = SHOP[c.m], v = mkVendor(g, k, h); if (name) { v.n = name.n; v.look = name.look; v.reg = .9; }
  g.flags['hoi_' + c.m] = today(g); const price = Math.round((m.rent * (.86 + rnd(g.seed, k, 'p') * .26) * (g.mk.mb / 100) * (.7 + CTX[g.ctx].foot * .3) * heDong(g) * heChi(g)) / 5e4) * 5e4;
  const o: Offer = { id: nid(g, 'o'), kind: 'stall', until: today(g) + 6, model: m.id, v, spot: c.s, price, pct: 1, from: m.from, to: m.to, months: SEASON[m.id] ? 1 : pick([3, 6, 12], g.seed, k, 'mo'), note: '', tries: 0 }; o.pct = pctHint(g, o); g.offers.push(o); return o;
}
/** Mỗi khách mua khoảng bao nhiêu tiền */
export const billOf = (g: Game, model: string) => SHOP[model].bill * heChi(g);
/** Phần trăm doanh thu tương đương giá họ đưa ra */
export const pctHint = (g: Game, o: Offer, small = false) => clamp(Math.round((o.price * 100) / Math.max(1, forecast(g, { ...o, small }))), 1, 30);
/** Dự báo khách dùng chung cho mọi phương án thuê để so sánh công bằng */
export function forecast(g: Game, o: { model: string; spot: string; small?: boolean }) { const m = SHOP[o.model], sp = PITCH.find((p) => p.id === o.spot); return Math.round(m.cust * (sp?.k ?? 1.05) * CTX[g.ctx].foot * (1 + g.foot / 130) * heDong(g) * (g.mk.foot / 100) * (o.small ? .86 : 1) * billOf(g, o.model) * 30); }
export const feeOf = (mode: string, fee: number, pct: number, rev: number) => Math.round(mode === 'pct' ? (rev * pct) / 100 : fee);
export const STALLMAX = 3;
export const monthsOf = (o: Offer) => (o.months === 1 ? [1] : [3, 6, 12]);
/** Mức họ kham nổi một tháng. Chia phần trăm thì hai bên cùng chịu lúc ế nên họ dễ chịu hơn. Ký lệch thời hạn họ muốn thì họ chặt hơn. */
const stallLim = (g: Game, o: Offer, mode: 'fix' | 'pct', small: boolean, months: number) => { const L = monthsOf(o), lech = Math.abs(L.indexOf(months) - L.indexOf(o.months)); return o.price * (1.08 + (1 - o.v!.hag) * .22) * (small ? .9 : 1) * (mode === 'pct' ? 1.12 : 1) * (1 - lech * .05); };
const CHU = ['Cô', 'Chú', 'Dì', 'Bác'];
/** Họ xưng gì và gọi chủ trọ là gì */
const vxung = (n: string) => { const t = n.split(' ')[0]; return CHU.includes(t) ? [t.toLowerCase(), 'con'] : t === 'Anh' || t === 'Chị' ? [t.toLowerCase(), 'em'] : ['tui', 'mình']; };
export function acceptStall(g: Game, o: Offer, mode: 'fix' | 'pct', price: number, small: boolean, pct = o.pct, months = o.months): 'ok' | 'no' | 'ban' {
  if (!spotFree(g, o.spot, o)) return 'ban'; if (!monthsOf(o).includes(months)) months = o.months; pct = clamp(Math.round(pct), 1, 50); const f = forecast(g, { ...o, small }), cost = (k: number, p: number) => feeOf(mode, p, k, f), lim = stallLim(g, o, mode, small, months);
  if (cost(pct, price) > lim) {
    o.tries++; const [t, b] = vxung(o.v!.n), T = t[0].toUpperCase() + t.slice(1), K = [g.seed, o.id, o.tries, 'tra'] as const, r5 = (x: number) => Math.max(1e5, Math.floor(x / 5e4) * 5e4), giam = .9 + .04 * o.tries + rnd(...K) * .03;
    if (o.tries >= STALLMAX) { g.offers = g.offers.filter((x) => x !== o); o.back = undefined; o.note = pick([`Thôi ${t} đi hỏi chỗ khác. Cảm ơn ${b} nghen.`, `Tính hoài không ra, ${t} xin phép đi ${b} ơi.`], ...K, 'di'); return 'no'; }
    if (months !== o.months && cost(pct, price) <= stallLim(g, o, mode, small, o.months)) { o.back = { mode, price, pct, months: o.months }; o.note = `Ký ${months} tháng thì ${t} chưa dám. ${o.months} tháng được không ${b}?`; return 'no'; }
    if (mode === 'pct') { const k = Math.max(1, Math.min(pct - 1, Math.floor((lim * giam * 100) / f))); o.back = { mode, price, pct: k, months }; o.note = pick([`${pct}% thì ${t} bán không còn lời. ${k}% được không ${b}?`, `Trừ vốn, trừ gas, còn đâu ${pct}% nữa ${b}. ${k}% nha?`, `${T} tính rồi, ${k}% là vừa hai bên.`], ...K, 'p'); }
    else { const p = Math.min(r5(lim * giam), price - 5e4); o.back = { mode, price: p, pct, months }; o.note = pick([`${short(price)} thì ${t} kham không nổi. ${short(p)} được không ${b}?`, `Bán cả tháng mới dư chút đỉnh. ${T} trả ${short(p)} nha ${b}?`, `Bớt cho ${t} còn ${short(p)}, ${t} dọn sạch mỗi tối.`], ...K, 'f'); }
    return 'no';
  }
  const d = today(g), c: StallCon = { id: nid(g, 's'), spot: o.spot, model: o.model, v: o.v!, from: o.from, to: o.to, days: 127, small, mode, fee: price, pct, start: d, end: addMonths(d, months), st: 'active', ng: d, rev: 0, profit: 0, lossM: 0, blocked: 0, boom: [], hist: [] };
  g.stalls.push(c); g.offers = g.offers.filter((x) => x !== o); bust(); return 'ok';
}
/** Khách mua của một quầy trong ngày */
function khachMua(g: Game, s: StallCon, d: number, rain: number) {
  const m = SHOP[s.model], K = [g.seed, s.id, d] as const, comp = g.stalls.filter((x) => x !== s && x.st === 'active' && (x.model === s.model || (SHOP[x.model].good === m.good && m.food))).length;
  let cust = m.cust * (PITCH.find((p) => p.id === s.spot)?.k ?? 1.05) * CTX[g.ctx].foot * (1 + g.foot / 130) * heDong(g) * (g.mk.foot / 100) * (.78 + rnd(...K, 'c') * .44) * (.92 + s.v.reg * .16) * (s.small ? .86 : 1) * (1 - comp * .16) * (m.t === 'xe' && rain ? .62 : rain ? .9 : 1) * (m.food && hasSys(g, 'bonrua') ? 1.1 : 1) * (hasSys(g, 'odien') ? 1.03 : 1); if (season(d) === 'tet' && !m.food) cust *= m.id === 'hoa' ? 2.4 : .6;
  for (const b of s.boom) if (b.until > d) cust *= 1 + b.a / 100; return Math.round(cust);
}
const banHomNay = (s: StallCon, d: number) => !!(s.days & (1 << (d % 7)));
/** Tiền chỗ của một ngày: giá cố định chia đều số ngày trong tháng, theo phần trăm thì tính trên doanh thu ngày đó */
function tienNgay(g: Game, s: StallCon, d: number, rain: number) { const a = ymd(d); return s.mode === 'pct' ? (banHomNay(s, d) ? Math.round((khachMua(g, s, d, rain) * billOf(g, s.model) * s.pct) / 100) : 0) : Math.floor(s.fee / dim(a.y, a.m)) + (a.d === 1 ? s.fee % dim(a.y, a.m) : 0); }
/** Ba lượt khách ghé mỗi ngày, rải đều trong giờ bán. */
export function gioBan(s: { from: number; to: number }) { const H: number[] = []; for (let h = 1; h < 24; h++) if (s.from < s.to ? h > s.from && h < s.to : h > s.from || h < s.to) H.push(h); return H.length < 3 ? H : [.15, .5, .85].map((k) => H[Math.floor(H.length * k)]); }
/** 22 giờ mỗi ngày: dồn tiền chỗ của ngày đó. Tối cuối tháng thì cả tháng vào quỹ một lần. */
export function tienCho(g: Game, rain: number) {
  const d = today(g), cuoi = ymd(d + 1).d === 1; for (const s of g.stalls) { if (s.st !== 'active' || s.ng === undefined || d < s.ng) continue; s.cho = (s.cho ?? 0) + Math.max(0, tienNgay(g, s, d, rain) - (s.pd === d ? s.pa ?? 0 : 0)); delete s.pd; delete s.pa;
    if (cuoi) { const a = traDon(g, s, 'san', SHOP[s.model].n, s.spot); if (a > 0) bay(g, s.id, a); } }
}
export function dailyStalls(g: Game, rain: number) {
  const d = today(g); for (const s of g.stalls) { if (s.st !== 'active' || !banHomNay(s, d)) continue; const m = SHOP[s.model], gm = m.cust * m.bill * (1 - m.cogs), rev = Math.round(khachMua(g, s, d, rain) * billOf(g, s.model)); s.rev += rev; s.profit += rev * (1 - m.cogs) - gm * .6; }
}
export function endStall(g: Game, s: StallCon, why: string) { if (s.st !== 'active') return; s.st = 'ended'; traDon(g, s, 'san', SHOP[s.model].n, s.spot); const d = today(g), v = g.inv.find((i) => i.con === s.id && i.ym === ym(d) && i.kind === 'san' && i.st === 'paid'); if (v && s.mode !== 'pct') { const a = ymd(d), n = dim(a.y, a.m), b = Math.round((v.amt * (n - a.d + 1)) / n); if (a.d > 1 && b > 0) post(g, 'san', -b, `Hoàn tiền sân ${SHOP[s.model].n} (${why})`, { at: s.spot }); } bust(); }
/** Đầu tháng: chốt sổ lời lỗ của từng quầy. Hợp đồng rất cũ trả trước bằng hoá đơn thì từ tháng này cũng dồn tới cuối tháng. */
export function monthStalls(g: Game, prev: string, cur: string, due: number): StallCon[] {
  const loss: StallCon[] = []; for (const s of g.stalls) { if (s.st !== 'active') continue; const nm = SHOP[s.model].n; let fee = s.mode === 'fix' ? s.fee : 0;
    if (s.mode === 'pct') { fee = Math.round((s.rev * s.pct) / 100); if (s.ng === undefined) issue(g, { con: s.id, who: s.v.id, at: s.spot, ym: prev, kind: 'san', label: `${nm} · ${s.pct}% doanh thu tháng ${+prev.slice(5)}`, amt: fee, due, meter: 'pt' }); }
    s.ng ??= today(g);
    const pr = Math.round(s.profit - fee); s.v.cap = clamp(s.v.cap + pr * .4, -2e7, 2e8); s.hist.push({ m: prev, rev: Math.round(s.rev), profit: pr, fee }); if (s.hist.length > 12) s.hist.shift(); s.lossM = pr < 0 ? s.lossM + 1 : 0; if (s.lossM >= 2) loss.push(s); s.rev = 0; s.profit = 0; } return loss;
}

/* ---------- BIỂN ---------- */
export { acceptSign, endSign, partnerName, signOffer, signSpots } from './bien';
export { weighted };

/* ---------- NÂNG CẤP CẢ NHÀ ---------- */
/** g: nhóm lợi ích. gia = đồ dùng chung của cư dân, thu = tiền chung mỗi tháng, cho = thêm chỗ hoặc sức chứa */
export interface Up { g: Chain['g']; sub: string; id: string; kind: 'sys' | 'dec' | 'roof'; n: string; gain: string; month: number; cost: number; days: number; no: string }
/** Tiện ích tăng thêm mỗi tháng nếu có món dùng chung này */
export const sysGain = (g: Game, id: string) => Math.round(tiThang(g, id));
const so2 = (x: number) => (x >= 1e6 ? `${(x / 1e6).toFixed(2).replace(/\.?0+$/, '').replace('.', ',')} tr` : `${Math.round(x / 1e3)}k`);
/** Ghi rõ phép nhân tiện ích của một món */
export const chuTi = (g: Game, id: string) => {
  if (INC[id]?.[1] === 'nguoi') { const n = residents(g); return `+${so2(tiThang(g, id))} tiện ích/tháng (${n} người ở${.35 + n / 22 >= 1.6 ? ', đã tới mức trần' : ''})`; }
  const k = tiMon(g, id), o = homes(g).filter((u) => conOf(g, u.id) && tiCho(id, u)), ch = o.filter((u) => u.w > 1).length, nao = id.startsWith('thangmay') ? ' từ tầng 3' : '';
  return k <= 0 ? '' : o.length ? `+${so2(tiThang(g, id))} tiện ích/tháng (${so2(k)}\u00a0×\u00a0${o.length}\u00a0nhà${nao}${ch ? `, ${ch} căn hộ tính 1,4` : ''})` : `+${so2(k)} tiện ích/tháng mỗi nhà${nao} đang ở`;
};
/** Lợi ích của các bậc không tính thẳng ra tiền */
const PERK: Record<string, string> = { sanhdep: 'Khách hàng quán chi thêm khoảng 3%', sanhdep2: 'Khách hàng quán chi thêm khoảng 3%', sanhdep3: 'Khách hàng quán chi thêm khoảng 3%', dien2: 'Đủ điện cho khoảng 10 máy lạnh', dienmt: 'Thêm tải 30 kW, bán điện dư', dienmt2: 'Thêm tải 50 kW, bán điện dư', dienmt3: 'Thêm tải 80 kW, cúp điện vẫn sáng', dien3: 'Đủ điện cho cả toà cao tầng', dien4: 'Gấp đôi trạm cũ, cúp điện vẫn sáng', baixe1: 'Chứa 12 xe', baixe2: 'Chứa 20 xe', baixe3: 'Chứa 36 xe', baixe4: 'Chứa 60 xe', sanrong: 'Thêm một chỗ bán hàng, khoảng +1,2 tr/tháng', sanrong2: 'Thêm một chỗ bán hàng, khoảng +1,2 tr/tháng', sanrong3: 'Thêm một chỗ bán hàng, khoảng +1,2 tr/tháng', sotudong: 'Tự thu tiền mùng 1, khỏi gõ từng cửa', so2: 'Khách hay quên sẽ trả sớm hơn', khungbien: 'Tiền biển 450k tới 1,5 tr mỗi tháng', bien3: 'Tiền biển 1 tới 3 tr mỗi tháng', bien4: 'Tiền biển 2,5 tới 7 tr mỗi tháng', bien5: 'Tiền biển 5 tới 15 tr mỗi tháng' };
/** Thông tin mua một bậc bất kỳ */
export function upOf(g: Game, c: Chain, id: string): Up {
  const nh = Math.max(1, homes(g).length), np = Math.max(1, residents(g)), back = (k: number, m: number) => `hoàn vốn khoảng ${Math.max(1, Math.ceil(k / m))} tháng`, thu = (m: number, cost: number) => ({ month: m, gain: `+${short(m)} ${S || D ? 'tiện ích' : 'thu thêm'}/tháng`, sub: `Khoảng ${short(Math.round(m / np / 1e3) * 1e3)} mỗi người ở, ${back(cost, m)}` }), r4 = (x: number) => Math.round(x / 1e4) * 1e4;
  const S = SYSM[id], D = DEC[id], F = ROOF[id], base = { g: c.g, id, n: (S ?? D ?? F).n, cost: S ? sysCost(g, id) : (D ?? F).cost, month: 0, gain: PERK[id] ?? '', sub: '' };
  /* tiền thu, hoặc nói rõ là không thu, kèm tiền chạy */ const TI = () => `${chuTi(g, id) || 'Cư dân không phải đóng thêm'}${S?.run ? `, tốn ${short(S.run)} mỗi tháng` : ''}`;
  if (S) { const no = sysBlock(g, id), x = { ...base, kind: 'sys' as const, days: S.days, no }; if (isDv(id)) { const lv = c.ids.indexOf(id) + 1, [a, b] = dvGia(c.ids[0], lv), m = dvThang(g, c.ids[0], lv) - dvThang(g, c.ids[0], lv - 1); return { ...x, month: m, gain: `Lời ${a / 1e3}–${b / 1e3}k mỗi lượt`, sub: `Khoảng ${Math.max(1, Math.round(dvLuot(g, c.ids[0], lv)))} lượt một ngày, thêm chừng ${short(m)}/tháng` }; } if (INC[id]) { const q = thu(r4(incOf(g, id)), base.cost); return { ...x, ...q, ...(PERK[id] ? { gain: PERK[id], sub: `${q.gain}. ${q.sub}` } : {}) }; }
    if (PERK[id]) return { ...x, sub: id.startsWith('dien') ? `Đang dùng ${Math.round(kwUse(g))}/${Math.round(kwCap(g))} kW` : id.startsWith('baixe') ? `Đã đăng ký ${bikesNow(g)}/${bikeCap(g)} chỗ. Lương giữ xe ${short(BV[c.ids.indexOf(id) + 1].w)}/tháng` : ACHAIN.ids.includes(id) ? '' : id === 'khungbien' || /^bien\d/.test(id) ? 'Hợp đồng đang treo giữ giá cũ tới khi hết hạn' : id === 'sanrong' && !g.stalls.some((q) => q.st === 'active') ? 'Chưa có hàng quán nào thuê sân' : '' };
    const th = c.ids[0] === 'thoatnuoc' ? c.ids.indexOf(id) : -1; if (th >= 0) { const m = sysGain(g, id) - S.run; return { ...x, month: Math.max(0, m), gain: `Mưa lớn ngập sảnh: ${NGAP[th]}% còn ${NGAP[th + 1]}%`, sub: TI() }; }
    const m = sysGain(g, id) - S.run, an = ACHAIN.ids.indexOf(id); if (ICHLOI[id]) return { ...x, gain: ICHLOI[id], sub: TI() }; if (id === 'pccc') return { ...x, month: Math.max(0, m), gain: 'Khỏi bị phạt phòng cháy', sub: chayPc(g) ? `Chưa có: mỗi tháng ${chayPc(g)}% bị công an phạt ${short(phatChay(g))}` : '' }; if (an >= 0) return { ...x, month: Math.max(0, m), gain: `Nguy cơ mất trộm ${tromPc(an)}% còn ${tromPc(an + 1)}% mỗi tháng`, sub: TI() }; return { ...x, month: Math.max(0, m), ...(m >= 1e4 ? { gain: TI(), sub: `${PER.has(id) ? `Lắp cho cả ${nh} phòng, ` : ''}${back(base.cost, m)}`.replace(/^h/, 'H') } : { gain: id.startsWith('thangmay') ? 'Các phòng từ tầng 3 khỏi leo bộ' : 'Chưa có lời, nhà còn ít người ở', sub: '' }) }; }
  if (D) return { ...base, kind: 'dec', days: 0, no: g.b.dec.includes(id) ? 'Đã có' : '', ...thu(sysGain(g, id), D.cost) };
  const x = { ...base, kind: 'roof' as const, days: 3 + F.w * 3, no: roofBlock(g, id) }; { const q = thu(r4(F.inc * (id === 'dienmt' ? 1 : .5 + CTX[g.ctx].foot * (1 + g.foot / 150) * .5) * (id === 'cafe' && !lift(g) ? .5 : 1)), F.cost); return { ...x, ...q, ...(PERK[id] ? { gain: PERK[id], sub: `${q.gain}. ${q.sub}` } : {}) }; }
}
export interface Row { c: Chain; lv: number; next: Up | null }
/** Mọi dãy nâng cấp: món làm được và mau hoàn vốn lên trước, món còn khoá rồi tới món đã trọn bậc ở cuối */
export function ladders(g: Game): Row[] {
  const w = (r: Row) => (!r.next ? 1e6 : (r.next.no ? 1e4 : 0) + (r.next.month ? Math.min(9e3, r.next.cost / r.next.month) : r.next.id.startsWith('dien') && kwUse(g) < kwCap(g) * .7 ? 90 : r.next.id.startsWith('baixe') && bikesNow(g) < bikeCap(g) - 1 ? 80 : 30));
  return CHAINS.map((c) => { const lv = rank(g, c.ids); return { c, lv, next: lv < c.ids.length ? upOf(g, c, c.ids[lv]) : null }; }).sort((a, b) => w(a) - w(b));
}
/** Các bậc mua được ngay lúc này */
export const upgrades = (g: Game): Up[] => ladders(g).flatMap((r) => (r.next && !r.next.no ? [r.next] : []));
export const buyUp = (g: Game, x: Up) => (x.kind === 'sys' ? buildSys(g, x.id) : x.kind === 'dec' ? buyDec(g, x.id) : buildRoof(g, x.id));
