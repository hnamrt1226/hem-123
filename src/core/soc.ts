/** Quan hệ tự nảy ra giữa cư dân. Người chơi không ghép đôi ai, chỉ thấy phần đã lộ ra ngoài.
 *  Mỗi cặp người chỉ được xét một ngày trong tháng nên nhẹ, và kết quả chỉ phụ thuộc seed. */
import type { Game, HH, Pair, Person, Soc, Unit } from './types';
import { BOY, GIRL, HABIT, TASTE, TRAIT } from '../content/people';
import { NATION } from '../content/foreign';
import { HOBBY, SHOP } from '../content/house';
import { KE, KEW } from '../content/quanhe';
import { clamp, hash, pick, rint, rnd } from './rng';
import { ym, ymd } from './cal';
import { today } from './money';
import { conH, living, U } from './home';
import { kindOf } from './fam';

export interface Who { p: Person; h: HH; u: Unit }
export const FRN = ['Người lạ', 'Biết mặt', 'Hàng xóm xã giao', 'Hàng xóm thân thiện', 'Bạn bè', 'Bạn thân'];
export const GHN = ['', 'Hơi khó chịu', 'Không ưa nhau', 'Hay xích mích', 'Ghét nhau', 'Cạch mặt'];
export const TINHN: Record<string, string> = { timhieu: 'Đang tìm hiểu', yeu: 'Đang hẹn hò', chung: 'Sống chung', cuoi: 'Đã kết hôn' };
export const keyOf = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);
export const soc = (g: Game): Soc => { if (!g.soc) { g.soc = { p: {}, ym: '', hap: 0, big: 0, last: 0, q: [], wait: [] }; legacy(g); } return g.soc; };
export const pairOf = (g: Game, a: string, b: string): Pair | undefined => soc(g).p[keyOf(a, b)];
export const headP = (g: Game, h: HH) => g.people[h.mem[0]];
/** Người có thể kết giao: người lớn. Ở ghép thì từng người, nhà có gia đình thì người đứng tên. */
export function folk(g: Game): Who[] {
  const o: Who[] = []; for (const h of living(g)) { const u = U(g, conH(g, h.id)!.u); if (!u) continue; const all = kindOf(h) === 'Ở ghép' || h.tags.includes('gop'); h.mem.forEach((m, i) => { const p = g.people[m]; if (p && p.age !== 'kid' && (all || i === 0)) o.push({ p, h, u }); }); } return o;
}
export const whoIs = (g: Game, id: string): Who | undefined => { for (const h of living(g)) if (h.mem.includes(id)) { const u = U(g, conH(g, h.id)!.u); return u && g.people[id] ? { p: g.people[id], h, u } : undefined; } return undefined; };
export const sexOf = (p: Person): 'b' | 'g' => { const N = p.from ? NATION[p.from] : null, w = p.n.split(' ').pop()!; if (N) return N.b.includes(p.n) ? 'b' : N.g.includes(p.n) ? 'g' : BOY.has(w) ? 'b' : 'g'; return BOY.has(w) || /^(Chú|Ông|Anh) /.test(p.n) ? 'b' : GIRL.has(w) || /^(Cô|Bà|Chị) /.test(p.n) ? 'g' : hash('gt', p.id) % 2 ? 'b' : 'g'; };
/** Xu hướng cố định theo người: phần lớn thích khác giới, một phần thích cùng giới hoặc cả hai */
export const likes = (g: Game, p: Person, q: Person) => { const r = rnd(g.seed, p.id, 'xh'), same = sexOf(p) === sexOf(q); return r < .07 ? same : r < .13 ? true : !same; };
const busy = (g: Game, id: string, but?: Pair) => Object.values(soc(g).p).some((x) => x !== but && x.tinh && (x.a === id || x.b === id));
/** Đủ 18 tuổi, đang độc thân, hợp xu hướng, không cùng nhà gốc, không đang ghét nhau */
export function canLove(g: Game, P: Pair, A: Who, B: Who): boolean {
  if (A.p.age === 'kid' || B.p.age === 'kid' || (A.p.age === 'old') !== (B.p.age === 'old') || /học sinh/.test(A.p.job + B.p.job) || P.tg.includes('ruot') || P.gh > 2 || P.ex) return false;
  const one = (w: Who) => ['Một mình', 'Ở ghép'].includes(kindOf(w.h)) && !['anhem', 'chiem'].includes(w.h.type); return (A.h === B.h || (one(A) && one(B))) && likes(g, A.p, B.p) && likes(g, B.p, A.p) && !busy(g, A.p.id, P) && !busy(g, B.p.id, P);
}
const NOISY = (w: Who) => w.h.hobby === 'nhac' || (HABIT[w.p.habit]?.fx.some(([k, v]) => k === 'quiet' && v <= -3) ?? false);
/** Lý do hai người dễ đụng nhau, lấy từ thói quen thật của họ */
export function clash(g: Game, A: Who, B: Who): string {
  const one = (a: Who, b: Who): string => {
    if (NOISY(a) && ((TASTE[b.h.taste].w.quiet ?? 0) >= 2 || b.p.shift === 'n')) return 'on'; if (b.h.pet && !a.h.pet && rnd(g.seed, a.p.id, 'sothu') < .16) return 'thu'; if ((a.h.hobby === 'bep' || /nấu|hành|đốt/.test(a.p.habit)) && (TASTE[b.h.taste].w.clean ?? 0) >= 3) return 'mui'; if ((/thùng|sưu tầm|ve chai/.test(a.p.habit) || a.h.hobby === 'ban') && ['gon', 'riengtu'].includes(b.h.taste)) return 'bua'; if (a.h.bikes > 1 && b.h.taste === 'mexe') return 'xe'; if (a.p.shift === 'n' && b.p.shift === 'm') return 'gio'; return ''; };
  const s = (w: Who) => g.stalls.find((x) => x.st === 'active' && x.v.h === w.h.id), sa = s(A), sb = s(B); if (sa && sb && SHOP[sa.model].food && SHOP[sb.model].food) return 'quan'; return one(A, B) || one(B, A);
}
const CLN: Record<string, string> = { on: 'tiếng ồn ban đêm', thu: 'chuyện thú cưng', mui: 'mùi nấu ăn', bua: 'đồ đạc để ngoài hành lang', xe: 'chỗ để xe', gio: 'giờ giấc ngược nhau', quan: 'giành khách mua hàng', '': 'vài chuyện vặt' }; export const causeN = (c: string) => CLN[c] ?? CLN[''];
/** Khả năng quen nhau trong một tháng, tính từ khoảng cách và chỗ hay gặp */
export function meetP(g: Game, A: Who, B: Who): number {
  const intro = +(TRAIT[A.p.trait].soc < 0) + +(TRAIT[B.p.trait].soc < 0), hall = g.b.roof.length > 0 || g.stalls.some((s) => s.st === 'active' && s.spot.startsWith('san')) || g.b.units.some((u) => u.st === 'fac');
  let r = A.h === B.h ? 100 : A.u.f === B.u.f ? (A.u.c + A.u.w === B.u.c || B.u.c + B.u.w === A.u.c ? 30 : 15) : hall ? 12 : 3; if (A.h.hobby === B.h.hobby) r += 10; if (A.h.pet && B.h.pet) r += 8; if (A.p.shift === B.p.shift && A.p.shift !== 'd') r += 5; r -= intro === 2 ? 10 : intro ? 5 : 0; if (/công tác/.test(A.h.type + B.h.type) || A.h.type === 'congtac' || B.h.type === 'congtac') r *= .6; return Math.max(1, r) / 100;
}
function make(g: Game, A: Who, B: Who): Pair {
  const [a, b] = A.p.id < B.p.id ? [A, B] : [B, A], K = [g.seed, a.p.id, b.p.id] as const, d = today(g), tg: string[] = []; if (a.h.hobby === b.h.hobby) tg.push('sothich'); if (a.p.job === b.p.job || rnd(...K, 'lam') < .03) tg.push('lam');
  const c = clash(g, a, b), f = clamp(32 + rnd(...K, 'hop') * 40 + (a.h.hobby === b.h.hobby ? 13 : 0) + (a.h.taste === b.h.taste ? 7 : 0) + (a.p.trait === b.p.trait ? 5 : 0) - (c ? 20 : 0));
  return (soc(g).p[keyOf(a.p.id, b.p.id)] = { a: a.p.id, b: b.p.id, fr: 1, k: 8, l: [Math.round(f * .5), Math.round(f * .45 + rnd(...K, 'l') * 10)], t: 10, f: Math.round(f), p: [rint(100, ...K, 'p1'), rint(100, ...K, 'p2')], x: [0, 0], s: [0, 0], tinh: '', gh: 0, tg, n: 1, d0: d, st: d, seen: false, mem: [], cs: c || undefined });
}
export const note = (P: Pair, d: number, t: string) => { P.mem.push({ d, t }); if (P.mem.length > 14) P.mem.splice(1, 1); };
/** Quan hệ hiện ra ngoài của một cặp. me = người đang xem, để biết ai thầm thích ai. */
export function links(P: Pair, me: string): string[] {
  const o: string[] = [], i = P.a === me ? 0 : 1; if (P.tinh) o.push(TINHN[P.tinh]); else if (P.ex) o.push('Người yêu cũ'); else if (P.seen && P.s[i] === 2) o.push('Đang thích thầm'); else if (P.seen && P.s[i] === 1) o.push('Có thiện cảm'); else if (P.seen && P.s[1 - i] === 2) o.push('Được thích thầm');
  if (P.gh) o.push(GHN[P.gh]); else if (P.tg.includes('hoagiai')) o.push('Đã hoà giải'); if (P.tg.includes('ruot')) o.push('Người nhà'); else if (P.tg.includes('phong') && !P.tinh) o.push('Bạn cùng phòng'); if (P.fr >= 2 && !P.tinh && P.gh < 3) o.push(FRN[P.fr]); if (P.tg.includes('lam')) o.push('Cùng chỗ làm'); if (P.tg.includes('sothich') && P.fr >= 3) o.push('Cùng sở thích'); if (P.cs === 'quan') o.push('Đối thủ buôn bán'); if (P.f < 28 && !P.gh && P.fr > 1) o.push('Không hợp tính'); if (!o.length) o.push(FRN[P.fr]); return o;
}
const loud = (P: Pair) => (P.tinh ? 60 : 0) + (P.ex ? 30 : 0) + P.gh * 9 + (P.fr >= 4 ? 20 : P.fr === 3 ? 6 : 0) + (P.s[0] + P.s[1]) * 6;
/** Những quan hệ đáng kể mà cả xóm đã biết của một nhà */
export function known(g: Game, h: HH): { P: Pair; me: string; o: Who }[] {
  return Object.values(soc(g).p).filter((P) => (h.mem.includes(P.a) || h.mem.includes(P.b)) && (P.seen || P.tinh === 'chung' || P.tinh === 'cuoi') && (P.fr >= 3 || P.gh || P.tinh || P.ex || P.s[0] || P.s[1])).sort((x, y) => loud(y) - loud(x)).map((P) => { const me = h.mem.includes(P.a) ? P.a : P.b; return { P, me, o: whoIs(g, me === P.a ? P.b : P.a)! }; }).filter((x) => x.o);
}
/** Khách quen của quầy trong hẻm, tính lại được từ người và quầy */
export const regular = (g: Game, h: HH) => (today(g) - h.since < 45 ? [] : g.stalls.filter((s) => s.st === 'active' && s.v.h !== h.id && today(g) - s.start > 30 && rnd(g.seed, h.id, s.id, 'quen') < (SHOP[s.model].food ? .4 : .12)).slice(0, 2));
export const loverOf = (g: Game, h: HH): { P: Pair; o: Who } | undefined => { for (const P of Object.values(soc(g).p)) if (P.tinh === 'yeu' || P.tinh === 'cuoi' || P.tinh === 'chung') { const i = h.mem.includes(P.a) ? P.b : h.mem.includes(P.b) ? P.a : ''; if (i) { const o = whoIs(g, i); if (o && o.h !== h) return { P, o }; } } return undefined; };
/** Điểm chung của một cặp để tính độ vui của hai nhà, −60 tới 100. Không hiện ra màn hình. */
const score = (P: Pair) => clamp(P.gh ? -14 * P.gh : [0, 4, 14, 32, 52, 76][P.fr] + (P.tinh ? 40 : 0) - (P.ex ? 20 : 0), -60, 100);
function sync(g: Game) { const at: Record<string, string> = {}; for (const h of living(g)) { h.rel = {}; for (const m of h.mem) at[m] = h.id; } for (const P of Object.values(soc(g).p)) { const x = at[P.a], y = at[P.b]; if (!x || !y || x === y) continue; const s = score(P), A = g.hhs[x], B = g.hhs[y]; if (A.rel[y] === undefined || Math.abs(s) > Math.abs(A.rel[y])) A.rel[y] = B.rel[x] = s; } }
/** Bản lưu cũ chỉ có một con số cho mỗi hai nhà: đổi sang quan hệ mới, không mất ai đang yêu nhau */
function legacy(g: Game) {
  const F = folk(g), d = today(g); for (const A of F) for (const B of F) if (A.p.id < B.p.id && A.h !== B.h) { const v = A.h.rel?.[B.h.id], yeu = A.h.tags.includes('yeu:' + B.h.id); if (A.p.id !== A.h.mem[0] || B.p.id !== B.h.mem[0] || (v === undefined && !yeu)) continue; const P = make(g, A, B); P.fr = v > 75 ? 5 : v > 50 ? 4 : v > 28 ? 3 : v > 8 ? 2 : 1; P.gh = v < -40 ? 3 : v < -15 ? 1 : 0; P.k = Math.max(10, v); P.t = clamp(v); P.seen = P.fr > 2; P.d0 = d - 60; if (yeu) { P.tinh = 'yeu'; P.dy = d - 60; P.seen = true; } }
  for (const h of living(g)) h.tags = h.tags.filter((t) => !t.startsWith('yeu')); home(g);
}
/** Người cùng một nhà luôn biết nhau */
function home(g: Game) { for (const h of living(g)) if (h.mem.length > 1 && (kindOf(h) === 'Ở ghép' || h.tags.includes('gop'))) { const F = h.mem.map((m) => whoIs(g, m)).filter((x): x is Who => !!x && x.p.age !== 'kid'); for (const A of F) for (const B of F) if (A.p.id < B.p.id && !g.soc!.p[keyOf(A.p.id, B.p.id)]) { const P = make(g, A, B); P.fr = 4; P.k = 45; P.t = 40; P.f = Math.max(P.f, 38); P.seen = true; P.tg.push('phong'); if (['anhem', 'chiem'].includes(h.type)) P.tg.push('ruot'); } } }

/* ---------- MỖI NGÀY ---------- */
/** Việc nhỏ tự diễn ra: bong bóng trên đầu hai người, không mở hộp thoại */
function show(g: Game, P: Pair, k: string, big = false): boolean {
  const S = soc(g), d = today(g), A = whoIs(g, P.a), B = whoIs(g, P.b); if (!A || !B || (!big && (S.hap >= 12 || d - S.last < 2))) return false; const L = KE[k], K = [g.seed, P.a, P.b, d, k] as const, i = rint(L.length, ...K), [t, x, y] = L[i], nm = (s: string) => s.replace(/\{A\}/g, A.p.n).replace(/\{B\}/g, B.p.n).replace(/\{ly\}/g, causeN(P.cs ?? '')).replace(/\{mon\}/g, HOBBY[A.h.hobby].n);
  S.hap++; S.last = d; P.seen = true; note(P, d, nm(t)); S.now = { t: g.tick, who: [P.a, P.b], tx: [nm(x), nm(y)], em: KEW[k] ?? 'noi' }; return true;
}
const mark = (g: Game, P: Pair, t: string) => { for (const id of [P.a, P.b]) { const w = whoIs(g, id), o = whoIs(g, id === P.a ? P.b : P.a); if (w && o) w.h.memo.push({ d: today(g), t: t.replace('{X}', o.p.n) }); } };
/** Đẩy một chuyện cần chủ trọ vào hàng chờ của đạo diễn */
export const ask = (g: Game, id: string, a: string, b: string, wait = 0) => { const q = soc(g).q; if (!q.some((x) => x.id === id && x.a === a && x.b === b)) q.push({ id, a, b, d: today(g) + wait }); };
export function yeu(g: Game, P: Pair) { P.tinh = 'yeu'; P.dy = today(g); P.s = [2, 2]; P.gh = 0; P.x = [0, 0]; P.fr = Math.max(P.fr, 4); P.seen = true; P.st = today(g); mark(g, P, 'Bắt đầu hẹn hò với {X}'); note(P, today(g), 'Chính thức hẹn hò'); }
export function boi(g: Game, P: Pair, xau: boolean) { P.tinh = ''; P.ex = today(g); P.s = [0, 0]; P.fr = xau ? 1 : 3; P.gh = xau ? 3 : 0; P.x = xau ? [55, 55] : [15, 15]; P.st = today(g); P.seen = true; mark(g, P, 'Chia tay {X}'); note(P, today(g), xau ? 'Chia tay, không nhìn mặt nhau' : 'Chia tay, vẫn chào nhau'); }
export function hoa(g: Game, P: Pair) { if (P.gh || P.x[0] > 25 || P.x[1] > 25) { P.tg = [...P.tg.filter((t) => t !== 'hoagiai'), 'hoagiai']; note(P, today(g), 'Làm hoà'); } P.gh = 0; P.x = [0, 0]; P.t = clamp(P.t + 12); P.st = today(g); P.seen = true; }
export function xich(g: Game, P: Pair, n: number) { P.seen = true; P.st = today(g); if (n < 0) { P.gh = Math.max(0, P.gh + n); P.x = [P.x[0] * .5, P.x[1] * .5]; return; } P.gh = Math.min(5, P.gh + n); P.x = [clamp(P.x[0] + 18 * n), clamp(P.x[1] + 18 * n)]; note(P, today(g), 'Cãi nhau vì ' + causeN(P.cs ?? '')); }
export function gan(g: Game, P: Pair, n = 1) { P.k = clamp(P.k + 10 * n); P.t = clamp(P.t + 8 * n); P.l = [clamp(P.l[0] + 6 * n), clamp(P.l[1] + 6 * n)]; if (P.gh && n > 1) P.gh--; const need = [0, 0, 14, 32, 52, 999]; if (P.fr < 4 && P.k >= need[P.fr + 1]) { P.fr++; P.st = today(g); } if (n > 1 && P.fr < 3) P.fr++; if (n > 1) P.seen = true; }
/** Lấy cặp của hai người, chưa quen thì cho quen luôn (sự kiện bắt họ gặp nhau) */
export function meet(g: Game, a: string, b: string): Pair | undefined { const A = whoIs(g, a), B = whoIs(g, b); return !A || !B || a === b ? undefined : pairOf(g, a, b) ?? make(g, A, B); }

function romance(g: Game, P: Pair, A: Who, B: Who, K: (string | number)[]): boolean {
  const d = today(g), S = soc(g); if (P.tinh === 'timhieu') { if (d - (P.dt ?? d) < 30 || S.big >= 2) { if (show(g, P, 'timhieu')) gan(g, P); return true; } if (rnd(...K, 'hoi') < .4) { ask(g, 'R11', P.a, P.b); return true; } if (rnd(...K, 'to') < .42 + P.f / 260) { S.big++; yeu(g, P); show(g, P, 'toido', true); if (rnd(...K, 'cc') < .45) ask(g, 'R13', P.a, P.b, 3); } else { P.tinh = ''; P.s = [0, 0]; show(g, P, 'tuchoi', true); if (rnd(...K, 'cb') < .3) ask(g, 'R12', P.a, P.b, 2); } return true; }
  const can = [0, 1].filter((i) => P.p[i] > 30 && P.s[i] < 2); if (can.length) { const i = pick(can, ...K, 'ai'); P.s[i as 0 | 1]++; P.st = d; if (P.s[0] && P.s[1] && P.s[0] + P.s[1] > 2 && d - P.d0 >= 30 && P.fr >= 2) { P.tinh = 'timhieu'; P.dt = d; show(g, P, 'timhieu'); } else show(g, P, P.s[i as 0 | 1] === 2 ? (i ? 'thamB' : 'thamA') : 'cam'); return true; }
  const one = P.s[0] === 2 && !P.s[1] ? 0 : P.s[1] === 2 && !P.s[0] ? 1 : -1; if (one >= 0 && d - P.st > 60) { P.s[one as 0 | 1] = 0; P.p[one as 0 | 1] = 20; show(g, P, 'tuchoi', true); if (rnd(...K, 'cb') < .35) ask(g, 'R12', one ? P.b : P.a, one ? P.a : P.b, 2); return true; } return false;
}
/** Hai người đang yêu: giận, về chung, cưới hoặc chia tay */
function couple(g: Game, P: Pair, A: Who, B: Who, K: (string | number)[]) {
  const d = today(g), S = soc(g), days = d - (P.dy ?? d), same = A.h === B.h; P.t = clamp(P.t + 3); if (rnd(...K, 'gian') < .16 + (70 - P.f) / 260) { P.x = [clamp(P.x[0] + 22), clamp(P.x[1] + 18)]; show(g, P, 'gian'); if (same && P.x[0] > 38 && rnd(...K, 'canh') < .5) ask(g, 'R16', P.a, P.b); } else { P.x = [P.x[0] * .6, P.x[1] * .6]; if (rnd(...K, 'vui') < .5) show(g, P, 'yeu'); }
  const bad = P.x[0] + P.x[1] > 90; if (rnd(...K, 'bo') < (bad ? .16 : .011) * (P.tinh === 'cuoi' ? .25 : 1) && S.big < 2) { S.big++; const xau = bad && rnd(...K, 'xau') < .55; if (same) ask(g, 'R18', P.a, P.b); else { boi(g, P, xau); show(g, P, 'chiatay', true); if (A.u.f === B.u.f && rnd(...K, 'cu') < .6) ask(g, 'R19', P.a, P.b, 12); } return; }
  if (P.tinh === 'yeu' && !same && days >= 60 && S.big < 2 && d - (P.hc ?? -999) > 75) { const c = [A, B].map((w) => conH(g, w.h.id)!), end = c.some((x) => x.end && x.end - d < 75), save = [A, B].some((w) => /dành|tiết|cưới|mua/.test(w.p.goal)), poor = [A, B].some((w) => w.h.buf < w.h.inc * .3), priv = [A, B].filter((w) => TRAIT[w.p.trait].soc < -3 || w.h.taste === 'riengtu').length; let p = 8 + (save ? 3 : 0) + (P.t > 60 ? 3 : 0) + (days > 240 ? 4 : 0) + (end ? 5 : 0) - (poor ? 3 : 0) - priv * 3 - (A.p.shift !== B.p.shift ? 2 : 0) - (P.x[0] > 20 ? 4 : 0); if (A.h.mem.length + B.h.mem.length > 4) p = 0; if (rnd(...K, 'chung') < p / 100) { S.big++; P.hc = d; ask(g, 'chung', P.a, P.b); } else if (days > 90 && rnd(...K, 'chia') < .04) ask(g, 'R15', P.a, P.b); }
  if ((P.tinh === 'chung' || P.tinh === 'yeu') && days > 330 && !P.cuoi && rnd(...K, 'cuoi') < .06 && S.big < 2) { S.big++; P.cuoi = d; ask(g, 'R20', P.a, P.b); }
}
const pals = (g: Game, id: string) => Object.values(soc(g).p).filter((x) => x.fr === 5 && (x.a === id || x.b === id)).length;
function step(g: Game, P: Pair, A: Who, B: Who) {
  const d = today(g), K = [g.seed, P.a, P.b, ym(d)], S = soc(g); P.n++; P.x = [P.x[0] * .86, P.x[1] * .86]; if (P.tinh && P.tinh !== 'timhieu') { couple(g, P, A, B, K); return; }
  P.cs = clash(g, A, B) || undefined; const near = meetP(g, A, B) >= .12, intro = TRAIT[A.p.trait].soc < 0 || TRAIT[B.p.trait].soc < 0, lv = canLove(g, P, A, B), m = near ? 1 : .45;
  const w = { gan: 22 * (.45 + P.f / 75) * (intro ? .75 : 1) * m * (P.gh > 2 ? .25 : 1), xich: 10 * (1.7 - P.f / 75) * (P.cs ? 1.9 : 1) * m * (P.gh ? 1.6 : 1), yeu: lv && !P.gh && P.fr >= 2 ? 10 * (P.f / 50) * (P.tinh ? 5 : P.s[0] || P.s[1] ? 3.6 : 1) * m : 0, than: P.fr === 4 && !P.gh && P.t > 52 && P.f > 58 && pals(g, P.a) < 3 && pals(g, P.b) < 3 ? 5 : 0, ghet: P.f < 44 || P.cs || P.gh > 1 ? 3 * (P.cs ? 2 : 1) * (P.gh > 2 ? 2 : 1) * m : 0, dac: 4 * m }; let r = rnd(...K, 'w') * (50 + Object.values(w).reduce((a, b) => a + b, 0)), k = ''; for (const x in w) { r -= w[x as keyof typeof w]; if (r < 0) { k = x; break; } }
  if (k === 'gan' && P.gh) { /* đang giận nhau thì không tự nhiên thân mật, chỉ nguôi dần, hết giận mới có cảnh làm hoà */ if (rnd(...K, 'dich') < .4 && !--P.gh) { hoa(g, P); show(g, P, 'hoa', true); } }
  else if (k === 'gan') { const f0 = P.fr; gan(g, P); if (P.fr > f0 && P.fr >= 3) show(g, P, P.fr === 4 ? 'ban' : 'quen'); else if (P.fr >= 3 && rnd(...K, 'hien') < .4) show(g, P, P.tg.includes('sothich') ? 'sothich' : 'giup'); if (P.fr >= 4 && P.gh === 0 && d - P.d0 > 120 && A.h !== B.h) share(g, P, A, B, K); }
  else if (k === 'xich') { const g0 = P.gh; P.x = [clamp(P.x[0] + 14), clamp(P.x[1] + 10)]; P.t = clamp(P.t - 6); if ((P.cs || P.f < 48) && P.gh < 3 && rnd(...K, 'len') < .36) P.gh++; if (P.gh > g0 || P.gh) show(g, P, P.gh >= 3 ? 'cai' : 'kho'); if (P.gh === 3 && g0 < 3 && !lately(g, KIEU[P.cs ?? ''] ?? 'H02')) ask(g, KIEU[P.cs ?? ''] ?? 'H02', P.b, P.a); }
  else if (k === 'ghet') { if (P.gh < 3 || S.big < 2) { P.gh = Math.min(5, P.gh + 1); P.x = [clamp(P.x[0] + 20), clamp(P.x[1] + 20)]; if (P.gh >= 4) { S.big++; mark(g, P, P.gh === 5 ? 'Cạch mặt {X}' : 'Không ưa {X}'); show(g, P, 'cach', true); if (P.gh === 5 && A.u.f === B.u.f) ask(g, 'H11', P.a, P.b, 6); } else show(g, P, 'kho'); P.fr = Math.min(P.fr, 2); } }
  else if (k === 'than') { P.fr = 5; P.t = clamp(P.t + 15); mark(g, P, 'Thành bạn thân với {X}'); show(g, P, 'than', true); }
  else if (k === 'yeu') romance(g, P, A, B, K);
  else if (k === 'dac') { if (P.gh >= 2) { const e = P.gh > 2 ? 'H15' : 'H14'; if (rnd(...K, 'cuu') < .5 && !lately(g, e)) ask(g, e, P.a, P.b); else { hoa(g, P); show(g, P, 'hoa', true); } } else if (P.gh) { hoa(g, P); show(g, P, 'hoa', true); } else { gan(g, P, 2); show(g, P, 'giup'); } }
  else if (P.gh && !P.cs && rnd(...K, 'nguoi') < .3) P.gh--; else if (P.gh === 1 && P.cs && rnd(...K, 'nguoi') < .12) P.gh = 0;
}
/** Chuyện kiểu này vừa hỏi chủ trọ gần đây thì để họ tự xử với nhau */
const lately = (g: Game, id: string) => today(g) - (g.ev[id] ?? -9999) < 420 || soc(g).q.some((x) => x.id === id);
const KIEU: Record<string, string> = { on: 'H08', mui: 'H07', bua: 'H06', quan: 'H05' };
/** Bạn thân hai phòng muốn dọn về một phòng cho đỡ tiền. Không phải yêu nhau. */
function share(g: Game, P: Pair, A: Who, B: Who, K: (string | number)[]) { const S = soc(g), d = today(g); if (S.big >= 2 || P.tinh || P.gh || loverOf(g, A.h) || loverOf(g, B.h) || P.s[0] || P.s[1] || A.h.mem.length + B.h.mem.length > 3 || kindOf(A.h) !== 'Một mình' || kindOf(B.h) !== 'Một mình' || A.h.pet || B.h.pet || d - (P.hc ?? -999) < 300) return; const tight = [A, B].some((w) => w.p.shift === 's' || w.h.buf < w.h.inc * .7 || w.h.taste === 'reben'); if (rnd(...K, 'ghep') < (tight ? .11 : .035)) { P.hc = d; S.big++; ask(g, 'ghep', P.a, P.b); } }
/** Bạn ở chung lâu ngày sinh chán: xin tách phòng */
function mates(g: Game, P: Pair, A: Who, K: (string | number)[]) { const d = today(g); if (P.tinh || !P.tg.includes('phong') || P.tg.includes('ruot') || d - (P.dc ?? P.d0) < 90) return; if (rnd(...K, 'tach') < .012 + P.gh * .035 + (P.x[0] > 30 ? .03 : 0) && A.h.mem.length === 2) ask(g, 'H13', P.a, P.b); }
export function socialDay(g: Game) {
  const S = soc(g), d = today(g), dd = ymd(d).d, k = ym(d); if (S.ym !== k) { S.ym = k; S.hap = 0; S.big = 0; home(g); } const F = folk(g), by = new Map(F.map((w) => [w.p.id, w]));
  for (const key in S.p) { const P = S.p[key]; if (S.wait.some((w) => g.hhs[w.h]?.mem.includes(P.a) || g.hhs[w.h]?.mem.includes(P.b))) continue; if (!g.people[P.a] || !g.people[P.b] || !by.has(P.a) || !by.has(P.b)) { delete S.p[key]; continue; } if (hash('nq', key) % 28 !== dd - 1) continue; const A = by.get(P.a)!, B = by.get(P.b)!; if (P.fr <= 1 && !P.gh && !P.s[0] && !P.s[1] && !P.ex && meetP(g, A, B) < .1 && d - P.st > 300) { delete S.p[key]; continue; } step(g, P, A, B); if (A.h === B.h) mates(g, P, A, [g.seed, P.a, P.b, k]); }
  for (const A of F) { if (hash('gn', A.p.id) % 28 !== dd - 1) continue; const L = F.filter((B) => B.p.id !== A.p.id && B.h !== A.h && !S.p[keyOf(A.p.id, B.p.id)]), n0 = Object.values(S.p).filter((P) => P.a === A.p.id || P.b === A.p.id).length; let n = 0; for (const B of L.sort((x, y) => meetP(g, A, y) - meetP(g, A, x) || (x.p.id < y.p.id ? -1 : 1))) { if (n >= 2 || n0 + n >= 16) break; if (rnd(g.seed, A.p.id, B.p.id, k, 'gap') < meetP(g, A, B)) { make(g, A, B); n++; } } }
  sync(g);
}
/** Cặp phù hợp cho sự kiện viết tay. Người đầu là vai A. */
export function pairs(g: Game, w: string): [Who, Who][] {
  const o: [Who, Who][] = []; for (const P of Object.values(soc(g).p)) { const A = whoIs(g, P.a), B = whoIs(g, P.b); if (!A || !B || A.h === B.h) continue; const add = (x: boolean, y = x) => { if (x) o.push([A, B]); else if (y) o.push([B, A]); };
    switch (w) { case 'tham': add(P.s[0] === 2 && !P.tinh, P.s[1] === 2 && !P.tinh); break; case 'cam': add(!P.tinh && !P.ex && P.s[0] > 0, !P.tinh && !P.ex && P.s[1] > 0); break; case 'timhieu': add(P.tinh === 'timhieu'); break; case 'yeu': add(P.tinh === 'yeu'); break; case 'cu': add(!!P.ex); break; case 'ban': add(P.fr >= 3 && !P.gh); break; case 'quen': add(P.fr >= 2 && P.gh < 3); break; case 'kho': add(P.gh > 0 && P.gh < 4); break; case 'ghet': add(P.gh >= 3); break; case 'ke': add(A.u.f === B.u.f && Math.abs(A.u.c - B.u.c) <= Math.max(A.u.w, B.u.w)); break; default: throw Error('cặp? ' + w); } } return o;
}
export { TINHN as TINH };
