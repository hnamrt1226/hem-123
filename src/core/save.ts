import { thuCu } from './thu';
import type { Game, Unit } from './types';
import { CFG } from './config';
import { newGame } from './engine';
import { post, reconcile, today } from './money';
import { DEC, FACV, slotsOf, SYSM, SYSV, TPL } from '../content/house';
import { ATTRS, CTX } from '../content/people';
import { attrs, bust, gacTang, marketRaw, tierValue, U } from './home';
import { song } from './song';
import { addMonths } from './cal';
import { baoHong } from './hong';
const DB = 'hem123', ST = 'saves';
export interface Slot { n: number; name: string; day: number; cash: number; units: number; at: number; bad?: boolean }
let dbp: Promise<IDBDatabase> | null = null;
const open = () => (dbp ??= new Promise((ok, no) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => ok(r.result); r.onerror = () => { dbp = null; no(r.error); }; }));
async function tx<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> { const d = await open(); return new Promise((ok, no) => { const t = d.transaction(ST, mode), r = f(t.objectStore(ST)); t.oncomplete = () => ok(r ? r.result : undefined); t.onerror = t.onabort = () => no(t.error); }); }
/** Kiểm tra cấu trúc trước khi nhận bản lưu ngoài. Trả về lỗi dễ hiểu. */
export function validate(x: any): string { if (!x || typeof x !== 'object') return 'Tệp không phải bản lưu Hẻm 123.'; if (typeof x.v !== 'number' || x.v > CFG.saveVersion) return 'Bản lưu từ phiên bản mới hơn.'; for (const k of ['seed', 'tick', 'cash', 'esc', 'nid', 'cash0', 'esc0']) if (!Number.isFinite(x[k])) return `Thiếu dữ liệu: ${k}.`; for (const k of ['con', 'inv', 'led', 'jobs', 'guests', 'msgs', 'arcs', 'stalls', 'signs']) if (!Array.isArray(x[k])) return `Thiếu dữ liệu: ${k}.`; if (typeof x.name !== 'string' || (x.me && typeof x.me.n !== 'string')) return 'Thiếu tên nhà trọ.'; if (!x.b || !Array.isArray(x.b.units) || !x.b.units.length || !x.hhs || !x.people || !x.books) return 'Thiếu dữ liệu toà nhà.'; for (const c of x.con) if (c.st === 'active' && (!x.hhs[c.h] || !x.b.units.some((u: any) => u.id === c.u))) return 'Hợp đồng trỏ tới phòng không tồn tại.'; if (new Set(x.inv.map((v: any) => v.key)).size !== x.inv.length) return 'Có hoá đơn trùng.'; const r = reconcile(x as Game); if (Math.abs(r.cash) > 1 || Math.abs(r.esc) > 1) return 'Sổ và tiền mặt không khớp.'; if (x.lo) { if (!Array.isArray(x.lo)) return 'Thiếu dữ liệu khu trọ khác.'; for (const y of x.lo) { const e = validate({ ...y, lo: undefined }); if (e) return e; } } return ''; }
/** v3 → v4: gộp hơn 25 bộ phận cũ thành 7/9 hạng mục, lấy cấp cao nhất. Loại phòng cũ quy về phòng thường hoặc căn hộ. */
const OLD: Record<string, [string, number[]][]> = { reno: [['tuong', [1, 2, 3, 4, 4]], ['san', [1, 2, 3, 4, 5]], ['tran', [1, 2, 3, 4, 5]], ['cua', [1, 2, 3, 4, 5]], ['cuaso', [1, 2, 3, 4, 5]], ['am', [1, 3, 4]]], bed: [['bed', [1, 1, 3, 3, 4]]], desk: [['desk', [0, 1, 2, 4, 5]], ['chair', [0, 1, 2, 4, 5]]], ward: [['ward', [0, 2, 3, 4, 5]]], cool: [['ac', [0, 2, 3, 4]]], decor: [['cay', [0, 1, 2, 4]], ['deco', [0, 1, 2, 4, 5]], ['rem', [0, 2, 3, 3]]], wc: [['wcr', [1, 2, 4, 5]], ['nong', [1, 4, 4]]], living: [['sofa', [1, 2, 3, 4]], ['tv', [1, 2, 3, 4]]], kit: [['kit', [1, 1, 2, 4, 5]], ['fridge', [1, 3, 4, 5]]] };
export function toV4(x: any): Game { if (x.v >= 4) return x; for (const u of x.b.units) { if (!u.fin || !['home', 'leak', 'build'].includes(u.st)) { u.fin = u.fin ?? {}; continue; } const big = (u.w ?? 1) > 1; u.k = big ? 'canho' : 'tro'; const f: any = {}; for (const s in OLD) { if (!big && (s === 'living' || s === 'kit')) continue; let t = 0, w = 0; for (const [o, m] of OLD[s]) { const q = u.fin[o]; const v = m[Math.min(q?.t ?? 0, m.length - 1)]; if (v > t) { t = v; w = q?.w ?? 0; } } if (t) f[s] = { t, w }; } u.fin = f; if (big && u.w === 2 && u.h === 1) continue; u.w = big ? 2 : 1; u.h = 1; }
  // căn cũ rộng hơn hai ô hoặc thông tầng: phần dư trả lại thành khung trống, không mất người thuê
  const at = (f: number, c: number) => x.b.units.some((u: any) => u.f === f && c >= u.c && c < u.c + u.w); for (let f = 0; f < x.b.floors; f++) for (let c = 0; c < x.b.cols; c++) if (!at(f, c)) x.b.units.push({ id: `${f + 1}${String(c + 1).padStart(2, '0')}`, f, c, w: 1, h: 1, k: '', st: 'frame', fin: {}, vac: 0, next: 0, q: 0, hist: [] });
  for (const j of x.jobs.filter((j: any) => ['slot', 'unit', 'split'].includes(j.kind))) { x.cash += j.cost; const b = (x.books['chuyen-doi'] ??= {}); b.huyxay = (b.huyxay ?? 0) + j.cost; for (const i of j.units) { const u = x.b.units.find((q: any) => q.id === i); if (u?.st === 'build') u.st = u.k ? 'home' : 'frame'; } } x.jobs = x.jobs.filter((j: any) => !['slot', 'unit', 'split'].includes(j.kind));
  for (const q of x.guests) { q.need = q.need ?? { bed: 1 }; delete q.nice; q.neg.gift = []; } x.v = 4; return x as Game; }
/** Bản cũ dạng lượt (v1/v2): 1 lượt = 1 tháng. Giữ tiền, cọc, giá phòng. Hoá đơn đã trả không phát lại vì ván mới bắt đầu sau kỳ đó. */
export function migrate(x: any): Game { if (x?.v >= 3) return toV4(x); if (!x || !Number.isFinite(x.cash)) throw Error('Không đọc được bản lưu cũ.'); const g = newGame({ seed: Number(x.seed) || 123, name: x.name }); const c = Math.max(0, Math.round(x.cash)); g.cash = g.cash0 = c + g.esc; if (Array.isArray(x.rooms)) x.rooms.slice(0, 2).forEach((r: any, i: number) => { if (Number.isFinite(r?.rent)) g.con[i].rent = r.rent; }); g.flags.migrated = 1; g.flags.oldTurn = Number(x.turn ?? x.month ?? 0); return g; }
/** Bổ sung cho bản lưu của các đợt trước: biển trên mái đổi sang biển trước nhà, đồ hư cũ thành phiếu sửa */
/** Ván cũ: người ở sẵn từ thời Dì May thành không cọc, không hợp đồng. Tiền cọc đã nằm trong quỹ thì để lại, chỉ xoá phần phải trả. Ai đã được mình gia hạn thì giữ hợp đồng đó. */
function boCocCu(g: Game) {
  if (g.flags.nguoicu !== undefined) return; g.flags.nguoicu = today(g);
  for (const c of g.con) if (c.st === 'active' && c.start < g.flags.start && !c.leave) { g.esc -= c.dep; g.esc0 -= c.dep; c.dep = 0; if (c.end && c.term && c.end <= addMonths(c.start, c.term)) { c.end = null; c.term = 0; c.asked = false; for (const m of g.msgs) if (!m.done && m.kind === 'renew' && m.ref === c.h) m.done = true; } }
}
/** Mức cộng kiểu cũ của đồ dùng chung vào từng phòng */
const GIACU: Record<string, number> = { ...SYSV, maicach: 200e3, mai2: 150e3, mai3: 200e3, thangmay1: 250e3, thangmay2: 100e3, thangmay3: 120e3 }; for (const k of ['maygiat', 'maygiat2', 'maygiat3', 'so3', 'sanhdep', 'sanhdep2', 'sanhdep3']) delete GIACU[k];
function commonValue(g: Game, u: Unit) { let v = 0; for (const k in g.b.sys) if (GIACU[k] && (!['maicach', 'mai2', 'mai3'].includes(k) || u.f === g.b.floors - 1) && (!k.startsWith('thangmay') || u.f >= 2)) v += GIACU[k]; for (const x of g.b.units) if (x.st === 'fac') v += FACV[x.k] ?? 20e3; return v * (u.w > 1 ? 1.4 : 1); }
/** Giá phòng kiểu cũ còn gộp đồ dùng chung, chỉ dùng để đổi ván cũ */
function giaCu(g: Game, u: Unit) { const t = TPL[u.k]; if (!t) return 0; const a = attrs(g, u); let own = 0, n = 0; for (const s of slotsOf(u.k)) { const f = u.fin[s.id]; if (f?.t) for (const v of Object.values(s.t[f.t - 1].fx)) own += v!; } for (const k of ATTRS) n += a[k]; const cho = Math.max(-14, Math.min(30, (n - own) / ATTRS.length - 30)), vui = Math.max(-.08, Math.min(.05, song(g, u).reduce((s, x) => s + x.lv, 0) * .01)); return (t.rent + tierValue(u) + commonValue(g, u)) * CTX[g.ctx].price * (1 + cho * .011) * (1 + vui) * (1 + gacTang(u)); }
/** Ván cũ: tiền phòng đang ký gồm cả đồ dùng chung. Tách phần đó qua mục Tiện ích để không thu hai lần, khách vẫn thấy giá rẻ hay đắt như trước. */
function tachTienIch(g: Game) {
  if (g.flags.tienich !== undefined) return; g.flags.tienich = today(g); bust();
  const ti = (id: string) => { const u = U(g, id), a = u && u.k ? giaCu(g, u) : 0; return a > 0 ? Math.min(1, marketRaw(g, u!) / a) : 1; }, tron = (x: number) => Math.round(x / 1e4) * 1e4;
  for (const c of g.con) if (c.st === 'active') { const k = ti(c.u); c.rent = tron(c.rent * k); if (c.nextRent) c.nextRent.rent = tron(c.nextRent.rent * k); }
  for (const q of g.guests) { const k = ti(q.unit); if (q.neg.offer) q.neg.offer = tron(q.neg.offer * k); } bust();
}
export function chuan(x: any): Game {
  // tiền cọc trước đây giữ riêng, giờ nằm trong tiền xài
  if (!x.cx) { x.cash += x.esc; x.cash0 += x.esc0; x.cx = 1; }
  // Kiểu "sàn cộng %" đã bỏ: hợp đồng cũ thành tiền cố định, bằng mức họ trả trung bình trước giờ
  for (const s of x.stalls ?? []) if (s.mode === 'min') { const H = s.hist ?? [], tb = H.length ? H.reduce((a: number, h: any) => a + h.fee, 0) / H.length : s.fee * .8; s.mode = 'fix'; s.fee = Math.max(1e5, Math.round(tb / 5e4) * 5e4); }
  for (const o of x.offers ?? []) if (o.back?.mode === 'min') { o.back = undefined; o.note = ''; }
  // tủ nước thành máy giặt, đồ ăn vặt thành sân phơi, trò chơi trả lại tiền
  { const B = x.b, d = Math.floor(x.tick / 144), S = B.sys, MOI: Record<string, string> = { maynuoc: 'maygiat', anvat: 'sanphoi' }; let hoan = 0; for (const [k, v] of [['gapthu', 12e6], ['gapthu2', 16e6], ['gapthu3', 28e6]] as const) { if (S[k] || B.dec.includes(k)) hoan += v; delete S[k]; } x.jobs = x.jobs.filter((j: any) => { if (/^gapthu/.test(j.k)) { hoan += j.cost; return false; } j.k = j.k?.replace(/^(maynuoc|anvat)(?=[23]?$)/, (q: string) => MOI[q]); return true; });
    for (const k in MOI) for (const n of ['', '2', '3']) if (S[k + n] || (!n && B.dec.includes(k))) { S[MOI[k] + n] ??= S[k + n] ?? { d }; delete S[k + n]; } B.dec = B.dec.filter((k: string) => DEC[k]); if (hoan) post(x, 'xay', hoan, 'Trả lại tiền góc trò chơi', { at: 'nha' }); }
  // người bảo trì cũ thành thợ sửa thuê tháng
  if (x.pol?.maint) { x.pol.maint = false; if ((x.flags.danh ?? 0) >= 2) (x.nv ??= {}).tho ??= { d: Math.floor(x.tick / 144), m: '', n: 0, a: 0 }; }
  // chuyện phòng ẩm đã bỏ
  for (const k in x.hhs ?? {}) x.hhs[k].why = (x.hhs[k].why ?? []).filter((w: string) => w !== 'dry' && w !== '+dry' && !w.endsWith('d_ngap')); for (const q of x.guests ?? []) { if (q.must === 'kho') q.must = ''; if (q.hate === 'am') q.hate = 'nong'; } for (const m of x.msgs ?? []) if (m.kind === 'gen' && m.data?.attr === 'dry') m.done = true;
  /* gác cũ chỉ có một loại: xếp bậc theo giường để giá phòng không tụt */ for (const u of x.b.units) if ((u.gac as any) === true) { const t = u.fin?.bed?.t ?? 1; u.gac = t >= 5 ? 3 : t >= 2 ? 2 : 1; } /* lời hứa mở phòng tiện ích không còn làm được */ x.vows = (x.vows ?? []).filter((w: any) => w.st !== 'open' || !String(w.what).startsWith('fac:'));
  for (const k in x.hhs ?? {}) thuCu(x.hhs[k]);
  delete x.news; if (x.pol) x.pol.pet = true; const B = x.b, d = Math.floor(x.tick / 144), S = B.sys, bac: Record<string, string> = { bienlon2: 'bien4', bienlon3: 'bien5' };
  if (B.roof?.some((r: any) => r.id === 'bienlon')) { S.khungbien ??= { d }; S.bien3 ??= { d }; B.roof = B.roof.filter((r: any) => r.id !== 'bienlon'); } for (const k in bac) if (S[k]) { S.bien3 ??= { d }; S.bien4 ??= { d }; S[bac[k]] ??= S[k]; delete S[k]; }
  for (const j of x.jobs) if (j.k === 'bienlon') Object.assign(j, { kind: 'sys', k: 'bien3' }); else if (bac[j.k]) j.k = bac[j.k];
  x.offers = x.offers.filter((o: any) => o.kind !== 'sign' || o.spot === 'bien'); for (const id in S) if (!SYSM[id]) delete S[id];
  for (const u of B.units) for (const s in u.fin) if (u.fin[s]?.b) { delete u.fin[s].b; if (u.st === 'home') baoHong(x, u.id, s, true); }
  boCocCu(x as Game); tachTienIch(x as Game); for (const y of x.lo ?? []) chuan(y); return x as Game;
}
export async function save(n: number, g: Game): Promise<'ok' | 'full' | 'err'> { const s = JSON.stringify(g), at = Date.now(); const put = (bak: boolean) => tx('readwrite', (st) => { if (bak) { const r = st.get('s' + n); r.onsuccess = () => { if (r.result && at - r.result.at > 0) st.put(r.result, 'b' + n); }; } st.put({ at, s, name: (g.lo?.find((x) => !x.khu) ?? g).name, tick: g.tick, cash: g.cash, units: g.b.units.length }, 's' + n); }); try { await put(true); return 'ok'; } catch (e: any) { if (e?.name === 'QuotaExceededError') { try { await tx('readwrite', (st) => void st.delete('b' + n)); await put(false); return 'ok'; } catch { return 'full'; } } return 'err'; } }
export async function load(n: number): Promise<{ g: Game; from: 'main' | 'backup' } | null> { for (const k of ['s', 'b'] as const) { const r: any = await tx('readonly', (st) => st.get(k + n)); if (!r) continue; try { let x = JSON.parse(r.s); if (x.v < CFG.saveVersion) { await tx('readwrite', (st) => st.put(r, `old${n}`)); x = migrate(x); } if (!validate(x)) return { g: chuan(x), from: k === 's' ? 'main' : 'backup' }; } catch { /* thử bản dự phòng */ } } return null; }
export async function slots(): Promise<(Slot | null)[]> { const o: (Slot | null)[] = []; for (const n of [1, 2, 3]) { const r: any = await tx('readonly', (st) => st.get('s' + n)); o.push(r ? { n, name: r.name, day: Math.floor(r.tick / 144), cash: r.cash, units: r.units, at: r.at } : null); } return o; }
export const erase = (n: number) => tx('readwrite', (st) => { st.delete('s' + n); st.delete('b' + n); st.delete(rangeOf(n)); });
/* Bản sao lưu: khoá k<ô>:<lúc lưu>:<loại>:<tháng trong game>. auto = tự lưu mỗi tháng, tay = người chơi lưu, truoc = giữ lại trước khi khôi phục */
export type Why = 'auto' | 'tay' | 'truoc'; export const KEEP: Record<Why, number> = { auto: 4, tay: 5, truoc: 2 };
export interface Snap { key: string; why: Why; at: number; day: number; cash: number; units: number }
const rangeOf = (n: number) => IDBKeyRange.bound(`k${n}:`, `k${n}:\uffff`);
/** Khoá nào quá số bản được giữ thì bỏ, bỏ bản cũ trước */
export function prune(keys: string[]): string[] { const by: Record<string, string[]> = {}; for (const k of keys) (by[k.split(':')[2]] ??= []).push(k); return Object.entries(by).flatMap(([w, L]) => L.sort((a, b) => +b.split(':')[1] - +a.split(':')[1]).slice(KEEP[w as Why] ?? 0)); }
/** Chép ván đang lưu trong ô thành một bản sao lưu. Bản tự động cùng tháng: skip thì để yên bản cũ, không thì thay bằng bản mới. */
export async function snap(n: number, why: Why, month = '', skip = false): Promise<boolean> { let done = false; try { await tx('readwrite', (st) => { const q = st.getAllKeys(rangeOf(n)), r = st.get('s' + n); r.onsuccess = () => { if (!r.result) return; let K = q.result as string[]; const same = why === 'auto' ? K.filter((k) => k.endsWith(`:auto:${month}`)) : []; if (same.length && skip) return; for (const k of same) st.delete(k); K = K.filter((k) => !same.includes(k)); const at = Date.now(), key = `k${n}:${at}:${why}:${month}`; st.put({ ...r.result, at }, key); for (const k of prune([...K, key])) st.delete(k); done = true; }; }); return done; } catch { return false; } }
export async function snaps(n: number): Promise<Snap[]> { const o: Snap[] = []; await tx('readonly', (st) => { const c = st.openCursor(rangeOf(n)); c.onsuccess = () => { const x = c.result; if (!x) return; const r = x.value, key = x.key as string; o.push({ key, why: key.split(':')[2] as Why, at: r.at, day: Math.floor(r.tick / 144), cash: r.cash, units: r.units }); x.continue(); }; }); return o.reverse(); }
const parse = (s: string): Game => { let x = JSON.parse(s); if (x.v < CFG.saveVersion) x = migrate(x); const e = validate(x); if (e) throw Error(e); return chuan(x); };
/** Đọc một bản sao lưu ra ván chơi được. Bản hỏng thì báo lỗi, không đụng vào ván đang có. */
export async function readSnap(key: string): Promise<Game> { const r: any = await tx('readonly', (st) => st.get(key)); if (!r) throw Error('Bản sao lưu này không còn.'); try { return parse(r.s); } catch { throw Error('Bản sao lưu này bị hỏng.'); } }
export async function slotText(n: number): Promise<string> { const r = await load(n); if (!r) throw Error('Ô này không có ván đọc được.'); return exportText(r.g); }
export const exportText = (g: Game) => JSON.stringify({ app: 'hem123', v: CFG.saveVersion, game: g });
export function importText(t: string): Game { let x: any; try { x = JSON.parse(t); } catch { throw Error('Tệp hỏng, không đọc được JSON.'); } let g = x?.app === 'hem123' ? x.game : x; if (g && g.v < CFG.saveVersion) g = migrate(g); const e = validate(g); if (e) throw Error(e); return chuan(g); }
/** Hai tab cùng mở: tab mở sau giữ quyền ghi, tab trước chuyển sang chỉ xem. */
export function tabGuard(onLost: () => void) { if (typeof BroadcastChannel === 'undefined') return { claim() {}, close() {} }; const ch = new BroadcastChannel('hem123'), id = Math.random().toString(36); ch.onmessage = (e) => { if (e.data?.k === 'claim' && e.data.id !== id) onLost(); }; return { claim: () => ch.postMessage({ k: 'claim', id }), close: () => ch.close() }; }
