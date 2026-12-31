import type { Game, Guest, HH, Person, RoomCon, Term, Unit } from './types';
import { applicants } from '../tenants.mjs';
import { BOY, CAST, CTX, GIRL, KIDS, GOALS, HABITS, JOB, JOBS, MID, NAMES, PETS, TASTE, TASTES, TRAIT, TRAITS, TYPES } from '../content/people';
import { FGOAL, FJOB, NATION } from '../content/foreign';
import { HOBBY, SLOT, TPL } from '../content/house';
import { PAYSAY } from '../content/thoughts';
import NEGO from '../content/nego.txt?raw';
import { clamp, hash, pick, rint, rnd, weighted } from './rng';
import { addMonths, firstOf, fmtDay, nextFirst, season, ym } from './cal';
import { fmt, issue, nid, post, prorate, receive, today } from './money';
import { slotCost } from './estate';
import { attrs, bust, withFin, conOf, finish, fit, interest, market, segment, U, vacant } from './home';

export interface Style { id: string; n: string; me: string; l: Record<string, string[]> }
export const STYLES: Style[] = (() => { const o: Style[] = []; for (const l of NEGO.replace(/\r/g, '').split('\n')) { if (!l) continue; if (l[0] === '#') { const [id, n, me] = l.slice(2).split('|'); o.push({ id, n, me, l: {} }); } else { const i = l.indexOf('|'), s = o[o.length - 1]; (s.l[l.slice(0, i)] ??= []).push(l.slice(i + 1)); } } return o; })();
export const STYLE = Object.fromEntries(STYLES.map((s) => [s.id, s]));
const HOB = Object.keys(HOBBY);
const hobbyOf = (job: string, habit: string, pet: string, k: string) => { if (pet) return 'meo'; if (/đàn|nhạc|lồng tiếng|chương trình|âm thanh/.test(job)) return 'nhac'; if (/bếp|bánh|mắm|quán ăn/.test(job) || /nấu/.test(habit)) return 'bep'; if (/bán hàng|quần áo|in áo/.test(job) || /thùng/.test(habit)) return 'ban'; if (/hoa|cây/.test(job) || /trồng/.test(habit)) return 'cay'; if (/tóc|móng|xăm|chụp/.test(job)) return 'dep'; return pick(HOB.filter((x) => x !== 'meo'), k); };

/** Sinh một hộ. Nền tên, ngoại hình, lời hỏi lấy từ src/tenants.mjs rồi mở rộng thành từng cá nhân. */
export function makeHH(g: Game, key: string, u: Unit | null, castId?: string): { h: HH; hag: number } {
  const K = `${g.seed}|${key}`, cast = castId ? CAST.find((c) => c.id === castId)! : null, ctx = CTX[g.ctx], base = applicants(g.seed & 0xffffff, hash(K) % 1e6, 1)[0];
  const cap = u ? TPL[u.k].cap : 3, m = u ? market(g, u) : 2_500_000;
  const type = cast ? TYPES.find((t) => t.id === cast.type)! : weighted(TYPES.filter((t) => t.s <= cap), (t) => t.w * (cap >= 4 ? (t.s < 2 ? .2 : t.s > 2 || t.k === 'Gia đình' || t.k === 'Cặp đôi' ? 2.5 : 1) : 1), K, 'type')!;
  // khách nước ngoài: khoảng một trong tám hộ; ba khách đầu game và người dọn vô ở chung thì không
  const from = !cast && u && !/^(dau|mo[AB])/.test(key) && (key.startsWith('nn') || rnd(K, 'fo') < .13) ? pick(Object.keys(NATION), K, 'nat') : '', NA = NATION[from], isF = (i: number) => !!from && !(i === 1 && type.k === 'Cặp đôi' && rnd(K, 'mix') < .45);
  const uni = 1 + (g.mk.ghep - 100) / 100, sz = season(today(g));
  const job0 = cast ? JOB[cast.job] ?? JOBS[0] : weighted(JOBS, (j) => (ctx.jobs.includes(j.n) ? 5 : 1) * (j.shift === 's' ? (sz === 'nhaphoc' ? 3 : 1) * Math.max(.3, uni) * (m > 7e6 ? .2 : 1) : 1) * (m > 9e6 && j.k < 1.05 ? .25 : 1), K, 'job')!;
  const taste = cast ? cast.taste : weighted(TASTES, (t) => (ctx.tastes.includes(t.id) ? 2.6 : 1) * (KIDS[type.id] ? (t.id === 'giutre' ? 9 : 1) : t.id === 'giutre' ? .2 : 1), K, 'taste')!.id;
  const trait = cast ? cast.trait : pick(TRAITS, K, 'trait').id, habit = cast ? cast.habit : rnd(K, 'hb') < .4 ? HABITS.find((h) => h.n === base.hidden.habit)?.n ?? pick(HABITS, K, 'habit').n : pick(HABITS, K, 'habit').n;
  const goal = cast ? cast.goal : pick(GOALS.filter((x) => (x.k !== 'shift' || job0.shift === 'n') && (x.k !== 'split' || type.k === 'Ở ghép')), K, 'goal').n;
  const goalF = (i: number) => pick(FGOAL, K, i, 'fg').n, used = new Set([...Object.values(g.hhs).filter((h) => h.st !== 'out').flatMap((h) => h.mem.map((id) => g.people[id].n)), ...g.recent]);
  const sex = (n: string) => (BOY.has(n.split(' ').pop()!) ? 'b' : GIRL.has(n.split(' ').pop()!) ? 'g' : ''); let lead = cast ? sex(cast.n) : ''; const nameOf = (i: number) => { const pool = isF(i) ? NA : null, want = type.g[i] === 'x' ? (lead === 'b' ? 'g' : lead === 'g' ? 'b' : '?') : type.g[i] ?? '?', fit = (n: string) => want === '?' || sex(n) === want, c = i === 0 && !cast && !pool && fit(base.name) ? base.name : ''; if (c && !used.has(c)) { used.add(c); return c; } if (pool) { const L = [...pool.b, ...pool.g].filter(fit), F = L.filter((q) => !used.has(q)), n = pick(F.length ? F : L, K, i, 'fn'); used.add(n); return n; } for (let t = 0; t < 90; t++) { const n = (t > 30 ? pick(MID, K, i, t, 'm') + ' ' : '') + pick(NAMES, K, i, t); if (!used.has(n) && fit(n)) { used.add(n); return n; } } return pick(NAMES, K, i); };
  const pet = cast ? cast.pet : type.id === 'thucung' || rnd(K, 'pet') < .07 ? pick(PETS, K, 'petk') : '';
  const id = nid(g, 'h'), mem: string[] = [], duo = cast ? cast.n.replace(/^(Hai )?(anh|chị) em /i, '').split(/ – | và /) : [];
  for (let i = 0; i < type.s; i++) {
    const kid = i >= type.s - (KIDS[type.id] ?? 0), old = (type.id === 'bachau' && i === 0) || (!cast && i === 0 && type.id === 'solo' && rnd(K, 'old') < .12) || (cast && i === 0 && cast.look >= 84);
    const F = isF(i), j = F && !kid ? pick(FJOB, K, i, 'fj') : cast?.id === 'handuy' && i === 1 ? JOB['thợ làm bánh'] : i === 0 ? job0 : kid || type.id === 'bachau' ? JOBS[0] : type.id === 'calam' ? JOBS.find((x) => x.shift === (job0.shift === 'n' ? 'd' : 'n'))! : pick(JOBS, K, i, 'j');
    const p: Person = { id: nid(g, 'p'), n: cast && duo.length === type.s ? duo[i] : i === 0 && cast ? cast.n : nameOf(i), look: i === 0 ? (cast ? cast.look : base.look) : rint(112, K, i, 'look'), job: kid ? 'học trò nhỏ' : old && !cast ? 'nghỉ hưu' : j.n, shift: kid ? 's' : old && !cast ? 'f' : j.shift, trait: i === 0 ? trait : pick(TRAITS, K, i, 'tr').id, habit: F && (i > 0 || /quê/.test(habit)) ? 'thích sửa đèn' : i === 0 ? habit : pick(HABITS, K, i, 'h').n, goal: F ? goalF(i) : i === 0 ? goal : pick(GOALS, K, i, 'g').n, ...(F ? { from } : {}), off: rint(7, K, i, 'off'), age: kid ? 'kid' : old ? 'old' : j.shift === 's' ? 'young' : rnd(K, i, 'age') < .35 ? 'young' : 'adult' };
    if (i === 0 && !cast) lead = sex(p.n); g.people[p.id] = p; mem.push(p.id);
  }
  // ngân sách theo hộ: thu nhập × tỉ lệ dành cho nhà, có ngoại lệ hợp lý
  const odd = rnd(K, 'odd'); let ok = cast ? Math.max(cast.budget, 0) : m * (.8 + rnd(K, 'bud') * .46) * (.97 + (g.mk.job - 100) / 500);
  if (cast && u && ok < m * .82) ok = m * (.86 + rnd(K, 'bud') * .12); if (!cast && odd < .05) ok *= .78; if (!cast && odd > .95) ok *= 1.35; if (from) ok *= 1.12;
  ok = Math.round(ok / 50_000) * 50_000; const share = .24 + rnd(K, 'share') * .18, inc = Math.round(ok / share / 100_000) * 100_000, max = Math.round(Math.min(ok * (1.08 + rnd(K, 'mx') * .22), inc * .5) / 50_000) * 50_000;
  const lo = Math.round((ok * (.8 + rnd(K, 'lo') * .08)) / 100_000) * 100_000, hi = Math.round((ok * (.95 + rnd(K, 'hi') * .07)) / 100_000) * 100_000;
  const T = TASTE[taste], line = cast ? cast.line : from ? NA.ask.find((x) => !g.recent.includes(x)) ?? pick(NA.ask, K, 'ln2') : (() => { const p2 = [...T.lines, rnd(K, 'ln') < .3 ? base.line : T.lines[0]]; return p2.find((x) => !g.recent.includes(x)) ?? pick(p2, K, 'ln2'); })();
  const head = g.people[mem[0]], tags = [type.s === 1 ? 'solo' : 'multi', head.age, ...(mem.some((x) => g.people[x].age === 'kid') ? ['kid'] : []), ...(pet ? ['pet'] : [])];
  const h: HH = { id, name: cast ? cast.n : head.n, mem, type: type.id, taste, hobby: hobbyOf(head.job, habit, pet, K + 'hob'), tags, line, secret: cast ? cast.secret : '', cast: cast?.id, inc, want: Math.round((ok * (.84 + rnd(K, 'w') * .1)) / 50_000) * 50_000, ok, max, pub: [Math.min(lo, hi - 100_000), hi], buf: Math.round(inc * (.35 + rnd(K, 'buf') * 1.6)), payday: pick([1, 3, 5, 10, 15, 25, 28], K, 'pd'), pay: trait === 'dunghen' || trait === 'kytinh' ? 'auto' : trait === 'hayquen' ? 'remind' : weighted(['auto', 'remind', 'payday', 'partial'] as const, (x) => ({ auto: 5, remind: 3, payday: 3, partial: 1 })[x], K, 'pay')!, bikes: cast ? cast.bikes : Math.min(type.s, rint(type.s + 1, K, 'bk') + (taste === 'mexe' ? 1 : 0)), pet, petName: pet ? pick(['Đậu', 'Cơm', 'Mướp', 'Bông', 'Tí', 'Gạo', 'Xíu', 'Kẹo', 'Bún', 'Mắm'], K, 'pn') : undefined, st: 'app', since: 0, sat: 58, why: [], low: 0, late: 0, onTime: 0, gp: 0, own: [], mods: [], memo: [], rel: {}, seen: [] };
  if (cast?.id === 'cuuho') h.petName = 'Đậu'; if (cast?.id === 'rua') h.petName = 'Tốc Độ';
  g.hhs[id] = h; g.recent.push(...mem.map((x) => g.people[x].n), line); while (g.recent.length > 70) g.recent.shift();
  return { h, hag: clamp(TRAIT[trait].hag * .7 + rnd(K, 'hag') * .4, 0, 1) };
}
const MUST = ['kho', 'yen', 'mang', 'wc', 'xe', 'thu', 'gacthap'], HATE = ['on', 'nong', 'toi', 'cao', 'chat', 'am'];
export const MUSTN: Record<string, string> = { '': 'Không bắt buộc gì', kho: 'Phòng phải khô', yen: 'Phải yên để ngủ', mang: 'Mạng phải mạnh', wc: 'Vệ sinh phải kín đáo', xe: 'Có chỗ để xe', thu: 'Được nuôi thú cưng', gacthap: 'Không leo quá tầng 3' };
export const HATEN: Record<string, string> = { on: 'ồn', nong: 'nóng', toi: 'tối', cao: 'leo cao', chat: 'chật', am: 'ẩm' };
export function newGuest(g: Game, u: Unit, key: string, castId?: string): Guest {
  const { h, hag } = makeHH(g, key, u, castId), K = `${g.seed}|${key}`, T = TASTE[h.taste], old = h.tags.includes('old');
  const must = h.pet ? 'thu' : old && rnd(K, 'mu') < .7 ? 'gacthap' : g.people[h.mem[0]].shift === 'n' && rnd(K, 'mu') < .6 ? 'yen' : h.taste === 'nguoilam' ? 'mang' : h.taste === 'riengtu' ? 'wc' : h.taste === 'gon' ? 'kho' : h.bikes > 1 ? 'xe' : rnd(K, 'mu2') < .3 ? pick(MUST.slice(0, 5), K, 'mu3') : '';
  // yêu cầu cấp tối thiểu theo kiểu người, giảm bớt theo túi tiền thật
  const need: Record<string, number> = {}, job = g.people[h.mem[0]], cap = u.k === 'canho' ? (h.ok < 6e6 ? 2 : h.ok < 9e6 ? 3 : 5) : h.ok < 2.9e6 ? 2 : h.ok < 4.3e6 ? 3 : 5, want = (o: string) => { for (const x of o.split(' ')) { const [k, n] = [x.slice(0, -1), +x.slice(-1)]; if (Object.keys(need).length < 4 && !need[k] && (u.k === 'canho' || !SLOT[k].apt)) need[k] = Math.max(1, Math.min(cap, n)); } };
  if (h.ok > 7.5e6 && u.k === 'tro') want('cool4 wc4 reno4 bed4'); else if (h.ok > 12e6) want('living4 kit4 wc4 reno4'); if (h.tags.includes('kid') || h.type === 'bachau') want('kit3 living2'); if (['doi', 'vochong', 'moicuoi'].includes(h.type)) want('bed3 wc3'); if (job.shift === 's') want('desk2 bed1'); else if (/văn phòng|kế toán|lập trình|phiên dịch/.test(job.job)) want('cool4 wc3 bed3');
  if (job.from) want('wc3 desk2'); if (h.hobby === 'game') want('desk4 cool4'); if (h.hobby === 'dep') want('wc4 ward4 reno3'); if (h.hobby === 'bep') want('kit3'); if (h.hobby === 'cay') want('decor3'); if (Object.keys(need).length < 2) want(({ cool: 'cool3', desk: 'desk3', light: 'reno3', kitchen: 'kit2', store: 'ward3', green: 'decor2', wc: 'wc3', clean: 'wc2', quiet: 'reno3', social: 'living2', dry: 'reno2', net: 'desk2', safe: 'reno2', park: 'bed1' } as Record<string, string>)[Object.entries(T.w).sort((a, b) => b[1]! - a[1]!)[0][0]]); if (Object.keys(need).length < 2) want('bed1');
  const term = (h.tags.includes('kid') || old ? 12 : job.from ? pick([6, 12], K, 'term') : TRAIT[g.people[h.mem[0]].trait].flake > 1.1 ? 0 : pick([0, 6, 6, 12], K, 'term')) as Term;
  const gu: Guest = { h: h.id, unit: u.id, until: today(g) + 3 + rint(4, K, 'un'), style: job.from ? 'nuocngoai' : pick(STYLES.filter((s) => s.id !== 'nuocngoai'), K, 'st').id, hag, urg: rint(100, K, 'urg'), depMax: h.buf > h.ok * 2.4 ? 2 : h.buf > h.ok * 1.25 ? 1 : 0, must, need, hate: pick(HATE, K, 'hate'), term, startIn: pick([0, 1, 2, 3, 5], K, 'si'), neg: { round: 0, price: market(g, u), dep: g.pol.dep, term: g.pol.term, prepay: 0, gift: [], move: '', say: '', offer: 0, log: [], st: 'moi' } };
  if (old && /tầng/.test(must)) gu.hate = 'cao'; g.guests.push(gu); return gu;
}
export interface Look { ok: boolean; fail: string; value: number; likes: string[]; dislikes: string[]; f: number }
const LIKE: Record<string, string> = { reno: 'Phòng sáng sủa, chắc chắn ghê.', bed: 'Giường này nằm thử là khỏi về.', desk: 'Bàn ghế vầy ngồi làm được lâu.', ward: 'Tủ này chứa hết vali của em.', cool: 'Mát quá, em ngủ được rồi.', decor: 'Có cây xanh, nhìn dịu mắt.', wc: 'Nhà vệ sinh sạch, thích ghê.', living: 'Có chỗ tiếp bạn bè đàng hoàng.', kit: 'Bếp này nấu được món tủ.' };
const MISS: Record<string, string> = { reno: 'Phòng hơi cũ, sửa lại chút là đẹp.', bed: 'Chỗ ngủ hơi sơ sài ạ.', desk: 'Em cần cái bàn tử tế hơn.', ward: 'Đồ em treo ở đâu giờ?', cool: 'Trưa chắc nóng lắm, chưa đủ mát.', decor: 'Phòng thiếu chút màu xanh.', wc: 'Nhà vệ sinh hơi cũ.', living: 'Khách tới chắc ngồi dưới đất.', kit: 'Bếp vầy nấu cho cả nhà hơi khó.' };
const WISH: Record<string, string[]> = { reno: ['', 'sơn sửa lại phòng', 'lát gạch, thay cửa kính', 'sàn gỗ, cách âm', 'phòng hoàn thiện đẹp'], bed: ['cái nệm', 'cái giường sắt', 'cái giường gỗ', 'cái giường bọc nệm', 'cái giường xịn'], desk: ['bộ bàn ghế', 'bộ bàn gỗ', 'bàn học có kệ', 'bàn làm việc rộng', 'bộ bàn ghế xịn'], ward: ['cái giá treo đồ', 'cái tủ vải', 'cái tủ gỗ', 'cái tủ có gương', 'tủ âm tường'], cool: ['cái quạt', 'quạt trần', 'máy lạnh', 'máy lạnh Inverter', 'điều hoà lọc khí'], decor: ['chậu cây', 'cây với tranh', 'rèm với thảm', 'kệ cây và đèn', 'góc trang trí đẹp'], wc: ['', 'vòi sen và gạch mới', 'lavabo với gương', 'máy nước nóng', 'nhà tắm xịn'], living: ['bàn ghế khách', 'cái sofa', 'sofa với tivi', 'sofa góc', 'phòng khách đẹp'], kit: ['bếp', 'bếp điện', 'tủ bếp', 'bếp đôi, tủ lạnh lớn', 'bếp cao cấp'] };
/** gift ghi dạng "hạng mục:cấp" */
export const giftOf = (s: string) => { const [k, t] = s.split(':'); return { k, t: +t }; };
export const slotName = (s: string) => { const { k, t } = giftOf(s); return WISH[k][t - 1] || SLOT[k].n.toLowerCase(); };
const promised = (u: Unit, gift: string[]) => { const f = { ...u.fin }; for (const s of gift) { const { k, t } = giftOf(s); if ((f[k]?.t ?? 0) < t) f[k] = { t, w: 0 }; } return f; };
/** món còn thiếu đáng xin nhất, theo thứ tự khách coi trọng */
export const missing = (gu: Guest, u: Unit, max = 1e9) => { const f = promised(u, gu.neg.gift); for (const [k, t] of Object.entries(gu.need)) if ((f[k]?.t ?? 0) < t && (u.k === 'canho' || !SLOT[k].apt) && slotCost(u, k, t) <= max) return `${k}:${t}`; return ''; };
/** Khách tự đánh giá phòng: ra giá trị cảm nhận bằng tiền, không vượt khả năng thật */
export const appraise = (g: Game, gu: Guest, u: Unit): Look => (gu.neg.gift.length ? withFin(u, promised(u, gu.neg.gift), () => look(g, gu, u)) : look(g, gu, u));
function look(g: Game, gu: Guest, u: Unit): Look {
  const h = g.hhs[gu.h], a = attrs(g, u), t = TPL[u.k], f = fit(a, h.taste), likes: string[] = [], dislikes: string[] = []; let fail = '';
  if (h.mem.length > t.cap) fail = `Nhà em ${h.mem.length} người, phòng này chật quá.`;
  if (gu.must === 'kho' && a.dry < 30) fail = 'Tường ẩm vầy em ở không được.'; if (gu.must === 'yen' && a.quiet < 24) fail = 'Ồn vầy ban ngày em ngủ sao nổi.'; if (gu.must === 'mang' && a.net < 28) fail = 'Mạng yếu quá, em mất việc như chơi.'; if (gu.must === 'wc' && a.wc < 26) fail = 'Nhà vệ sinh vầy em ngại lắm.';
  if (gu.must === 'xe' && a.park < 14) fail = 'Xe em để đâu? Hết chỗ rồi.'; if (gu.must === 'thu' && !g.pol.pet) fail = `Không cho nuôi thú cưng hả? Con ${h.petName} đi đâu bây giờ.`; if (gu.must === 'gacthap' && u.f > 2 && !g.b.sys.thangmay1) fail = 'Đầu gối này leo không tới đâu con.';
  if ((gu.need.cool ?? 0) >= 3 && (u.fin.cool?.t ?? 0) < 3) fail ||= 'Em cần phòng có máy lạnh, quạt thì chưa đủ mát.';
  let v = h.ok * (.66 + f * .0072 + finish(u) * .006);
  for (const [s, n] of Object.entries(gu.need)) { const c = u.fin[s]?.t ?? 0; if (c >= n) { v *= 1.03; if (c > 2) likes.push(LIKE[s]); } else { v *= 1 - .035 * Math.min(3, n - c); dislikes.push(MISS[s]); } }
  const bad = { on: a.quiet < 32, nong: a.cool < 32, toi: a.light < 32, cao: u.f > 3 && !g.b.sys.thangmay1, chat: h.mem.length >= t.cap && t.cap > 2, am: a.dry < 34 }[gu.hate]; if (bad) { v *= .93; dislikes.push({ on: 'Nghe tiếng xe rõ quá.', nong: 'Trưa chắc nóng lắm.', toi: 'Phòng hơi tối.', cao: 'Leo xong tới nơi quên mình leo chi.', chat: 'Vừa khít, xoay người là đụng.', am: 'Có mùi ẩm nè.' }[gu.hate]!); }
  if (f > 62) likes.unshift('Đúng kiểu em thích luôn.'); if (h.mem.length === 1 && t.cap >= 4) { v *= .88; dislikes.push('Rộng quá, em ở lạc mất.'); }
  v *= 1 + gu.urg / 1400; return { ok: !fail, fail, value: Math.min(h.max, Math.round(v / 50_000) * 50_000), likes: likes.slice(0, 3), dislikes: dislikes.slice(0, 3), f };
}
const say = (g: Game, gu: Guest, k: string, o: { gia?: number; mon?: string } = {}) => { const L = STYLE[gu.style].l[k] ?? STYLE[gu.style].l.nghi, x = L.filter((s) => !g.recent.includes(s)), t = pick(x.length ? x : L, g.seed, gu.h, gu.neg.round, k); g.recent.push(t); if (g.recent.length > 70) g.recent.shift(); return t.replace('{gia}', shortGia(o.gia ?? gu.neg.offer)).replace('{mon}', o.mon ?? 'chút đồ'); };
export const shortGia = (n: number) => { const tr = Math.floor(n / 1e6), r = Math.round((n % 1e6) / 1e3); return tr ? (r ? (r % 100 ? `${tr} triệu ${r} ngàn` : `${tr} triệu ${r / 100}`) : `${tr} triệu`) : `${r} ngàn`; };
const OPEN = ['Phòng này trả {gia} một tháng được không ạ?', 'Ở được đó. {gia} là vừa túi tiền, mình chốt nha?', 'Tính tới tính lui thì trả được {gia} thôi ạ.', 'Coi xong thấy ưng rồi. {gia} được không?', '{gia} một tháng thì dọn vô liền trong tuần.', 'Chỗ kia họ đưa giá rồi, mà thích ở đây hơn. {gia} nha?', 'Nói thiệt là đang để dành tiền, {gia} có được không ạ?', 'Phòng vầy chắc {gia} là hợp lý ha?', 'Nếu {gia} thì khỏi coi thêm chỗ nào nữa.', 'Hỏi thẳng luôn nha: {gia}, chịu không?', 'Hồi nãy đi đường có tính rồi, {gia} là trả đều được.', '{gia} đi, tháng nào cũng đóng đúng ngày.'];
/** Khách coi phòng xong tự đưa giá trước, thường thấp hơn mức chịu trả thật để còn chỗ thương lượng */
export function opening(g: Game, gu: Guest) {
  const n = gu.neg, L = appraise(g, gu, U(g, gu.unit)!), r = rnd(g.seed, gu.h, gu.unit, 'mo'), v = Math.min(g.hhs[gu.h].max, L.value * (n.term === 12 && gu.term === 0 ? .94 : n.term === 0 && gu.term === 12 ? .96 : n.term === gu.term ? 1.015 : 1) * (n.dep === 0 ? 1.03 : n.dep === 2 ? .975 : 1));
  n.offer = r50(Math.min(v, n.price) * (1 - .02 - gu.hag * .07 - r * .03)); n.move = 'mo'; n.slot = undefined; n.st = 'ban'; const T = OPEN.filter((x) => !g.recent.includes(x)), t = pick(T.length ? T : OPEN, g.seed, gu.h, gu.unit, 'mo2'); if (!n.tpl) { n.tpl = t; g.recent.push(t); if (g.recent.length > 70) g.recent.shift(); }
  const x = n.tpl.replace('{gia}', shortGia(n.offer)); n.say = x[0].toUpperCase() + x.slice(1); n.log.push({ me: false, t: n.say });
}
/** Phản ứng của khách với điều kiện hiện tại. Kết quả chỉ phụ thuộc seed, khách, vòng và điều kiện. */
export function react(g: Game, gu: Guest): string {
  const n = gu.neg, u = U(g, gu.unit)!, h = g.hhs[gu.h], L = appraise(g, gu, u), K = [g.seed, gu.h, n.round] as const, depNeed = n.dep > gu.depMax, set = (m: string, o: { offer?: number; mon?: string; slot?: string } = {}) => { n.move = m; n.offer = o.offer ?? n.price; n.slot = o.slot; n.say = say(g, gu, m === 'mem' ? 'ok' : m, { gia: n.offer, mon: o.mon }); n.log.push({ me: false, t: n.say }); n.st = m === 'ok' ? 'chot' : m === 'di' ? 'thoi' : 'ban'; return m; };
  const wish = (m: string) => { const f = promised(u, [...n.gift, m]), v2 = withFin(u, f, () => look(g, gu, u)).value, q = giftOf(m), gain = withFin(u, promised(u, [m]), () => market(g, u)) - market(g, u); void q; return set('do', { slot: m, mon: slotName(m), offer: r50(Math.min(v2 * .99, Math.max(n.price, Math.min(L.value, n.price) + gain * .75))) }); };
  if (!L.ok) { n.move = (['kho', 'yen', 'mang', 'wc'].includes(gu.must) || L.fail.includes('máy lạnh')) && h.mem.length <= TPL[u.k].cap ? 'sua' : 'di'; n.say = L.fail; n.log.push({ me: false, t: n.say }); n.st = 'thoi'; return 'di'; }
  let v = L.value; const flake = TRAIT[g.people[h.mem[0]].trait].flake;
  if (n.term === 12 && gu.term === 0) v *= .94; if (n.term === 0 && gu.term === 12) v *= .96; if (n.term === gu.term) v *= 1.015; if (n.dep === 0) v *= 1.03; if (n.dep === 2) v *= .975; if (n.prepay) v *= .985; v = Math.min(h.max, v);
  const last = n.round >= 3, p = n.price, r = rnd(...K, 'r');
  if (p <= v) {
    if (depNeed && !last) return set('coc'); if (depNeed) return set('di');
    const miss = missing(gu, u, 7e6);
    if (n.round === 0 && p > h.want && gu.hag > .55 && r < gu.hag * .75) { if (miss && r < .4) return wish(miss); return set('giam', { offer: r50(Math.max(h.want, p * (.9 + r * .06))) }); }
    const acNeed = (gu.need.cool ?? 0) >= 3 && (promised(u, n.gift).cool?.t ?? 0) < 3; if (acNeed) { if (n.round >= 2) return set('di'); return wish(missingAc(gu)); } // cần máy lạnh thì quạt không thay được
    return set('ok');
  }
  const gap = p / v; if (last) return set('di');
  if (gap > 1.32) return n.round === 0 && gu.hag > .5 ? set('giam', { offer: r50(v * .94) }) : set('di');
  if (depNeed && r < .5) return set('coc'); const miss = missing(gu, u, 12e6);
  if (miss && gap < 1.15 && r < .6) return wish(miss); if (r < .2 && gu.term === 12 && n.term !== 12 && STYLE[gu.style].l.dai) return set('dai', { offer: r50(v * .97) }); if (r < .34 && h.buf > v * 4 && STYLE[gu.style].l.truoc) return set('truoc', { offer: r50(v * .96) });
  if (r > .9 && n.round === 0 && STYLE[gu.style].l.khac && vacant(g).length > 1) return set('khac'); if (r > .8 && n.round < 2 && gu.urg < 50 && flake < 1) return set('nghi'); return set('giam', { offer: r50(v * (.93 + r * .05)) });
}
const missingAc = (gu: Guest) => `cool:${Math.max(3, gu.need.cool)}`;
const r50 = (x: number) => Math.round(x / 50_000) * 50_000;
export type NegAct = { a: 'xem' } | { a: 'hen' } | { a: 'dongy' } | { a: 'gia'; price: number } | { a: 'giu' } | { a: 'tang'; slot: string } | { a: 'dai' } | { a: 'coc'; dep: 0 | 1 | 2 } | { a: 'term'; term: Term } | { a: 'khac'; unit: string } | { a: 'tuchoi' };
/** Người chơi trả lời. Tối đa 3 vòng. Trả về true nếu đã ký. */
export function negotiate(g: Game, gu: Guest, act: NegAct): boolean {
  const n = gu.neg, me = (t: string) => n.log.push({ me: true, t }), u = U(g, gu.unit); if (!u || conOf(g, u.id) || (n.st === 'thoi' && act.a !== 'hen')) return false;
  const again = () => { if (n.move === 'mo') { n.log.pop(); opening(g, gu); } return false; }; // chưa ra giá thì đổi điều kiện không tốn lượt, khách tính lại giá
  if (act.a === 'coc') { n.dep = act.dep; if (n.round === 0) return again(); me(act.dep ? `Cọc ${act.dep} tháng nha.` : 'Khỏi cọc luôn.'); }
  else if (act.a === 'term') { n.term = act.term; if (n.round === 0) return again(); me(act.term ? `Ký ${act.term} tháng nha.` : 'Khỏi ký, báo trước một tháng là được.'); }
  else if (act.a === 'xem') { if (n.st !== 'moi') return false; gu.hold = false; if (n.round === 0 && appraise(g, gu, u).ok) opening(g, gu); else react(g, gu); if ((n.st as string) === 'thoi' && n.move !== 'sua') drop(g, gu, 'gia'); return false; }
  else if (act.a === 'hen') { if (n.move !== 'sua') return false; me('Để mình sửa xong rồi mời em qua coi lại nha.'); n.st = 'moi'; n.move = ''; gu.hold = true; gu.until = today(g) + 16; return false; }
  else if (act.a === 'tuchoi') { me('Xin lỗi, phòng này mình chưa hợp nhau.'); n.st = 'thoi'; drop(g, gu, 'tuchoi'); return false; }
  else if (act.a === 'khac') { gu.unit = act.unit; const x = U(g, act.unit)!; n.price = market(g, x); n.round = 0; n.gift = []; n.tpl = ''; n.st = 'moi'; me(`Qua coi thử phòng ${x.id} nha.`); return false; }
  else if (act.a === 'gia') { n.price = r50(Math.max(300_000, act.price)); me(`${shortGia(n.price)} nha.`); }
  else if (act.a === 'giu') me('Giá này mình giữ, bù lại phòng sạch, sửa đồ trong ngày.');
  else if (act.a === 'tang') { n.gift.push(act.slot); me(`Mình làm ${slotName(act.slot)} trước khi em dọn vào.`); }
  else if (act.a === 'dai') { n.term = 12; n.price = r50(n.price * .95); me(`Ký 12 tháng thì ${shortGia(n.price)}.`); }
  else if (act.a === 'dongy') {
    if (n.move === 'mo' || n.move === 'giam' || n.move === 'dai' || n.move === 'truoc') n.price = n.offer; if (n.move === 'dai') n.term = 12; if (n.move === 'truoc') n.prepay = 3; if (n.move === 'coc') n.dep = gu.depMax; if (n.move === 'do' && n.slot) { n.gift.push(n.slot); n.price = n.offer; } me('Được, chốt vậy đi.'); if (n.move !== 'nghi' && n.move !== 'coc' && n.dep > gu.depMax) { n.move = 'coc'; n.offer = n.price; n.say = say(g, gu, 'coc'); n.log.push({ me: false, t: n.say }); return false; }
    if (n.move === 'nghi') { gu.until = Math.max(gu.until, today(g) + 2); gu.hold = true; n.st = 'moi'; n.move = ''; n.round = Math.min(3, n.round + 1); return false; }
    return sign(g, gu);
  }
  n.round = Math.min(3, n.round + 1); react(g, gu); if ((n.st as string) === 'thoi') drop(g, gu, 'gia'); return false;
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
  g.guests = g.guests.filter((x) => { if (x === gu) return false; if (x.unit === u.id) { const v2 = vacant(g).find((y) => y.id !== u.id && TPL[y.k].cap >= g.hhs[x.h].mem.length); if (v2) { x.unit = v2.id; x.neg.price = market(g, v2); x.neg.st = 'moi'; x.neg.round = 0; x.neg.tpl = ''; return true; } purge(g, x.h); return false; } return true; });
  g.chat.push({ d, m: 0, who: h.name, look: g.people[h.mem[0]].look, t: `Chào cả nhà, ${h.name} mới dọn vô phòng ${u.id} nha.`, h: h.id }); return true;
}
export { fmt, firstOf, interest, segment };
