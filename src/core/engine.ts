import { kindOf } from './fam';
import { DEC, GIFTS } from '../content/house';
import type { Attr, Game, HH, Invoice, Market, Unit } from './types';
import { CTX, TRAIT } from '../content/people';
import { CFG } from './config';
import { xetDanh } from './danh';
import { namThu, addMonths, dayOf, fmtDay, startTick, tetDay, tickDay, tickMin, ym, ymd } from './cal';
import { clamp, pick, rnd } from './rng';
import { collectReady, nid, owed, post, receive, today } from './money';
import { bust, conH, homes, living, residents, U, vacant } from './home';
import { appraise, makeHH, newGuest } from './guest';
import { dailyStalls, freshFin, mkUnit, tienQuay, workDay } from './estate';
import { dvTick } from './sanh';
import { leTick } from './guixe';
import { arrivals, auto, bizOffers, endings, info, thuNgay, tienMai, monthStart, moods, msg, openH, payments } from './life';
import { waitDay } from './don';
import { doiNgay } from './doiphong';
import { bungNgay, tromNgay } from './anninh';
import { chayNgay } from './chay';
import { nhomNgay } from './nhom';
import { nvGio } from './nhanvien';
import { xetAm } from './phasan';
import { hongNgay, ngapGio } from './hong';
import { chup } from './album';
import { chayNgam, doiKhu, muaKhu } from './khu';
import { socialDay } from './soc';
import { ambient, ARCS, director, expire, startArc } from './story';
import { rainOn, raining } from './weather';
import { GOALSET } from './goals';

export const OPENING = ['xe5', 'xoitra', 'bangsang'];
export function newGame(o: { seed: number; ctx?: string; name?: string; opening?: string; bn?: string; me?: Game['me'] }): Game {
  const seed = o.seed >>> 0, ctx = o.ctx ?? pick(Object.keys(CTX), seed, 'ctx'), tick = startTick(), d = tickDay(tick), mk = {} as Market;
  for (const k of ['dan', 'cap', 'ghep', 'mb', 'dat', 'foot', 'job', 'riv'] as const) mk[k] = Math.round(100 + (rnd(seed, 'mk0', k) - .5) * 24);
  if (ctx === 'truong') mk.ghep += 12; if (ctx === 'cho') { mk.mb += 10; mk.foot += 6; } if (ctx === 'xuong') mk.dan += 8; if (ctx === 'dancu') mk.cap += 8;
  const g: Game = { ...(o.me ? { me: o.me } : {}), v: CFG.saveVersion, id: `${seed}-${ctx}-${(rnd(seed, 'id') * 1e9) | 0}`, name: o.name ?? 'Hẻm 123', seed, ctx, tick, nid: 1, bn: o.bn ?? 'Hẻm 123', cash: CFG.cash + 4_400_000, esc: 4_400_000, cash0: CFG.cash + 4_400_000, esc0: 4_400_000, cx: 1, b: { cols: 4, floors: 1, units: [], sys: {}, dec: [], roof: [] }, pol: { dep: 1, term: 6, pet: true, late: 'vua', maint: false }, people: {}, hhs: {}, con: [], stalls: [], signs: [], ext: [], inv: [], led: [], books: {}, pl: {}, jobs: [], guests: [], offers: [], batch: 0, recent: [], castSeen: {}, lastCast: d - 30, rep: 50, foot: 0, mk, mk0: { ...mk }, town: rnd(seed, 'cay') < .5 ? ['trees'] : [], truth: {}, flags: { start: d, ngayThu: d, tienich: d }, mods: [], mon: [], msgs: [], chat: [], arcs: [], done: {}, ev: {}, evN: {}, follow: [], lastStory: d - 3, lastBig: d - 400, vig: {}, hhEv: {}, scene: null, alumni: [], vows: [], loan: null, goals: {}, yearly: [], ys: { come: 0, go: 0, story: [], in: 0, out: 0 }, stats: { signed: 0, left: 0, forfeit: 0, defer: 0 } };
  for (const a of ARCS) for (const [k, p] of Object.entries(a.truth)) g.truth[`${a.id}.${k}`] = rnd(seed, 'truth', a.id, k) < p; // sự thật chốt từ đầu ván
  for (let c = 0; c < 4; c++) g.b.units.push(mkUnit(g, 0, c, 'tro')); const [u1, u2, u3, u4] = g.b.units; u4.st = 'leak'; u1.fin.desk = { t: 1, w: 30 }; u1.fin.cool = { t: 1, w: 30 }; u2.fin.ward = { t: 1, w: 20 }; u2.fin.cool = { t: 1, w: 20 }; u2.fin.decor = { t: 1, w: 0 }; u3.fin.cool = { t: 1, w: 10 }; u3.fin.desk = { t: 1, w: 10 };
  const live = (u: Unit, rent: number, k: string, since: number, term: 6 | 12, who: string) => { let h!: HH; for (let i = 0; i < 40; i++) { h = makeHH(g, k + i, u, who).h; if (who) { h.ok = Math.max(h.ok, Math.round(rent * 1.05)); h.max = Math.max(h.max, Math.round(rent * 1.2)); g.castSeen[who] = d; break; } if (h.mem.length <= 2 && !h.pet && h.max >= rent * 1.05 && h.taste !== (k === 'moB' ? g.hhs[g.con[0].h].taste : '') && TRAIT[g.people[h.mem[0]].trait].flake < 1.1) break; for (const p of h.mem) delete g.people[p]; delete g.hhs[h.id]; } h.st = 'in'; h.since = d - since; h.sat = 62; h.buf = Math.max(h.buf, h.inc); h.memo.push({ d: d - since, t: `Dọn vào phòng ${u.id} hồi Dì May còn coi nhà` }); g.con.push({ id: nid(g, 'c'), u: u.id, h: h.id, rent, dep: rent, term, start: d - since, end: addMonths(d - since, term), st: 'active', leave: null }); };
  live(u1, 2_100_000, 'moA', 75, 12, 'baykhoa'); live(u2, 2_300_000, 'moB', 40, 6, 'handuy'); u3.vac = d; u3.next = d + 6;
  const types = new Set<string>(); for (let i = 0; types.size < 3 && i < 600; i++) { const x = newGuest(g, u3, 'dau' + i, types.size ? undefined : 'havy'), h = g.hhs[x.h]; const kind = kindOf(h), good = [['Một mình'], ['Cặp đôi'], ['Gia đình']][types.size].includes(kind) && !types.has(kind) && (types.size > 0 || (h.ok >= 2_400_000 && x.depMax >= 1 && appraise(g, x, u3).ok && Object.entries(x.need).filter(([k, t]) => (u3.fin[k]?.t ?? 0) < t).length < 3)); // người đầu tiên luôn hợp phòng để bài hướng dẫn không bị kẹt
    if (good) { if (!types.size) { x.urg = 80; } types.add(kind); } else { g.guests.pop(); for (const p of h.mem) delete g.people[p]; delete g.hhs[h.id]; } }
  if (o.opening) { startArc(g, o.opening); const a = g.arcs[0]; if (a) a.next = d + 2; } for (const [id, w] of [['homay', 2], ['baykhoa', 5], ['handuy', 9]] as const) { startArc(g, id); const b = g.arcs.find((x) => x.id === id); if (b) b.next = d + w; } const hm = g.arcs.find((x) => x.id === 'homay'); if (hm) hm.roles.A = g.con[1].h;
  g.flags['hoi' + ym(d)] = g.guests.length; bust(); return g;
}
/** Nhắc tiền phòng: khách hay quên sẽ gửi, nhắc nhiều làm giảm vui */
export function remind(g: Game, v: Invoice) { if (v.st !== 'open' || v.ready || v.reminded === today(g)) return false; v.reminded = today(g); const h = g.hhs[v.who]; if (h && today(g) <= v.due) h.mods.push({ a: -2, until: today(g) + 20, why: 'bị nhắc tiền sớm' }); return true; }
function chase(g: Game) {
  const d = today(g); for (const v of g.inv) { if (v.st !== 'open' || v.ready || v.defer) continue; const late = d - v.due, h = g.hhs[v.who]; if (!h) continue; if (v.kind === 'thue' && late === 2 && !openH(g, h.id, ['late', 'quit', 'leave'])) msg(g, { kind: 'late', title: `${h.name} trễ tiền phòng`, ref: h.id, data: { inv: v.key }, until: d + 5 }); }
  for (const h of living(g)) { const c = conH(g, h.id)!, old = g.inv.filter((v) => v.con === c.id && v.st === 'open' && !v.ready && d - v.due > 40); if (old.length && old.reduce((s, v) => s + owed(v), 0) > c.rent * .8 && !openH(g, h.id, ['quit', 'leave']) && !c.leave && d - (g.flags['no' + h.id] ?? -99) > 75) { g.flags['no' + h.id] = d; msg(g, { kind: 'quit', title: `${h.name} nợ đã lâu`, ref: h.id, until: d + 6, urgent: true }); } }
}
function yearEnd(g: Game) { const d = today(g), y = ymd(d).y - 1; g.yearly.push({ y, in: g.ys.in, out: g.ys.out, come: g.ys.come, go: g.ys.go, story: g.ys.story.slice(-8), units: homes(g).length }); g.ys = { come: 0, go: 0, story: [], in: 0, out: 0 }; g.flags.nam = d; info(g, `Sổ xóm năm ${namThu(y)}`, `Một năm nữa đã qua. ${residents(g)} người đang gọi nơi này là nhà.`); }
function festive(g: Game) { const d = today(g), a = ymd(d), t = tetDay(a.y).day; if (d === t) { for (const h of living(g)) h.mods.push({ a: 5, until: d + 25, why: 'không khí Tết' }); g.scene = { id: 'phaohoa', t: g.tick, who: living(g).slice(0, 6).map((h) => h.id) }; g.chat.push({ d, m: 5, who: 'Dì May', look: 87, t: 'Mùng một. Cả nhà ăn Tết vui, nhớ khoá bếp trước khi về quê nghe.' }); } if (a.m === 12 && a.d === 24) g.scene = { id: 'chuphinh', t: g.tick, who: living(g).slice(0, 5).map((h) => h.id) }; }
/** Một nhịp 10 phút. Mọi việc xảy ra theo giờ cố định nên ×1 và ×2 cho kết quả như nhau. */
export const tickNgam = (x: Game) => tick(x, true);
export function tick(g: Game, ngam = false): void {
  if (g.flags.hetvan) return; g.tick++; dvTick(g); leTick(g); if (g.lo?.length) chayNgam(g, tickNgam); const m = tickMin(g.tick), d = today(g); if (m % 60) return; const h = m / 60;
  if (h === 0) { bust(); endings(g); const a = ymd(d); if (a.d === 1) monthStart(g); if (a.d === 1 && a.m === 1) yearEnd(g); festive(g); }
  if (h === 4) { bungNgay(g); tromNgay(g); } if (h === 9) chayNgay(g); if (h === 9 || h === 20) nhomNgay(g, h); if (h === 7) hongNgay(g); ngapGio(g, h); nvGio(g, h); if (h === 23 && !ngam) xetAm(g);
  if (h === 8) { arrivals(g); if (!g.flags.tiem && d >= g.flags.start + 4) { g.flags.tiem = d; info(g, 'Mấy tiệm trong hẻm', 'Dì May dặn: kéo qua hai bên nhà, chạm vào tiệm để làm quen. Thân với người ta thì có ngày nhờ được việc.'); } } if (h === 9) { payments(g); chase(g); }
  if (h === 10) for (const j of workDay(g)) { info(g, `Xong: ${j.n}`, 'Đội thợ dọn đồ, để lại mùi sơn mới.'); g.flags.xong = d; }
  if (h === 11) { waitDay(g); bizOffers(g); } if (h === 12) director(g); if (h === 18) { socialDay(g); doiNgay(g, (x) => msg(g, { ...x, until: d + 12 })); } if (h === 20) { moods(g); xetDanh(g); if (!g.khu && g.b.floors >= 10 && !g.flags.mokhu) { g.flags.mokhu = d; info(g, 'Mười tầng rồi, tính chuyện xa hơn', 'Dì May nghe có mấy miếng đất rao bán. Bấm nút bản đồ ở góc phải để coi. Mua hay không tuỳ con, nhà này vẫn chạy bình thường.'); } if (!g.khu) for (const x of GOALSET) if (!g.goals[x.id] && x.ok(g)) { g.goals[x.id] = d; const gift = GIFTS.find((k) => !g.b.dec.includes(k)); if (gift) { g.b.dec.push(gift); bust(); } info(g, x.n, `${x.d}${gift ? ` Cả xóm góp tặng: ${DEC[gift].n.toLowerCase()}.` : ''}`); } }
  if (h === 21) chup(g); tienQuay(g, h, rainOn(g, d)); tienMai(g, h); if (h === 22) { dailyStalls(g, rainOn(g, d)); thuNgay(g); } if (h === 23) expire(g); if (h > 5 && h < 24) ambient(g, h);
}
/** Mua thêm một khu trọ, trả về lý do nếu chưa được */
export const muaThem = (g: Game, id: string) => muaKhu(g, id, newGame);
/** Qua khu khác, trả về ván của khu đó */
export const sangKhu = (g: Game, id: string) => doiKhu(g, id, tick);
export const nextStop = (g: Game) => { const a = ymd(today(g)); return dayOf(a.y, a.m, 1); };
export function runDays(g: Game, n: number, each?: (g: Game) => void) { for (let i = 0; i < n * 144; i++) { tick(g); if (each && g.tick % 144 === 78) each(g); } }
export { auto, collectReady, fmtDay, freshFin, post, raining, receive, U, ym };
export type { Attr };
export const avgSat = (g: Game) => { const L = living(g); return L.length ? clamp(L.reduce((s, h) => s + h.sat, 0) / L.length) : 0; };
