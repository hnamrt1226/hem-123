/** Dọn nhà: đổi phòng, về chung, ở ghép, tách ra. Tiền phòng, cọc và điện nước đều đi qua sổ như lúc ký bình thường. */
import { gopThu, nhanThu, tachThu, thuOf } from './thu';
import type { Game, HH, Msg, Pair, RoomCon, Term, Unit } from './types';
import { TPL } from '../content/house';
import { clamp, pick, rnd } from './rng';
import { addMonths, fmtDay, nextFirst, ym } from './cal';
import { fmt, issue, nid, post, prorate, receive, short, today } from './money';
import { bust, conH, conOf, jobOn, market, U, vacant, capO } from './home';
import { buildOpt, canTouch, mergeOpt } from './estate';
import { moveOut } from './life';
import { makeHH, purge } from './guest';
import { ask, boi, hoa, meet, note, pairOf, soc, whoIs, yeu } from './soc';

const r5 = (n: number) => Math.round(n / 5e4) * 5e4;
/** Phòng trống nhận được ngay cho n người, không tính phòng đang giữ cho khách */
export const roomsFor = (g: Game, n: number, big = false) => vacant(g).filter((u) => u.st === 'home' && capO(u) >= n && !jobOn(g, u.id) && canTouch(g, u) && !g.guests.some((q) => q.unit === u.id && q.hold) && (!big || u.k === 'canho')).sort((a, b) => market(g, a) - market(g, b));
const clear = (g: Game, u: string) => { g.guests = g.guests.filter((q) => { if (q.unit !== u) return true; purge(g, q.h); return false; }); };
const left = (g: Game, id: string) => { const u = U(g, id); if (u) { u.vac = today(g); u.next = today(g) + 3; } };
/** Chuyển cả nhà sang phòng khác. Hợp đồng và cọc theo người, giá mới tính từ đầu tháng sau. */
export function relocate(g: Game, h: HH, u: Unit, rent?: number) { const c = conH(g, h.id); if (!c || conOf(g, u.id)) return false; const d = today(g), o = c.u; clear(g, u.id); c.u = u.id; c.vao = d; left(g, o); U(g, o)?.hist.push({ d, t: `${h.name} chuyển sang phòng ${u.id}` }); u.hist.push({ d, t: `${h.name} chuyển từ phòng ${o} qua` }); if (rent && rent !== c.rent) c.nextRent = { rent, day: nextFirst(d) }; h.memo.push({ d, t: `Đổi từ phòng ${o} sang ${u.id}` }); g.scene = { id: 'chuyennha', t: g.tick, who: [h.id] }; bust(); return true; }
/** Phòng trống hợp nhất để đổi cho một nhà, xa người đang mâu thuẫn nếu có */
export function better(g: Game, h: HH, cheap = false, away?: HH): Unit | undefined { const c = conH(g, h.id); if (!c) return; const f = away && conH(g, away.id) ? U(g, conH(g, away.id)!.u)!.f : -9; return roomsFor(g, h.mem.length).filter((u) => market(g, u) <= (cheap ? c.rent * .97 : Math.max(h.max, c.rent))).sort((a, b) => (away ? Math.abs(b.f - f) - Math.abs(a.f - f) : 0) || Math.abs(market(g, a) - c.rent) - Math.abs(market(g, b) - c.rent))[0]; }
export function swap(g: Game, a: HH, b: HH) { const x = conH(g, a.id), y = conH(g, b.id); if (!x || !y || a.mem.length > capO(U(g, y.u)!) || b.mem.length > capO(U(g, x.u)!)) return false; const t = x.u; x.u = y.u; y.u = t; x.vao = y.vao = today(g); for (const h of [a, b]) h.memo.push({ d: today(g), t: `Đổi phòng, giờ ở ${conH(g, h.id)!.u}` }); bust(); return true; }
/** Nhà đã có sẵn trong xóm nhận một phòng: thu cọc một tháng và tiền từ hôm nay tới cuối tháng */
export function moveIn(g: Game, h: HH, u: Unit, rent: number, term: Term = 6): RoomCon | null {
  if (u.st !== 'home' || conOf(g, u.id)) return null; const d = today(g); clear(g, u.id); const c: RoomCon = { id: nid(g, 'c'), u: u.id, h: h.id, rent, dep: rent, term, start: d, end: term ? addMonths(d, term) : null, st: 'active', leave: null }; g.con.push(c); h.st = 'in'; post(g, 'coc', 0, `Nhận cọc ${h.name} · phòng ${u.id}`, { e: rent, at: u.id }); h.buf = Math.max(0, h.buf - rent);
  const v = issue(g, { con: c.id, who: h.id, at: u.id, ym: ym(d), kind: 'thue', label: `Tiền phòng ${u.id} từ ${fmtDay(d)}`, amt: prorate(rent, d), due: d }); if (v) { receive(g, v, v.amt, 'nhận phòng'); h.buf = Math.max(0, h.buf - v.amt); } u.hist.push({ d, t: `${h.name} dọn vào` }); h.memo.push({ d, t: `Dọn vào phòng ${u.id}` }); g.scene = { id: 'chuyennha', t: g.tick, who: [h.id] }; bust(); return c;
}
/** Ngân sách chung của hai nhà: cộng lại rồi bớt, vì chỉ còn trả một chỗ */
export const joint = (a: HH, b: HH) => ({ ok: r5((a.ok + b.ok) * .8), max: r5((a.max + b.max) * .82) });
/** Hai hộ về một phòng. b trả phòng, được quyết toán và trả cọc; đồ đạc, xe, thú cưng theo về nhà a. */
export function join(g: Game, a: HH, b: HH, love = true, o: { u?: Unit; rent?: number } = {}): boolean {
  const ca = conH(g, a.id), cb = conH(g, b.id), n = a.mem.length + b.mem.length; if (!ca || !cb || a === b) return false; const u = o.u ?? U(g, ca.u)!; if (n > capO(u)) return false; const d = today(g), mem = [...b.mem], J = joint(a, b), own = b.own, bikes = b.bikes, buf = b.buf, pet = thuOf(b), P = meet(g, a.mem[0], b.mem[0]);
  for (const w of g.vows) if (w.h === b.id && w.st === 'open') w.h = a.id; b.own = []; cb.leave = null; ca.leave = null; const st = { ...g.stats }, go = g.ys.go, rep = g.rep; moveOut(g, cb, { early: false, why: 'về chung phòng', refund: true }); g.alumni.pop(); g.stats = st; g.ys.go = go; g.rep = rep; for (const s of g.stalls) if (s.v.h === undefined && s.v.n === b.name) s.v.h = a.id;
  a.mem.push(...mem); b.mem = [mem[0]]; a.bikes += bikes; a.buf += buf * .6; a.inc += Math.round(b.inc * .8); a.ok = Math.max(J.ok, a.ok); a.max = Math.max(J.max, a.max); a.own = [...a.own, ...own.filter((x) => !a.own.includes(x))].slice(0, 5); if (pet.length) gopThu(a, pet);
  a.type = love ? 'doi' : n > 2 ? 'baban' : 'hoban'; a.tags = [...a.tags.map((x) => (x === 'solo' ? 'multi' : x)).filter((x) => !x.startsWith('yeu')), 'gop']; a.memo.push({ d, t: `${b.name} dọn về ở chung` }); a.mods.push({ a: love ? 10 : 6, until: d + 300, why: love ? 'có người ăn cơm cùng' : 'ở chung với bạn thân' });
  if (P) { P.dc = d; P.st = d; P.seen = true; if (love) { if (!P.tinh) yeu(g, P); if (P.tinh !== 'cuoi') P.tinh = 'chung'; } else { P.fr = Math.max(4, P.fr); if (!P.tg.includes('phong')) P.tg.push('phong'); } note(P, d, love ? 'Dọn về chung một nhà' : 'Dọn về ở ghép'); }
  if (o.u && o.u.id !== ca.u) relocate(g, a, o.u, o.rent); else if (o.rent && o.rent !== ca.rent) ca.nextRent = { rent: o.rent, day: nextFirst(d) }; g.scene = { id: 'chuyennha', t: g.tick, who: [a.id] }; bust(); return true;
}
/** Một người rời phòng chung. Có phòng thì ký phòng đó, không thì rời hẻm. */
export function apart(g: Game, h: HH, pid: string, u?: Unit, term: Term = 6): HH | null {
  if (!h.mem.includes(pid) || h.mem.length < 2) return null; const d = today(g), p = g.people[pid], c = conH(g, h.id)!, thu = tachThu(h, pid); h.mem = h.mem.filter((x) => x !== pid); h.name = h.cast && h.mem[0] ? h.name : g.people[h.mem[0]].n; const inc = Math.round(h.inc * .5), buf = h.buf * .45; h.inc -= inc; h.buf -= buf; const k = c.rent > h.max * .9 ? 1 : .72; h.ok = Math.round(Math.max(h.ok * k, c.rent)); h.max = Math.round(Math.max(h.max * k, c.rent * 1.08)); if (h.bikes > h.mem.length) h.bikes--;
  if (h.mem.length === 1) { h.type = 'solo'; h.tags = h.tags.map((x) => (x === 'multi' ? 'solo' : x)).filter((x) => x !== 'gop'); } h.memo.push({ d, t: `${p.n} dọn ra riêng` }); bust(); if (!u) { g.alumni.push({ h: 'x' + pid, n: p.n, look: p.look, job: p.job, unit: c.u, from: c.start, to: d, how: 'dọn ra riêng', tags: [] }); delete g.people[pid]; return null; }
  const nh = makeHH(g, 'tach' + pid + d, u).h, rent = r5(Math.min(market(g, u), Math.max(c.rent, inc * .4))); for (const x of nh.mem) delete g.people[x]; Object.assign(nh, { mem: [pid], name: p.n, type: 'solo', tags: ['solo', p.age], line: '', cast: undefined, secret: '', pet: '', petName: undefined, petCh: undefined, pet2: undefined, bikes: 1, inc, buf: buf + rent, ok: rent, max: r5(rent * 1.15), want: rent, sat: 58, since: d, st: 'in', memo: [{ d, t: `Ra riêng từ phòng ${c.u}` }] }); if (thu.length) nhanThu(nh, thu); moveIn(g, nh, u, rent, term); return nh;
}
/** Mỗi ngày: căn hộ gộp xong thì cặp đang chờ dọn vô */
export function waitDay(g: Game) { const S = soc(g); for (const w of [...S.wait]) { const h = g.hhs[w.h], u = U(g, w.u), drop = () => (S.wait = S.wait.filter((x) => x !== w)); if (!h || today(g) - w.d > 200) { drop(); continue; } if (!u || u.k !== 'canho' || u.st !== 'home' || conOf(g, u.id) || jobOn(g, u.id)) continue; drop(); if (moveIn(g, h, u, w.rent, 12)) { h.since = today(g); h.mods.push({ a: 12, until: today(g) + 300, why: 'có tổ ấm riêng' }); g.chat.push({ d: today(g), m: 600, who: h.name, look: g.people[h.mem[0]].look, h: h.id, t: `Tụi em về nhà mới rồi. Căn ${u.id}, mời cả xóm qua chơi!` }); } } }

/* ---------- CHUYỆN CẦN CHỦ TRỌ QUYẾT ---------- */
export interface Opt { t: string; cost?: number; ok?: boolean; why?: string; run: () => string }
export interface Ask { lines: { w: string; t: string }[]; ch: Opt[] }
const nm = (g: Game, id: string) => g.people[id]?.n ?? '';
const leaveIn = (g: Game, h: HH, n: number, why: string) => { const c = conH(g, h.id); if (c && !c.leave) c.leave = { day: today(g) + n, early: false, why, refund: true }; };
/** Hai nhà muốn về một. kind: chung = người yêu, ghep = bạn thân */
function together(g: Game, m: Msg): Ask | null {
  const love = m.kind === 'chung', A = whoIs(g, m.data.a), B = whoIs(g, m.data.b), P = pairOf(g, m.data.a, m.data.b); if (!A || !B || !P || A.h === B.h || (love && !P.tinh)) return null; const a = A.h, b = B.h, ca = conH(g, a.id)!, cb = conH(g, b.id)!, n = a.mem.length + b.mem.length, J = joint(a, b), d = today(g), up = (r: number) => r5(r * (love ? 1.08 : 1.12)), cap = (u: Unit) => capO(u) >= n;
  const big = roomsFor(g, n, true).filter((u) => Math.min(market(g, u), J.max) > market(g, u) * .7).pop(), side = A.u.f === B.u.f && A.u.k === 'tro' && B.u.k === 'tro' && (A.u.c + 1 === B.u.c || B.u.c + 1 === A.u.c), mo = side ? mergeOpt(g, A.u, B.u) : null, two = love ? 'Hai người' : 'Hai bạn';
  const stay = (h1: HH, h2: HH, c: RoomCon, u: Unit): Opt => { const r = up(c.rent), o = h2 === b ? cb : ca; return { t: `Về phòng ${u.id}, giá mới ${fmt(r)}`, ok: cap(u), why: 'Phòng không đủ chỗ', run: () => { const x = o.u; join(g, h1, h2, love, { rent: r }); return `${two} khiêng đồ trong một buổi chiều. Phòng ${x} trống, cọc phòng đó đã quyết toán. Từ đầu tháng sau phòng ${u.id} đóng ${fmt(r)}.`; } }; };
  const ch: Opt[] = [stay(a, b, ca, A.u), stay(b, a, cb, B.u)]; if (big) { const q = r5(Math.min(market(g, big), J.ok * 1.03)); ch.push({ t: `Mời lên căn hộ ${big.id}, báo giá ${fmt(q)}`, run: () => { join0(g, a, b, love, big, q); return `${two} đi một vòng căn ${big.id} rồi gật. Phòng ${ca.u === big.id ? A.u.id : ca.u} và ${B.u.id} đều trống lại, giá mới ${fmt(q)} từ đầu tháng sau.`; } }); }
  if (mo && love) { const q = r5(Math.min(J.ok, (ca.rent + cb.rent) * .92)); ch.push({ t: `Gộp hai phòng thành căn hộ, giá sau này ${fmt(q)}`, cost: mo.cost, ok: g.cash >= mo.cost && canJob(g, A.u, B.u), why: g.cash < mo.cost ? 'Chưa đủ tiền' : 'Phòng đang có việc khác', run: () => mergeFor(g, a, b, q) }); }
  ch.push({ t: 'Cứ ở hai phòng như cũ', run: () => { P.hc = d; if (rnd(g.seed, m.id, 'di') < (love ? .28 : .12)) { leaveIn(g, a, 30, 'tìm chỗ ở chung'); leaveIn(g, b, 30, 'tìm chỗ ở chung'); return `${two} bàn với nhau một đêm. Sáng hôm sau họ xin trả cả hai phòng sau 30 ngày để tìm chỗ khác.`; } for (const h of [a, b]) h.mods.push({ a: love ? -2 : -1, until: d + 60, why: 'chưa được ở chung' }); return `${two} thấy ở riêng cũng có cái hay. Dép vẫn để hai cửa.`; } });
  const say = love ? [[`Tụi em quen nhau cũng ${P.dy ? Math.max(2, Math.round((d - P.dy) / 30)) : 3} tháng rồi. Giờ tính dọn về chung.`, 'Hai cái nồi cơm mà lúc nào cũng nấu có một.'], ['Tụi em hỏi thiệt, mình về chung một phòng được không ạ?', 'Em hứa không đem hết giày qua. Đem một nửa thôi.']] : [[`Tụi em ở hai phòng mà ngày nào ${B.p.n} cũng qua phòng em ăn cơm. Cho tụi em chuyển qua ở chung được không?`, 'Em rửa chén mà!'], ['Tụi em tính ghép phòng cho đỡ tiền. Bạn thân nên không ngại gì.', 'Có ngại cái tiếng ngáy thôi.']], s = pick(say, g.seed, m.id);
  return { lines: [{ w: a.id, t: s[0] }, { w: b.id, t: s[1] }, { w: '_', t: `Phòng ${A.u.id} đang ${fmt(ca.rent)}, phòng ${B.u.id} đang ${fmt(cb.rent)}. ${two} gom lại trả được khoảng ${short(J.ok)} một tháng.` }], ch };
}
/** Về căn hộ trống: dời nhà a trước cho đủ chỗ rồi mới nhập nhà b */
function join0(g: Game, a: HH, b: HH, love: boolean, u: Unit, q: number) { relocate(g, a, u, q); join(g, a, b, love); }
const canJob = (g: Game, x: Unit, y: Unit) => !jobOn(g, x.id) && !jobOn(g, y.id);
function mergeFor(g: Game, a: HH, b: HH, q: number): string {
  const ca = conH(g, a.id)!, x = U(g, ca.u)!, y = U(g, conH(g, b.id)!.u)!, st = g.stats.left, go = g.ys.go, rep = g.rep; const o = mergeOpt(g, x, y); if (g.cash < o.cost) return 'Chưa đủ tiền làm.'; join(g, a, b, true); const al = g.alumni.length; ca.leave = null; const own = a.own; a.own = []; moveOut(g, ca, { early: false, why: 'chờ căn hộ mới', refund: true }); a.own = own; while (g.alumni.length > al) g.alumni.pop(); g.stats.left = st; g.ys.go = go; g.rep = rep;
  if (!buildOpt(g, o)) { moveIn(g, a, x, q, 12); return 'Đội thợ chưa nhận được việc, nên hai người dọn về một phòng trước.'; } soc(g).wait.push({ h: a.id, u: o.ids[0], rent: q, d: today(g) }); g.scene = { id: 'chuyennha', t: g.tick, who: [] }; return `Hai người trả cả hai phòng, về nhà ba mẹ ở tạm. Đội thợ đập bức tường giữa, khoảng ${o.days} ngày nữa xong thì họ dọn vô căn mới với giá ${fmt(q)}.`;
}
/** Người ở chung muốn tách. why: H13 = bạn hết hợp, R17 = tạm xa nhau, R18 = chia tay */
function split(g: Game, m: Msg): Ask | null {
  const h = g.hhs[m.ref], P = pairOf(g, m.data.a, m.data.b), y = m.data.why as string; if (!h || h.st !== 'in' || !P || !h.mem.includes(P.a) || !h.mem.includes(P.b)) return null; const go = h.mem.includes(m.data.b) && h.mem[0] !== m.data.b ? m.data.b : h.mem.find((x) => x !== h.mem[0])!, st = h.mem[0], c = conH(g, h.id)!, d = today(g), u = roomsFor(g, 1).filter((x) => x.k === 'tro' && market(g, x) < h.inc * .35)[0], A = nm(g, st), B = nm(g, go), end = (bad: boolean) => { if (y === 'R18') boi(g, P, bad); else if (y === 'R17') { P.tinh = 'yeu'; P.st = d; P.x = [10, 10]; note(P, d, 'Tạm ở riêng cho nguội'); } else { P.tg = P.tg.filter((t) => t !== 'phong'); P.fr = bad ? 2 : 4; if (bad) P.gh = Math.max(1, P.gh); P.st = d; note(P, d, 'Hết ở chung phòng'); } };
  const ch: Opt[] = []; if (u) ch.push({ t: `Cho ${B} thuê phòng ${u.id} đang trống`, run: () => { const bad = y === 'R18' && rnd(g.seed, m.id, 'x') < .4; end(bad); const n = apart(g, h, go, u, y === 'R17' ? 0 : 6); return `${B} chuyển qua phòng ${u.id}, đóng ${fmt(n ? conH(g, n.id)!.rent : 0)} một tháng và gửi cọc mới. ${A} giữ phòng ${c.u}. ${bad ? 'Hai người hẹn nhau giờ đi cầu thang để khỏi gặp.' : y === 'R17' ? 'Tối đó họ vẫn nhắn nhau: ngủ chưa?' : 'Vẫn chào nhau, có hơi ngượng.'}`; } });
  ch.push({ t: `${B} tìm chỗ ngoài, ${A} ở lại`, run: () => { end(false); apart(g, h, go); return `${B} kéo vali ra cổng, quay lại chào từng nhà. ${A} ở lại phòng ${c.u} một mình, hợp đồng và cọc giữ nguyên.`; } });
  ch.push({ t: 'Khoan đã, ở thêm một tháng cho nguội', run: () => { if (rnd(g.seed, m.id, 'lanh') < (y === 'R18' ? .3 : .45) + P.f / 400) { hoa(g, P); P.dc = d; h.mods.push({ a: 5, until: d + 90, why: 'làm hoà rồi' }); return `Một tháng chưa hết, hai người đã nấu chung nồi canh. Không ai nhắc chuyện dọn nữa.`; } P.x = [40, 40]; ask(g, y, P.a, P.b, 30); h.mods.push({ a: -7, until: d + 40, why: 'ở chung mà ngột ngạt' }); return `Phòng ${c.u} chia đôi bằng một sợi dây phơi. Chắc tháng sau họ lại hỏi.`; } });
  ch.push({ t: 'Trả phòng luôn, cho nhận lại cọc', run: () => { end(true); leaveIn(g, h, 7, 'không ở chung nữa'); g.rep = clamp(g.rep + 1); return `Hai người dọn dẹp trong một tuần rồi trả phòng ${c.u}. Cọc trả đủ theo hợp đồng.`; } });
  const S: Record<string, [string, string, string]> = { H13: [`Em với ${B} ở chung mà giờ không ai nói với ai. Cho tụi em ở riêng nha?`, 'Dạ hồi đó tụi em chưa biết tính nhau.', 'Cái nồi cơm chung đang được dán tên cả hai người.'], R17: [`Tụi em cần ở riêng ít bữa. Chưa phải chia tay đâu.`, 'Có phòng nào cho em thuê ngắn ngắn không?', 'Hai người ngồi hai đầu băng ghế, ở giữa để vừa một cái gối.'], R18: ['Tụi em dừng lại rồi. Giờ tính chuyện cái phòng.', 'Em lấy cái quạt thôi, còn lại để đó.', 'Trong phòng, đồ đạc đã chia thành hai góc.'] }; const L = S[y] ?? S.H13;
  return { lines: [{ w: st, t: L[0] }, { w: go, t: L[1] }, { w: '_', t: `${L[2]} Tiền phòng ${fmt(c.rent)}, cọc đã nhận ${c.dep ? fmt(c.dep) : 'không có'}.` }], ch };
}
export const ASKK = ['chung', 'ghep', 'tach']; export const ASKN: Record<string, string> = { chung: 'Về chung một nhà', ghep: 'Xin ở ghép', H13: 'Đôi bạn hết thân', R17: 'Tạm thời ở riêng', R18: 'Đường ai nấy đi' };
export const homeAsk = (g: Game, m: Msg): Ask | null => (m.kind === 'tach' ? split(g, m) : together(g, m));
export type { Pair };
