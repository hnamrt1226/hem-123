import type { Game, Guest, HH, Person, RoomCon, Term, Unit } from './types';
import { phiThang } from './guixe';
import { applicants } from '../tenants.mjs';
import { BOY, CAST, CTX, GIRL, KIDS, GOALS, HABITS, JOB, JOBS, MID, NAMES, TASTE, TASTES, TRAIT, TRAITS, TYPES } from '../content/people';
import { FGOAL, FJOB, NATION } from '../content/foreign';
import { HOBBY, SLOT, TPL } from '../content/house';
import { PAYSAY } from '../content/thoughts';
import NEGO from '../content/nego.txt?raw';
import { clamp, hash, pick, rint, rnd, weighted } from './rng';
import { addMonths, firstOf, fmtDay, nextFirst, season, ym } from './cal';
import { fmt, issue, nid, post, prorate, receive, today } from './money';
import { slotCost } from './estate';
import { noi, xung } from './xung';
import { PETS, TENTHU } from './thu';
import { BEP, lift, bikesNow, bikeCap, baiLv, attrs, bust, withFin, conOf, finish, fit, interest, market, segment, U, vacant, capO, thieuGac } from './home';

export interface Style { id: string; n: string; me: string; l: Record<string, string[]> }
export const STYLES: Style[] = (() => { const o: Style[] = []; for (const l of NEGO.replace(/\r/g, '').split('\n')) { if (!l) continue; if (l[0] === '#') { const [id, n, me] = l.slice(2).split('|'); o.push({ id, n, me, l: {} }); } else { const i = l.indexOf('|'), s = o[o.length - 1]; (s.l[l.slice(0, i)] ??= []).push(l.slice(i + 1)); } } return o; })();
export const STYLE = Object.fromEntries(STYLES.map((s) => [s.id, s]));
const HOB = Object.keys(HOBBY);
const NGHE = { bep: /bếp|bánh|mắm|quán ăn/, may: /văn phòng|kế toán|lập trình|phiên dịch|biên tập|thiết kế|nghiên cứu|giáo viên|gia sư|kiến trúc|quảng cáo|online|sinh viên|học sinh|tổng đài/, nhac: /đàn|nhạc|lồng tiếng|chương trình|âm thanh|piano/ };
const ON = ['hay nấu khuya', 'rủ bạn xem bóng đá', 'nói điện thoại to', 'mê hát nhưng ngại hàng xóm', 'hay tổ chức sinh nhật', 'ngồi hóng mát tới khuya'], BUA = ['mua đồ theo thùng', 'sưu tầm đồ cũ', 'gom ve chai'];
/** Nhà này có nấu ăn hay không. Không nấu thì không đòi bếp và không than chuyện bếp. */
/** Cộng với kiểu khách nuôi thú thì vừa tròn 15% hộ mới có thú cưng */
const TILETHU = .1;
export const nauAn = (g: Game, h: HH) => h.taste === 'bepnuc' || h.hobby === 'bep' || /nấu/.test(g.people[h.mem[0]]?.habit ?? '') || h.tags.includes('kid') || h.type === 'bachau';
const gioCa = (job: string, shift: string) => (shift === 'n' ? 'dem' : shift === 'f' ? 'nha' : NGHE.may.test(job) ? 'ban' : 'di');
/** Gu có hợp nghề, kiểu nhà và thói quen không. Chỉ loại những cặp nói ngược nhau, còn lại vẫn ngẫu nhiên. */
export function guOk(taste: string, o: { job: string; shift: string; type: string; kid: boolean }): boolean {
  const ca = gioCa(o.job, o.shift); if (taste === 'giutre') return o.kid; if (taste === 'nguoilam') return ca === 'nha' || o.shift === 's' || NGHE.may.test(o.job); if (taste === 'giatdo') return ca !== 'nha'; if (taste === 'reben') return !o.kid && ca !== 'nha' && o.type !== 'kinhdoanh'; if (taste === 'nghesi') return !o.kid; return true;
}
export const thoiOk = (habit: string, taste: string) => !((taste === 'yentinh' || taste === 'riengtu') && ON.includes(habit)) && !(taste === 'gon' && BUA.includes(habit));
/** Mục tiêu có hợp hoàn cảnh không */
export function mucOk(x: { n: string; k: string }, o: { type: string; age: string; shift: string; job: string; bikes: number; size: number; pet: string; married: boolean; kind: string }): boolean {
  if (x.k === 'shift') return o.shift === 'n'; if (x.k === 'split') return o.kind === 'Ở ghép'; if (x.n === 'dành tiền mua xe') return o.bikes < Math.max(1, o.size) && o.age !== 'old'; if (x.n === 'để dành cưới') return !o.married && o.age !== 'old' && o.kind !== 'Ở ghép'; if (x.n === 'thi quốc tịch cho con mèo') return /mèo/.test(o.pet);
  if (x.k === 'join') return o.size === 1; if (x.n === 'có khách hàng quen') return o.shift === 'f' || /thợ|chụp|xăm|gia sư|bán/.test(o.job); if (x.n === 'mua đất ở quê') return o.shift !== 's'; if (o.age === 'old') return ['tìm phòng lâu dài', 'viết xong cuốn truyện', 'mua đất ở quê', 'nuôi em học đại học', 'trả hết nợ cũ'].includes(x.n); return true;
}
/** Hoàn cảnh tiền bạc, tính từ tiền nhà, thu nhập và tiền để dành */
export const canhTien = (h: HH) => (h.buf > h.inc * 1.3 ? 'có tiền để dành' : h.ok > h.inc * .37 || h.buf < h.inc * .6 ? 'tiền bạc eo hẹp' : 'thu nhập vừa đủ');
const hobbyOf = (job: string, habit: string, pet: string, taste: string, k: string) => { if (taste === 'nghesi') return 'nhac'; if (taste === 'bepnuc') return 'bep'; if (taste === 'vuoncay') return 'cay'; if (pet && /mèo/.test(pet)) return 'meo'; if (NGHE.nhac.test(job) && taste !== 'yentinh') return 'nhac'; if (NGHE.bep.test(job) || /nấu/.test(habit)) return 'bep'; if (/bán hàng|quần áo|in áo/.test(job) || /thùng/.test(habit)) return 'ban'; if (/hoa|cây/.test(job) || /trồng/.test(habit)) return 'cay'; if (/tóc|móng|xăm|chụp/.test(job)) return 'dep'; return pick(HOB.filter((x) => x !== 'meo' && !(taste === 'yentinh' && x === 'nhac')), k); };

/** Sinh một hộ. Nền tên, ngoại hình, lời hỏi lấy từ src/tenants.mjs rồi mở rộng thành từng cá nhân. */
export function makeHH(g: Game, key: string, u: Unit | null, castId?: string): { h: HH; hag: number } {
  const K = `${g.seed}|${key}`, cast = castId ? CAST.find((c) => c.id === castId)! : null, ctx = CTX[g.ctx], base = applicants(g.seed & 0xffffff, hash(K) % 1e6, 1)[0];
  const cap = u ? capO(u) : 3, m = u ? market(g, u) : 2_500_000;
  const type = cast ? TYPES.find((t) => t.id === cast.type)! : weighted(TYPES.filter((t) => t.s <= cap), (t) => t.w * (cap >= 4 ? (t.s < 2 ? .2 : t.s > 2 || t.k === 'Gia đình' || t.k === 'Cặp đôi' ? 2.5 : 1) : u?.gac ? (t.s < 2 ? .5 : t.id === 'giadinh' ? 3.4 : 2.2) : t.s > 1 ? .9 : 1), K, 'type')!;
  // khách nước ngoài: khoảng một trong tám hộ; ba khách đầu game và người dọn vô ở chung thì không
  const from = !cast && u && type.id !== 'calam' && !/^(dau|mo[AB])/.test(key) && (key.startsWith('nn') || rnd(K, 'fo') < .13) ? pick(Object.keys(NATION), K, 'nat') : '', NA = NATION[from], isF = (i: number) => !!from && !(i === 1 && type.k === 'Cặp đôi' && rnd(K, 'mix') < .45);
  const uni = 1 + (g.mk.ghep - 100) / 100, sz = season(today(g));
  const kids = KIDS[type.id] ?? 0, married = ['vochong', 'moicuoi', 'giadinh', 'giadinh4'].includes(type.id);
  const job0 = cast ? JOB[cast.job] ?? JOBS[0] : weighted(JOBS.filter((j) => (j.shift !== 's' || !(kids || married || type.id === 'congtac' || type.id === 'kinhdoanh')) && (type.id !== 'kinhdoanh' || j.shift === 'f') && (type.id !== 'congtac' || j.shift !== 'f')), (j) => (ctx.jobs.includes(j.n) ? 5 : 1) * (j.shift === 's' ? (sz === 'nhaphoc' ? 3 : 1) * Math.max(.3, uni) * (m > 7e6 ? .2 : 1) : 1) * (m > 9e6 && j.k < 1.05 ? .25 : 1), K, 'job')!;
  const old0 = !cast && type.id === 'solo' && rnd(K, 'old') < .12, F0 = isF(0) ? pick(FJOB.filter((j) => (type.id !== 'kinhdoanh' || j.shift === 'f') && (type.id !== 'congtac' || (j.shift !== 'f' && j.shift !== 's')) && (!(kids || married) || j.shift !== 's')), K, 0, 'fj') : null, jn = F0?.n ?? (old0 ? 'nghỉ hưu' : job0.n), js = F0?.shift ?? (old0 ? 'f' : job0.shift);
  const taste = cast ? cast.taste : weighted(TASTES.filter((t) => guOk(t.id, { job: jn, shift: js, type: type.id, kid: kids > 0 })), (t) => (ctx.tastes.includes(t.id) ? 2.6 : 1) * (t.id === 'giutre' ? 9 : 1), K, 'taste')!.id;
  const trait = cast ? cast.trait : pick(TRAITS, K, 'trait').id, habit = cast ? cast.habit : pick(HABITS.filter((x) => thoiOk(x.n, taste)), K, 'habit').n;
  const pet = cast ? cast.pet : g.pol.pet && (type.id === 'thucung' || rnd(K, 'pet') < TILETHU) ? pick(PETS, K, 'petk') : '';
  // xe: nghề chạy xe và người mê xe thì chắc chắn có, còn lại tuỳ
  const bikes = cast ? cast.bikes : Math.max(/shipper|tài xế/.test(jn) || taste === 'mexe' ? 1 : 0, Math.min(type.s - kids, rint(type.s - kids + 1, K, 'bk')));
  const hop = (x: { n: string; k: string }, age: string, shift: string, job: string) => mucOk(x, { type: type.id, age, shift, job, bikes, size: type.s, pet, married, kind: type.k });
  const goal = cast ? cast.goal : pick(GOALS.filter((x) => hop(x, old0 ? 'old' : 'adult', js, jn)), K, 'goal').n;
  const goalF = (i: number) => pick(FGOAL, K, i, 'fg').n, used = new Set([...Object.values(g.hhs).filter((h) => h.st !== 'out').flatMap((h) => h.mem.map((id) => g.people[id].n)), ...g.recent]);
  const sex = (n: string) => (BOY.has(n.split(' ').pop()!) ? 'b' : GIRL.has(n.split(' ').pop()!) ? 'g' : ''); const nha = new Set<string>(); let lead = cast ? sex(cast.n) : ''; const nameOf = (i: number) => { const pool = isF(i) ? NA : null, want = type.g[i] === 'x' ? (lead === 'b' ? 'g' : lead === 'g' ? 'b' : '?') : type.g[i] ?? '?', fit = (n: string) => want === '?' || sex(n) === want, c = i === 0 && !cast && !pool && fit(base.name) ? base.name : ''; if (c && !used.has(c)) { used.add(c); return c; } if (pool) { const L = [...pool.b, ...pool.g].filter(fit), F = L.filter((q) => !used.has(q)), M = L.filter((q) => !nha.has(q)), n = pick(F.length ? F : M.length ? M : L, K, i, 'fn'); used.add(n); nha.add(n); return n; } for (let t = 0; t < 90; t++) { const n = (t > 30 ? pick(MID, K, i, t, 'm') + ' ' : '') + pick(NAMES, K, i, t); if (!used.has(n) && fit(n)) { used.add(n); return n; } } return pick(NAMES, K, i); };
  const id = nid(g, 'h'), mem: string[] = [], duo = cast ? cast.n.replace(/^(Hai )?(anh|chị) em /i, '').split(/ – | và /) : [];
  for (let i = 0; i < type.s; i++) {
    const kid = i >= type.s - (KIDS[type.id] ?? 0), old = (type.id === 'bachau' && i === 0) || (i === 0 && old0 && !isF(0)) || (cast && i === 0 && cast.look >= 84);
    const F = isF(i), j = F && !kid ? (i === 0 ? F0! : pick(FJOB, K, i, 'fj')) : cast?.id === 'handuy' && i === 1 ? JOB['thợ làm bánh'] : i === 0 ? job0 : kid || type.id === 'bachau' ? JOBS[0] : type.id === 'calam' ? pick(JOBS.filter((x) => x.shift === (job0.shift === 'n' ? 'd' : 'n')), K, i, 'j') : pick(JOBS.filter((x) => !married || x.shift !== 's'), K, i, 'j');
    const p: Person = { id: nid(g, 'p'), n: cast && duo.length === type.s ? duo[i] : i === 0 && cast ? cast.n : nameOf(i), look: i === 0 ? (cast ? cast.look : base.look) : rint(112, K, i, 'look'), job: kid ? 'học trò nhỏ' : old && !cast ? 'nghỉ hưu' : j.n, shift: kid ? 's' : old && !cast ? 'f' : j.shift, trait: i === 0 ? trait : pick(TRAITS, K, i, 'tr').id, habit: kid ? 'đi chân không ngoài hành lang' : F && (i > 0 || /quê/.test(habit)) ? 'thích sửa đèn' : i === 0 ? habit : pick(HABITS.filter((x) => thoiOk(x.n, taste)), K, i, 'h').n, goal: kid ? 'tìm phòng lâu dài' : F ? goalF(i) : i === 0 ? goal : pick(GOALS.filter((x) => hop(x, old ? 'old' : 'adult', j.shift, j.n)), K, i, 'g').n, ...(F ? { from } : {}), off: rint(7, K, i, 'off'), age: kid ? 'kid' : old ? 'old' : j.shift === 's' ? 'young' : !kids && rnd(K, i, 'age') < .35 ? 'young' : 'adult' };
    if (i === 0 && !cast) lead = sex(p.n); g.people[p.id] = p; mem.push(p.id);
  }
  // ngân sách theo hộ: thu nhập × tỉ lệ dành cho nhà, có ngoại lệ hợp lý
  const odd = rnd(K, 'odd'); let ok = cast ? Math.max(cast.budget, 0) : m * (.8 + rnd(K, 'bud') * .46) * (.97 + (g.mk.job - 100) / 500);
  if (cast && u && ok < m * .82) ok = m * (.86 + rnd(K, 'bud') * .12); if (!cast && odd < .05) ok *= .78; if (!cast && odd > .95) ok *= 1.35; if (from) ok *= 1.12; if (!cast) ok *= clamp(1 + ((F0?.k ?? job0.k) - 1) * .22, .92, 1.12);
  ok = Math.round(ok / 50_000) * 50_000; const share = .24 + rnd(K, 'share') * .18, inc = Math.round(ok / share / 100_000) * 100_000, max = Math.round(Math.min(ok * (1.08 + rnd(K, 'mx') * .22), inc * .5) / 50_000) * 50_000;
  const lo = Math.round((ok * (.8 + rnd(K, 'lo') * .08)) / 100_000) * 100_000, hi = Math.round((max * (.95 + rnd(K, 'hi') * .05)) / 100_000) * 100_000;
  const T = TASTE[taste], line = cast ? cast.line : from ? NA.ask.find((x) => !g.recent.includes(x)) ?? pick(NA.ask, K, 'ln2') : (() => { const p2 = T.lines.filter((l) => (!/đồng phục/.test(l) || js !== 'f') && (!/cả hẻm thức/.test(l) || js === 'n') && (!/ừ có con|nhà em biết mở/.test(l) || kids > 0)); const P = [...p2, ...(['dry', 'laundry', 'ac'].includes(base.need) && rnd(K, 'ln') < .3 ? [base.line] : [])]; return P.find((x) => !g.recent.includes(x)) ?? pick(P, K, 'ln2'); })();
  const head = g.people[mem[0]], loi = cast || from ? line : noi(g, line, xung(head)), tags = [type.s === 1 ? 'solo' : 'multi', head.age, ...(mem.some((x) => g.people[x].age === 'kid') ? ['kid'] : []), ...(pet ? ['pet'] : [])];
  const h: HH = { id, name: cast ? cast.n : head.n, mem, type: type.id, taste, hobby: hobbyOf(head.job, habit, pet, taste, K + 'hob'), tags, line: loi, secret: cast ? cast.secret : '', cast: cast?.id, inc, want: Math.round((ok * (.84 + rnd(K, 'w') * .1)) / 50_000) * 50_000, ok, max, pub: [Math.min(lo, hi - 100_000), hi], buf: Math.round(inc * (.35 + rnd(K, 'buf') * 1.6)), payday: pick([1, 3, 5, 10, 15, 25, 28], K, 'pd'), pay: trait === 'dunghen' || trait === 'kytinh' ? 'auto' : trait === 'hayquen' ? 'remind' : weighted(['auto', 'remind', 'payday', 'partial'] as const, (x) => ({ auto: 5, remind: 3, payday: 3, partial: 1 })[x], K, 'pay')!, bikes, pet, petName: pet ? pick(TENTHU, K, 'pn') : undefined, petCh: pet ? mem[0] : undefined, st: 'app', since: 0, sat: 58, why: [], low: 0, late: 0, onTime: 0, gp: 0, own: [], mods: [], memo: [], rel: {}, seen: [] };
  if (cast?.id === 'cuuho') h.petName = 'Đậu'; if (cast?.id === 'rua') h.petName = 'Tốc Độ';
  g.hhs[id] = h; g.recent.push(...mem.map((x) => g.people[x].n), line); while (g.recent.length > 70) g.recent.shift();
  return { h, hag: clamp(TRAIT[trait].hag * .7 + rnd(K, 'hag') * .4, 0, 1) };
}
const MUST = ['yen', 'mang', 'wc', 'xe', 'thu', 'gacthap'], HATE = ['on', 'nong', 'toi', 'cao', 'chat'];
/** Kiểu nói mặc cả chỉ dùng cho người xưng hô hợp. Kiểu viết bằng “em” thì đổi được sang cách xưng khác. */
const kieuOk = (me: string, x: string, nhom: boolean) => me === x || me === 'em' || (me === 'tụi em' && nhom && x === 'em');
export const MUSTN: Record<string, string> = { '': 'Không bắt buộc gì', yen: 'Phải yên để ngủ', mang: 'Mạng phải mạnh', wc: 'Vệ sinh phải kín đáo', xe: 'Có chỗ để xe', thu: 'Được nuôi thú cưng', gacthap: 'Không leo quá tầng 3' };
export const HATEN: Record<string, string> = { on: 'ồn', nong: 'nóng', toi: 'tối', cao: 'leo cao', chat: 'chật' };
/** Khách đợi tới hết tháng rồi thôi. Tới sát cuối tháng (còn dưới 3 ngày) thì đợi luôn hết tháng sau */
export const hanKhach = (d: number) => { const n = nextFirst(d); return (n - d < 4 ? nextFirst(n) : n) - 1; };
export function newGuest(g: Game, u: Unit, key: string, castId?: string): Guest {
  const { h, hag } = makeHH(g, key, u, castId), K = `${g.seed}|${key}`, T = TASTE[h.taste], old = h.tags.includes('old');
  // từ hai người trở lên thì tìm phòng có gác hoặc căn hộ trước, vừa túi tiền mới qua
  if (h.mem.length > 1 && thieuGac(u) && !/^dau/.test(key) && rnd(K, 'gac') < .75) { const v = vacant(g).filter((x) => x.id !== u.id && !thieuGac(x) && capO(x) >= h.mem.length && market(g, x) <= h.max && g.guests.filter((q) => q.unit === x.id).length < 4).sort((x, y) => market(g, x) - market(g, y))[0]; if (v) u = v; }
  const must = h.pet ? 'thu' : old && rnd(K, 'mu') < .7 ? 'gacthap' : g.people[h.mem[0]].shift === 'n' && rnd(K, 'mu') < .6 ? 'yen' : h.taste === 'nguoilam' ? 'mang' : h.taste === 'riengtu' ? 'wc' : h.bikes > 1 || (h.bikes && h.taste === 'mexe') ? 'xe' : rnd(K, 'mu2') < .3 ? pick(MUST.slice(0, h.bikes ? 4 : 3), K, 'mu3') : '';
  // yêu cầu cấp tối thiểu theo kiểu người, giảm bớt theo túi tiền thật
  const nau = nauAn(g, h), need: Record<string, number> = {}, job = g.people[h.mem[0]], cap = u.k === 'canho' ? (h.ok < 6e6 ? 2 : h.ok < 9e6 ? 3 : 5) : h.ok < 2.9e6 ? 2 : h.ok < 4.3e6 ? 3 : 5, want = (o: string) => { for (const x of o.split(' ')) { const [k, n] = [x.slice(0, -1), +x.slice(-1)]; if (!(k === 'kit' && !nau) && Object.keys(need).length < 4 && !need[k] && (u.k === 'canho' || !SLOT[k].apt)) need[k] = Math.max(1, Math.min(cap, n)); } };
  // thứ tự: nét riêng của nhân vật, nghề, rồi mới tới kiểu nhà và túi tiền
  const mat = h.ok < 4.3e6 ? 'cool2' : 'cool3'; if (h.hobby === 'game') want('desk4 cool4'); if (h.hobby === 'dep') want('wc4 ward4 reno3'); if (h.hobby === 'bep') want('kit3 ward2'); if (h.hobby === 'cay') want('decor3');
  want(({ cool: mat, desk: 'desk3', light: 'reno3', kitchen: 'kit3 ward2', store: 'ward3', green: 'decor2', wc: 'wc3', clean: 'wc2', quiet: 'reno3', social: 'living2', dry: 'reno2', safe: 'reno2' } as Record<string, string>)[Object.entries(T.w).sort((a, b) => b[1]! - a[1]!)[0][0]] ?? 'bed1');
  if (job.shift === 's') want('desk2 bed1'); else if (/văn phòng|kế toán|lập trình|phiên dịch/.test(job.job)) want('desk2 cool4 wc3'); if (h.tags.includes('kid') || h.type === 'bachau') want('kit3 living2'); if (['doi', 'vochong', 'moicuoi'].includes(h.type)) want('bed3 wc3'); if (job.from) want('wc3 desk2');
  if (h.ok > 7.5e6 && u.k === 'tro') want('cool4 wc4 reno4 bed4'); else if (h.ok > 12e6) want(nau ? 'living4 kit4 wc4 reno4' : 'living4 wc4 reno4 cool4'); if (Object.keys(need).length < 2) want('bed1');
  const term = (h.tags.includes('kid') || old ? 12 : job.from ? pick([6, 12], K, 'term') : TRAIT[g.people[h.mem[0]].trait].flake > 1.1 ? 0 : pick([0, 6, 6, 12], K, 'term')) as Term;
  const gu: Guest = { h: h.id, unit: u.id, until: hanKhach(today(g)), style: job.from ? 'nuocngoai' : pick(STYLES.filter((s) => s.id !== 'nuocngoai' && kieuOk(s.me, xung(job), h.mem.length > 1 && !h.tags.includes('kid'))), K, 'st').id, hag, urg: rint(100, K, 'urg'), depMax: h.buf > h.ok * 2.4 ? 2 : h.buf > h.ok * 1.25 ? 1 : 0, must, need, hate: pick(HATE.filter((x) => !(x === 'on' && h.taste === 'vuicheo')), K, 'hate'), term, startIn: pick([0, 1, 2, 3, 5], K, 'si'), neg: { round: 0, price: market(g, u), dep: g.pol.dep, term: g.pol.term, prepay: 0, gift: [], move: '', say: '', offer: 0, log: [], st: 'moi' } };
  if (old && /tầng/.test(must)) gu.hate = 'cao'; g.guests.push(gu); { const k = 'hoi' + ym(today(g)); g.flags[k] = (g.flags[k] ?? 0) + 1; } return gu;
}
export interface Look { ok: boolean; fail: string; value: number; /** túi tiền là thứ chặn lại, không phải do phòng */ tui: boolean; likes: string[]; /** chê gì, mỗi điều khách trả bớt bao nhiêu */ dislikes: { t: string; a: number }[]; f: number }
const LIKE: Record<string, string> = { reno: 'Phòng sáng sủa, chắc chắn ghê.', bed: 'Giường này nằm thử là khỏi về.', desk: 'Bàn ghế vầy ngồi làm được lâu.', ward: 'Tủ này chứa hết vali của em.', cool: 'Mát quá, em ngủ được rồi.', decor: 'Có cây xanh, nhìn dịu mắt.', wc: 'Nhà vệ sinh sạch, thích ghê.', living: 'Có chỗ tiếp bạn bè đàng hoàng.', kit: 'Bếp này nấu được món tủ.' };
const MISS: Record<string, string> = { reno: 'Phòng hơi cũ, sửa lại chút là đẹp.', bed: 'Chỗ ngủ hơi sơ sài ạ.', desk: 'Em cần cái bàn tử tế hơn.', ward: 'Đồ em treo ở đâu giờ?', cool: 'Trưa chắc nóng lắm, chưa đủ mát.', decor: 'Phòng thiếu chút màu xanh.', wc: 'Nhà vệ sinh hơi cũ.', living: 'Khách tới chắc ngồi dưới đất.', kit: 'Bếp vầy nấu cho cả nhà hơi khó.' };
const WISH: Record<string, string[]> = { reno: ['', 'sơn sửa lại phòng', 'xây tường gạch, thay cửa kính', 'làm vách cách âm', 'phòng hoàn thiện đẹp'], bed: ['cái nệm', 'cái giường sắt', 'cái giường gỗ', 'cái giường bọc nệm', 'cái giường xịn'], desk: ['bộ bàn ghế', 'bộ bàn gỗ', 'bàn học có kệ', 'bàn làm việc rộng', 'bộ bàn ghế xịn'], ward: ['cái giá treo đồ', 'cái tủ vải', 'cái tủ gỗ', 'cái tủ có gương', 'tủ âm tường'], cool: ['cái quạt', 'quạt trần', 'máy lạnh', 'máy lạnh Inverter', 'điều hoà lọc khí'], decor: ['chậu cây', 'cây với tranh', 'rèm với thảm', 'kệ cây và đèn', 'góc trang trí đẹp'], wc: ['', 'vòi sen và gạch mới', 'lavabo với gương', 'máy nước nóng', 'nhà tắm xịn'], living: ['bàn ghế khách', 'cái sofa', 'sofa với tivi', 'sofa góc', 'phòng khách đẹp'], kit: ['bếp', 'bếp điện', 'tủ bếp', 'bếp đôi, tủ lạnh lớn', 'bếp cao cấp'] };
/** gift ghi dạng "hạng mục:cấp" */
export const giftOf = (s: string) => { const [k, t] = s.split(':'); return { k, t: +t }; };
export const slotName = (s: string) => { const { k, t } = giftOf(s); return WISH[k][t - 1] || SLOT[k].n.toLowerCase(); };
const promised = (u: Unit, gift: string[]) => { const f = { ...u.fin }; for (const s of gift) { const { k, t } = giftOf(s); if ((f[k]?.t ?? 0) < t) f[k] = { t, w: 0 }; } return f; };
/** món còn thiếu đáng xin nhất, theo thứ tự khách coi trọng */
export const missing = (gu: Guest, u: Unit, max = 1e9) => { const f = promised(u, gu.neg.gift); for (const [k, t] of Object.entries(gu.need)) if ((f[k]?.t ?? 0) < t && (u.k === 'canho' || !SLOT[k].apt) && slotCost(u, k, t) <= max) return `${k}:${t}`; return ''; };
/** Khách tự đánh giá phòng: ra giá trị cảm nhận bằng tiền, không vượt khả năng thật */
export const appraise = (g: Game, gu: Guest, u: Unit): Look => (gu.neg.gift.length ? withFin(u, promised(u, gu.neg.gift), () => look(g, gu, u)) : look(g, gu, u));
/** Khách chịu trả bao nhiêu: bắt đầu từ giá hợp lý, mỗi điều chưa ưng thì trừ, mỗi điều hợp ý thì cộng, dư ngân sách thì thêm tối đa 15%, không bao giờ quá túi tiền */
const bepO = (g: Game) => BEP.filter((id) => g.b.sys[id]).length;
/** Người nấu ăn ở phòng trọ thì cần bếp chung của nhà. Trả về bậc bếp đang có, không cần thì undefined */
export const canBep = (g: Game, h: HH, u: Unit) => (u.k !== 'canho' && nauAn(g, h) ? bepO(g) : undefined);
function look(g: Game, gu: Guest, u: Unit): Look {
  const h = g.hhs[gu.h], a = attrs(g, u), f = fit(a, h.taste), m = market(g, u), likes: string[] = [], tru: { t: string; p: number }[] = []; let fail = '', hop = 1.05 + clamp((f - 42) * .004, -.03, .08);
  const che = (t: string, p: number) => { hop -= p; tru.push({ t, p }); };
  if (h.mem.length > capO(u)) fail = `Nhà em ${h.mem.length} người, phòng này chật quá.`;
  if (gu.must === 'yen' && a.quiet < 24) fail = 'Ồn vầy ban ngày em ngủ sao nổi.'; if (gu.must === 'mang' && a.net < 28) fail = 'Mạng yếu quá, em mất việc như chơi.'; if (gu.must === 'wc' && a.wc < 26) fail = 'Nhà vệ sinh vầy em ngại lắm.';
  const cho = bikeCap(g) - bikesNow(g), chat = h.bikes > 0 && cho < h.bikes; if (chat && (gu.must === 'xe' || rnd(g.seed, gu.h, 'hetcho') < .5)) fail = cho > 0 ? `Nhà em ${h.bikes} xe mà bãi còn ${cho} chỗ. Thôi em tìm chỗ khác.` : 'Xe em để đâu? Bãi hết chỗ rồi.'; if (gu.must === 'thu' && !g.pol.pet) fail = `Không cho nuôi thú cưng hả? Con ${h.petName} đi đâu bây giờ.`; if (gu.must === 'gacthap' && u.f > 2 && !g.b.sys.thangmay1) fail = 'Đầu gối này leo không tới đâu con.';
  if ((gu.need.cool ?? 0) >= 3 && (u.fin.cool?.t ?? 0) < 3) fail ||= 'Em cần phòng có máy lạnh, quạt thì chưa đủ mát.';
  const bl = canBep(g, h, u); if (bl === 0) che('Nhà chưa có bếp chung để em nấu ăn.', .04); else if (bl) { hop += .01 * Math.min(3, bl); likes.push('Có bếp chung, em nấu ăn thoải mái.'); }
  for (const [s, n] of Object.entries(gu.need)) { const c = u.fin[s]?.t ?? 0; if (c >= n) { hop += .01; if (c > 2) likes.push(LIKE[s]); } else che(MISS[s], .018 * Math.min(3, n - c)); }
  const bad = { on: a.quiet < 32, nong: a.cool < 32, toi: a.light < 32, cao: u.f > 3 && !g.b.sys.thangmay1, chat: h.mem.length >= capO(u) && capO(u) > 2 }[gu.hate]; if (bad) che({ on: 'Nghe tiếng ồn rõ quá.', nong: 'Trưa chắc nóng lắm.', toi: 'Phòng hơi tối.', cao: 'Leo xong tới nơi quên mình leo chi.', chat: 'Vừa khít, xoay người là đụng.' }[gu.hate]!, .05);
  if (h.mem.length > 1 && h.mem.length <= capO(u)) { if (u.gac) { hop += .06; likes.push('Có gác, ngủ trên, sinh hoạt ở dưới.'); } else if (thieuGac(u)) che('Không có gác, hơi chật.', .04); }
  if (u.f >= 3 && !lift(g)) che(`Tầng ${u.f + 1} mà chưa có thang máy.`, Math.min(.18, .03 * (u.f - 2)) * (gu.hate === 'cao' ? .5 : 1));
  if (f > 62) likes.unshift('Đúng kiểu em thích luôn.'); if (h.mem.length === 1 && capO(u) >= 4) che('Rộng quá, em ở lạc mất.', .1);
  if (chat) che('Bãi xe hết chỗ, phải gửi ngoài.', .06); else if (h.bikes && baiLv(g) >= 4) likes.push('Nhà xe đẹp, xe khỏi dầm mưa.');
  if (h.bikes) { const phi = phiThang(g); if (!phi) { hop += .02; likes.push('Gửi xe miễn phí.'); } else if (phi > 100e3) che('Phí gửi xe cao quá.', (phi * h.bikes * .7) / m); else hop -= (phi * h.bikes * .7) / m; }
  hop = clamp(hop + gu.urg / 2000, .72, 1.14); const du = clamp((h.ok / Math.max(1, m) - 1) * .5, 0, .15), nn = (t: string) => tu(g, gu, t), vua = r50(m * hop * (1 + du)); tru.sort((x, y) => y.p - x.p);
  return { ok: !fail, fail: fail && nn(fail), value: Math.min(h.max, vua), tui: h.max < vua, likes: likes.slice(0, 3).map(nn), dislikes: tru.slice(0, 3).map((x) => ({ t: nn(x.t), a: Math.max(1e4, Math.round((m * x.p) / 1e4) * 1e4) })), f };
}
const me = (g: Game, gu: Guest) => xung(g.people[g.hhs[gu.h].mem[0]]), tu = (g: Game, gu: Guest, t: string) => noi(g, t, me(g, gu));
const say = (g: Game, gu: Guest, k: string, o: { gia?: number; mon?: string } = {}) => { const rieng = STYLE[gu.style].l[k], L = rieng ?? CHUNG[k] ?? STYLE[gu.style].l.nghi, x = L.filter((s) => !g.recent.includes(s)), t = pick(x.length ? x : L, g.seed, gu.h, gu.neg.round, k); g.recent.push(t); if (g.recent.length > 70) g.recent.shift(); const fr = rieng || !CHUNG[k] ? STYLE[gu.style].me : 'em'; return noi(g, t, fr === 'em' || fr === me(g, gu) ? me(g, gu) : fr === 'tụi em' ? 'em' : fr, fr === 'tụi em' ? 'em' : fr).replace('{gia}', shortGia(o.gia ?? gu.neg.offer)).replace('{mon}', o.mon ?? 'chút đồ'); };
export const shortGia = (n: number) => { const tr = Math.floor(n / 1e6), r = Math.round((n % 1e6) / 1e3); return tr ? (r ? (r % 100 ? `${tr} triệu ${r} ngàn` : `${tr} triệu ${r / 100}`) : `${tr} triệu`) : `${r} ngàn`; };
const OPEN = ['Phòng này cho thuê bao nhiêu một tháng ạ?', 'Coi xong thấy ưng rồi. Giá sao ạ?', 'Ở được đó. Mình lấy bao nhiêu một tháng?', 'Cho hỏi giá phòng này với ạ.', 'Nếu giá hợp thì dọn vô liền trong tuần.', 'Hỏi thẳng luôn nha: bao nhiêu một tháng?', 'Phòng được đó, còn giá thì sao ạ?', 'Giá cả thế nào để về tính thử ạ?', 'Khỏi coi thêm chỗ nào nữa nếu giá vừa túi tiền.', 'Tiền phòng tháng bao nhiêu để còn liệu ạ?'];
/** Coi xong thấy không hợp thì đi luôn. Phòng càng lệch gu, khu càng ế thì càng dễ gặp. Người trong truyện và khách mấy ngày đầu thì không. */
const kenLai = (g: Game, gu: Guest, L: Look) => !g.hhs[gu.h].cast && today(g) - g.flags.start > 12 && rnd(g.seed, gu.h, gu.unit, 'ken') < clamp((58 - L.f) * .012, .04, .4) + (g.mk.dan < 92 ? .08 : 0);
/** Khách coi phòng xong thì hỏi giá. Mình ra giá trước, điền sẵn giá hợp lý */
export function opening(g: Game, gu: Guest) {
  const n = gu.neg; n.offer = n.price = market(g, U(g, gu.unit)!); n.move = 'mo'; n.slot = undefined; n.st = 'ban'; const T = OPEN.filter((x) => !g.recent.includes(x)), t = pick(T.length ? T : OPEN, g.seed, gu.h, gu.unit, 'mo2'); if (!n.tpl) { n.tpl = t; g.recent.push(t); if (g.recent.length > 70) g.recent.shift(); }
  const x = tu(g, gu, n.tpl).replace('{gia}', shortGia(n.offer)); n.say = x[0].toUpperCase() + x.slice(1); n.log.push({ me: false, t: n.say });
}
/** Cọc đổi lấy giá: không cọc thì khách chịu cao hơn 6%, cọc hai tháng thì khách trả thấp hơn 6% */
export const COCGIA = [1.06, 1, .94];
/** Phản ứng của khách với điều kiện hiện tại. Kết quả chỉ phụ thuộc seed, khách, vòng và điều kiện. */
export function react(g: Game, gu: Guest): string {
  const n = gu.neg, u = U(g, gu.unit)!, h = g.hhs[gu.h], L = appraise(g, gu, u), K = [g.seed, gu.h, n.round] as const, depNeed = n.dep > gu.depMax; n.kq = { p: n.price, o: n.move === 'giam' || n.move === 'khac' ? n.offer : 0 }; n.vi = '';
  const san = Math.min(n.kq.o, n.price - 5e4), set = (m: string, o: { offer?: number; mon?: string; slot?: string; dep2?: 0 | 1 | 2; term2?: Term; vi?: string } = {}) => { n.vi = o.vi ?? ''; n.move = m; n.dep2 = o.dep2; n.term2 = o.term2; n.offer = o.offer ?? n.price; n.slot = o.slot; n.say = say(g, gu, m === 'mem' ? 'ok' : m, { gia: n.offer, mon: o.mon }); n.log.push({ me: false, t: n.say }); n.st = m === 'ok' ? 'chot' : m === 'di' ? 'thoi' : 'ban'; return m; };
  const wish = (m: string) => { const f = promised(u, [...n.gift, m]), v2 = withFin(u, f, () => look(g, gu, u)).value, q = giftOf(m), gain = withFin(u, promised(u, [m]), () => market(g, u)) - market(g, u); void q; return set('do', { slot: m, mon: slotName(m), offer: r50(Math.min(v2 * .99, Math.max(n.price, Math.min(L.value, n.price) + gain * .75))) }); };
  if (!L.ok) { n.move = (['yen', 'mang', 'wc'].includes(gu.must) || L.fail.includes('máy lạnh')) && h.mem.length <= capO(u) ? 'sua' : 'di'; n.say = L.fail; n.vi = h.mem.length > capO(u) ? `Phòng ở tối đa ${capO(u)} người` : /máy lạnh/.test(L.fail) ? 'Phòng chưa có máy lạnh' : /(bãi|Bãi)/.test(L.fail) ? 'Bãi xe không đủ chỗ' : `Khách bắt buộc: ${MUSTN[gu.must].toLowerCase()}`; n.log.push({ me: false, t: n.say }); n.st = 'thoi'; return 'di'; }
  let v = L.value; const flake = TRAIT[g.people[h.mem[0]].trait].flake;
  if (n.term === 12 && gu.term === 0) v *= .94; if (n.term === 0 && gu.term === 12) v *= .96; if (n.term === gu.term) v *= 1.015; v *= COCGIA[n.dep]; if (n.prepay) v *= .985; v = Math.min(h.max, v); const toi = r50(v * .98), qua = `Bạn đòi ${shortGia(n.price)}, khách chỉ trả tới khoảng ${shortGia(toi)}${L.tui || v >= h.max ? ' vì hết túi tiền' : ''}`, cocQua = `Cọc ${n.dep} tháng quá sức, khách chỉ đủ ${gu.depMax ? `${gu.depMax} tháng` : 'tiền phòng'}`;
  const last = n.round >= 3, p = n.price, r = rnd(...K, 'r'), y = lo(g, gu), it = (Math.max(0, n.dep - 1)) as 0 | 1 | 2;
  if (p <= v * 1.01) {
    if (depNeed && !last) return set('coc'); if (depNeed) return set('di', { vi: cocQua });
    const miss = missing(gu, u, 7e6);
    const cu = n.offer; if (n.round < 2 && p > cu && r < (n.round ? .3 : .42) + gu.hag * .4) { // giá vẫn trong sức, nhưng ai cũng thử xin thêm điều mình lo nhất
      if (y === 'do' && miss) return wish(miss); if (y === 'coc' && n.dep > 0 && gu.depMax < 2) return set('coc', { dep2: it }); if (y === 'ngan' && n.term === 12 && gu.term < 12) return set('ngan', { term2: gu.term }); if (y === 'dai' && n.term !== 12) return set('dai', { offer: r50(cu + (p - cu) * .6) }); if (y === 'truoc' && !n.prepay && h.buf > p * 4) return set('truoc', { offer: r50(cu + (p - cu) * .5) });
      const gi = r50(cu + (p - cu) * (.25 + rnd(...K, 'giua') * .5)); if (gi < p) return set('giam', { offer: gi }); }
    const acNeed = (gu.need.cool ?? 0) >= 3 && (promised(u, n.gift).cool?.t ?? 0) < 3; if (acNeed) { if (n.round >= 2) return set('di', { vi: 'Khách cần máy lạnh mà phòng chưa có' }); return wish(missingAc(gu)); } // cần máy lạnh thì quạt không thay được
    return set('ok');
  }
  const gap = p / v, vi = L.tui || v >= h.max ? 'Quá túi tiền khách' : 'Khách thấy giá cao hơn phòng đáng giá', vua = Math.max(san, toi); if (last) return set('di', { vi: `${qua}. Hết lượt trả giá` }); // giá quá sức thì xin gì cũng kèm mức vừa túi tiền
  if (gap > 1.32) return n.round === 0 && gu.hag > .5 ? set('giam', { offer: Math.max(san, r50(v * .94)), vi }) : set('di', { vi: qua });
  if (depNeed && r < .5) return set('coc', { offer: vua, vi }); const miss = missing(gu, u, 12e6);
  if (y === 'coc' && n.dep > 0 && gap < 1.05) return set('coc', { dep2: it, offer: vua, vi }); if (y === 'ngan' && n.term === 12 && gu.term < 12 && gap < 1.06) return set('ngan', { term2: gu.term, offer: vua, vi }); if (y === 'khac' && n.round < 2 && vacant(g).some((x) => x.id !== u.id && capO(x) >= h.mem.length)) return set('khac', { offer: vua, vi });
  if (miss && gap < 1.15 && r < (y === 'do' ? .9 : .4)) return wish(miss); if ((r < .15 || y === 'dai') && gu.term === 12 && n.term !== 12) return set('dai', { offer: vua, vi }); if ((r < .3 || y === 'truoc') && h.buf > v * 4 && !n.prepay) return set('truoc', { offer: vua, vi });
  if (r > .8 && n.round < 2 && gu.urg < 50 && flake < 1) return set('nghi', { vi }); return set('giam', { offer: Math.max(san, r50(v * (.93 + r * .05))), vi });
}
/** Mỗi khách có một mối bận tâm riêng khi trả giá, giữ nguyên suốt buổi nên không ai mặc cả giống ai */
const lo = (g: Game, gu: Guest) => { const h = g.hhs[gu.h], L = ['gia', 'gia', 'do', 'do', ...(h.buf < h.ok * 2.2 ? ['coc', 'coc', 'coc'] : ['coc']), ...(gu.term === 12 ? ['dai', 'dai', 'dai'] : ['ngan', 'ngan']), ...(h.buf > h.ok * 4 ? ['truoc', 'truoc'] : []), 'khac']; return pick(L, g.seed, gu.h, 'lo'); };
/** Câu dùng khi kiểu nói của khách không có sẵn lời cho việc này */
const CHUNG: Record<string, string[]> = { dai: ['Em ký luôn một năm, {gia} được không anh?', 'Em tính ở lâu. Một năm, {gia}, anh coi được không?', 'Khỏi tìm người mới cả năm luôn, {gia} nha anh?'], ngan: ['Giá {gia} em chịu, mà hợp đồng ngắn hơn được không anh?', 'Công việc em chưa chắc, ký dài em hơi run. {gia} thì được.', '{gia} em đồng ý, miễn đừng ký dài quá.'], truoc: ['Em trả trước ba tháng, {gia} một tháng nha anh?', 'Đóng liền ba tháng, đổi lại {gia} được không?'], khac: ['Có phòng nào nhẹ tiền hơn không anh?', 'Phòng này hơi quá sức em. Còn phòng khác cho em coi không?'], coc: ['Giá {gia} em theo được, mà cọc nhẹ bớt giùm em.', 'Em mới dọn đồ hết tiền rồi. Cọc ít hơn thì {gia} em chịu.'] };
const missingAc = (gu: Guest) => `cool:${Math.max(3, gu.need.cool)}`;
const r50 = (x: number) => Math.round(x / 50_000) * 50_000;
/** Điều kiện sẽ thành hợp đồng nếu chốt ngay lúc này. Truyền price để xem thử giá mình định đòi. */
export function dealOf(gu: Guest, price?: number) { const n = gu.neg, a = price === undefined, m = a ? n.move : ''; let dep = m === 'coc' ? n.dep2 ?? gu.depMax : n.dep; if (dep > gu.depMax) dep = gu.depMax; return { rent: a ? n.offer : price, dep, term: (m === 'dai' ? 12 : m === 'ngan' && n.term2 !== undefined ? n.term2 : n.term) as Term, prepay: m === 'truoc' ? 3 : n.prepay, gift: m === 'do' && n.slot ? [...n.gift, n.slot] : n.gift }; }
/** Tiền ra vào lúc ký: tiền phòng kỳ đầu, đồ đã hứa, cọc giữ riêng và phần tiền xài được tăng thêm */
export function signPlan(g: Game, gu: Guest, price?: number) { const q = dealOf(gu, price), u = U(g, gu.unit)!, d = today(g), first = prorate(q.rent, d) + Math.max(0, q.prepay - 1) * q.rent, top: Record<string, number> = {}; for (const s of q.gift) { const { k, t } = giftOf(s); top[k] = Math.max(top[k] ?? 0, t); } const gifts = Object.entries(top).filter(([k, t]) => (u.fin[k]?.t ?? 0) < t).map(([k, t]) => ({ n: slotName(`${k}:${t}`), c: slotCost(u, k, t) })), cost = gifts.reduce((s, x) => s + x.c, 0); return { ...q, first, gifts, cost, hold: q.rent * q.dep, net: first + q.rent * q.dep - cost }; }
export type NegAct = { a: 'xem' } | { a: 'hen' } | { a: 'dongy' } | { a: 'gia'; price: number } | { a: 'giu' } | { a: 'tang'; slot: string } | { a: 'dai' } | { a: 'coc'; dep: 0 | 1 | 2 } | { a: 'term'; term: Term } | { a: 'khac'; unit: string } | { a: 'tuchoi' };
/** Người chơi trả lời. Tối đa 3 vòng. Trả về true nếu đã ký. */
export function negotiate(g: Game, gu: Guest, act: NegAct): boolean {
  const n = gu.neg, me = (t: string) => n.log.push({ me: true, t }), u = U(g, gu.unit); if (!u || conOf(g, u.id) || (n.st === 'thoi' && act.a !== 'hen')) return false;
  const again = () => { if (n.move === 'mo') { n.log.pop(); opening(g, gu); } return false; }; // chưa ra giá thì đổi điều kiện không tốn lượt, khách tính lại giá
  if (act.a === 'coc') { n.dep = act.dep; if (n.round === 0) return again(); me(act.dep ? `Cọc ${act.dep} tháng nha.` : 'Khỏi cọc luôn.'); }
  else if (act.a === 'term') { n.term = act.term; if (n.round === 0) return again(); me(act.term ? `Ký ${act.term} tháng nha.` : 'Khỏi ký, báo trước một tháng là được.'); }
  else if (act.a === 'xem') { if (n.st !== 'moi') return false; gu.hold = false; const xemL = appraise(g, gu, u); if (n.round === 0 && xemL.ok && kenLai(g, gu, xemL)) { n.move = 'di'; n.st = 'thoi'; n.vi = 'Phòng chưa đúng kiểu khách tìm'; n.say = tu(g, gu, `${xemL.dislikes[0]?.t ?? 'Phòng được mà chưa đúng kiểu em cần.'} Chắc em đi coi thêm chỗ khác.`); n.log.push({ me: false, t: n.say }); } else if (n.round === 0 && xemL.ok) opening(g, gu); else react(g, gu); if ((n.st as string) === 'thoi' && n.move !== 'sua') drop(g, gu, 'gia'); return false; }
  else if (act.a === 'hen') { if (n.move !== 'sua') return false; me('Để mình sửa xong rồi mời em qua coi lại nha.'); n.st = 'moi'; n.move = ''; gu.hold = true; gu.until = Math.max(gu.until, today(g) + 16); return false; }
  else if (act.a === 'tuchoi') { me('Xin lỗi, phòng này mình chưa hợp nhau.'); n.st = 'thoi'; drop(g, gu, 'tuchoi'); return false; }
  else if (act.a === 'khac') { const x = U(g, act.unit); if (!x || x.st !== 'home' || conOf(g, x.id) || capO(x) < g.hhs[gu.h].mem.length) return false; gu.unit = act.unit; n.price = market(g, x); n.round = 0; n.gift = []; n.tpl = ''; n.st = 'moi'; me(`Qua coi thử phòng ${x.id} nha.`); return false; }
  else if (act.a === 'gia') { n.price = r50(Math.max(300_000, act.price)); me(`${shortGia(n.price)} nha.`); }
  else if (act.a === 'giu') me('Giá này mình giữ, bù lại phòng sạch, sửa đồ trong ngày.');
  else if (act.a === 'tang') { n.gift.push(act.slot); me(`Mình làm ${slotName(act.slot)} trước khi em dọn vào.`); }
  else if (act.a === 'dai') { n.term = 12; n.price = r50(n.price * .95); me(`Ký 12 tháng thì ${shortGia(n.price)}.`); }
  else if (act.a === 'dongy' && n.move === 'mo') { /* mình ra giá, khách chịu thì ký luôn */ n.price = n.offer; me(`${shortGia(n.price)} một tháng.`); n.round = Math.min(3, n.round + 1); react(g, gu); if ((n.st as string) === 'chot') return sign(g, gu); if ((n.st as string) === 'thoi') drop(g, gu, 'gia'); return false; }
  else if (act.a === 'dongy') {
    if (act.a === 'dongy' && n.move !== 'nghi') { const q = signPlan(g, gu); if (q.net < 0 && g.cash + q.net < 0) return false; }
    if (n.move !== 'nghi') n.price = n.offer; if (n.move === 'dai') n.term = 12; if (n.move === 'truoc') n.prepay = 3; if (n.move === 'coc') n.dep = n.dep2 ?? gu.depMax; if (n.move === 'ngan' && n.term2 !== undefined) n.term = n.term2; if (n.move === 'do' && n.slot) { n.gift.push(n.slot); n.price = n.offer; } me('Được, chốt vậy đi.'); if (n.move !== 'nghi' && n.move !== 'coc' && n.dep > gu.depMax) { n.move = 'coc'; n.offer = n.price; n.say = say(g, gu, 'coc'); n.log.push({ me: false, t: n.say }); return false; }
    if (n.move === 'nghi') { gu.until = Math.max(gu.until, today(g) + 2); gu.hold = true; n.st = 'moi'; n.move = ''; n.round = Math.min(3, n.round + 1); return false; }
    return sign(g, gu);
  }
  n.round = Math.min(3, n.round + 1); react(g, gu); if ((n.st as string) === 'thoi') drop(g, gu, 'gia');
  if (act.a === 'gia' && (n.st as string) === 'chot') { const q = signPlan(g, gu); if (q.net >= 0 || g.cash + q.net >= 0) return sign(g, gu); } return false; // đòi bao nhiêu khách chịu thì ký luôn, khỏi bấm lần nữa
}
export function drop(g: Game, gu: Guest, why: string) { const h = g.hhs[gu.h]; if (h.cast) g.castSeen[h.cast] = -(today(g) + 220 + rint(200, g.seed, h.cast, why)); if (gu.neg.st === 'thoi' && why !== 'don') { gu.until = Math.min(gu.until, today(g) + 1); return; } g.guests = g.guests.filter((x) => x !== gu); purge(g, gu.h); }
export function purge(g: Game, id: string) { const h = g.hhs[id]; if (h && h.st === 'app') { for (const p of h.mem) delete g.people[p]; delete g.hhs[id]; } }
/** Ký: thu cọc theo hợp đồng và tiền từ ngày nhận tới hết tháng, tính cả ngày nhận. */
export function sign(g: Game, gu: Guest): boolean {
  const u = U(g, gu.unit), n = gu.neg, d = today(g); if (!u || u.st !== 'home' || conOf(g, u.id)) return false; const h = g.hhs[gu.h];
  const c: RoomCon = { id: nid(g, 'c'), u: u.id, h: h.id, rent: n.price, dep: n.price * n.dep, term: n.term, start: d, end: n.term ? addMonths(d, n.term) : null, st: 'active', leave: null };
  g.con.push(c); h.st = 'in'; h.since = d; h.sat = 60 + (n.gift.length ? 4 : 0) + (n.price <= h.want ? 4 : 0); if (h.pet && !g.pol.pet) h.mods.push({ a: -4, until: d + 60, why: 'chưa thoải mái chuyện thú cưng' });
  if (c.dep) { post(g, 'coc', 0, `Nhận cọc ${h.name} · phòng ${u.id}`, { e: c.dep, at: u.id }); h.buf -= c.dep; }
  const v = issue(g, { con: c.id, who: h.id, at: u.id, ym: ym(d), kind: 'thue', label: `Tiền phòng ${u.id} từ ${fmtDay(d)}`, amt: prorate(c.rent, d), due: d }); if (v) { receive(g, v, v.amt, 'nhận phòng'); h.buf -= v.amt; }
  for (let i = 1, x = nextFirst(d); i < n.prepay; i++, x = nextFirst(x)) { const w = issue(g, { con: c.id, who: h.id, at: u.id, ym: ym(x), kind: 'thue', label: `Tiền phòng ${u.id} tháng ${ym(x).slice(5)} (trả trước)`, amt: c.rent, due: x }); if (w) { receive(g, w, w.amt, 'trả trước'); h.buf = Math.max(0, h.buf - w.amt); } }
  for (const s of n.gift) { const { k, t } = giftOf(s); if ((u.fin[k]?.t ?? 0) >= t) continue; post(g, 'xay', -slotCost(u, k, t), `${SLOT[k].n} cấp ${t} cho phòng ${u.id} (đã hứa)`, { at: u.id }); u.fin[k] = { t, w: 0 }; } bust();
  u.hist.push({ d, t: `${h.name} dọn vào` }); if (h.cast) g.castSeen[h.cast] = d; g.stats.signed++; g.ys.come++; h.memo.push({ d, t: `Dọn vào phòng ${u.id}` });
  g.guests = g.guests.filter((x) => { if (x === gu) return false; if (x.unit === u.id) { const v2 = vacant(g).find((y) => y.id !== u.id && capO(y) >= g.hhs[x.h].mem.length); if (v2) { x.unit = v2.id; x.neg.price = market(g, v2); x.neg.st = 'moi'; x.neg.round = 0; x.neg.tpl = ''; return true; } purge(g, x.h); return false; } return true; });
  g.chat.push({ d, m: 0, who: h.name, look: g.people[h.mem[0]].look, t: `Chào cả nhà, ${h.name} mới dọn vô phòng ${u.id} nha.`, h: h.id }); return true;
}
export { fmt, firstOf, interest, segment };
