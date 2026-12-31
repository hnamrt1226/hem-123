import { expect, it } from 'vitest';
import { newGame } from '../src/core/engine';
import { negotiate, newGuest } from '../src/core/guest';
import { homes, bust, living, conH, U } from '../src/core/home';
import { mkUnit } from '../src/core/estate';
import { goi, noi, xung } from '../src/core/xung';
import { headP, loverOf, meet, sexOf, yeu } from '../src/core/soc';
import { TPL } from '../src/content/house';
import { runDays } from '../src/core/engine';
import type { Game, Guest } from '../src/core/types';
/** Quy tắc viết riêng, không gọi lại bộ sinh, để bắt được lỗi của chính bộ sinh */
function soi(g: Game, x: Guest): string[] {
  const h = g.hhs[x.h], P = h.mem.map((i) => g.people[i]), a = P[0], u = U(g, x.unit)!, L: string[] = [], bad = (b: unknown, t: string) => b && L.push(t), kid = P.some((p) => p.age === 'kid'), cook = h.taste === 'bepnuc' || h.hobby === 'bep' || /nấu/.test(a.habit) || kid || h.type === 'bachau', wed = /vochong|moicuoi|giadinh/.test(h.type);
  bad(!h.bikes && x.must === 'xe', 'không xe mà bắt buộc có chỗ xe'); bad(!h.bikes && h.taste === 'mexe', 'mê xe mà không có xe'); bad(!h.bikes && /shipper|tài xế/.test(a.job), 'nghề chạy xe mà không có xe'); bad(h.bikes >= h.mem.length && P.some((p) => p.goal === 'dành tiền mua xe'), 'đủ xe rồi mà để dành mua xe');
  bad(!h.pet && x.must === 'thu', 'không thú cưng mà đòi được nuôi'); bad(h.pet && x.must !== 'thu', 'có thú cưng mà không hỏi được nuôi không'); bad(h.type === 'thucung' && !h.pet, 'ở với thú cưng mà không có con nào'); bad(P.some((p) => p.goal === 'thi quốc tịch cho con mèo') && !/mèo/.test(h.pet), 'lo giấy tờ cho con mèo không có'); bad(h.hobby === 'meo' && !/mèo/.test(h.pet), 'mê mèo mà không có mèo');
  bad(!cook && x.need.kit, 'không nấu ăn mà đòi bếp'); bad(u.k === 'tro' && (x.need.kit || x.need.living), 'đòi bếp, phòng khách ở phòng trọ thường');
  bad(h.mem.length > TPL[u.k].cap, 'đông hơn sức chứa'); bad(h.taste === 'giutre' && !kid, 'lo cho con nít mà không có con'); bad(kid && /sinh viên|nghiên cứu sinh/.test(a.job), 'sinh viên mà nuôi con');
  for (const p of P) { bad(p.age === 'kid' && p.job !== 'học trò nhỏ', 'trẻ con đi làm'); bad(p.age === 'kid' && /cưới|nợ|tiệm|công/.test(p.goal), 'trẻ con lo chuyện người lớn'); bad((wed || p.age === 'old') && p.goal === 'để dành cưới', 'đã cưới mà để dành cưới'); bad(p.goal === 'đổi sang việc ban ngày' && p.shift !== 'n', 'làm ngày mà muốn đổi sang làm ngày'); bad(p.goal === 'ra ở riêng khỏi bạn cùng phòng' && !/hoban|baban|calam/.test(h.type), 'ở một mình mà muốn ra riêng'); bad(p.age === 'old' && /sinh viên/.test(p.job), 'sinh viên già'); }
  bad(h.type === 'congtac' && (a.shift === 'f' || a.shift === 's'), 'hay đi công tác mà ở nhà cả ngày'); bad(h.type === 'kinhdoanh' && a.shift !== 'f', 'bán hàng tại phòng mà đi làm chỗ khác'); bad(h.type === 'calam' && (P[0].shift === 'n') === (P[1].shift === 'n'), 'lệch ca mà cùng ca'); bad(h.taste === 'reben' && (kid || a.shift === 'f'), 'chỉ về để ngủ mà ở nhà cả ngày');
  bad(h.taste === 'yentinh' && /bóng đá|điện thoại to|mê hát|tổ chức/.test(a.habit), 'cần yên mà tự làm ồn'); bad(h.taste === 'gon' && /thùng|đồ cũ|ve chai/.test(a.habit), 'thích ít đồ mà ôm đồ');
  bad(/đồng phục/.test(h.line) && a.shift === 'f', 'ở nhà mà mặc đồng phục'); bad(/chậu|húng quế/.test(h.line) && h.taste !== 'vuoncay', 'nói cây mà không trồng'); bad(/xe/.test(h.line) && /Chiếc này|Xe về/.test(h.line) && !h.bikes, 'nói chuyện xe mà không có xe');
  bad(h.max > h.inc * .55, 'tiền nhà quá nửa thu nhập'); bad(h.pub[1] > h.max * 1.02 || h.pub[0] >= h.pub[1], 'túi tiền hiện ra sai'); bad(new Set(P.map((p) => p.n)).size < P.length, 'trùng tên trong nhà');
  const me = xung(a), nu = sexOf(a) === 'g'; bad((['chị', 'cô', 'bà'].includes(me) && !nu) || (['anh', 'chú', 'ông'].includes(me) && nu), 'xưng hô sai giới'); bad(a.age === 'young' && !['em', 'tôi'].includes(me), 'trẻ mà xưng lớn'); bad(xung(a) !== me, 'xưng hô đổi giữa chừng'); return L;
}
const wide = (seed: number) => { const g = newGame({ seed }); g.b.floors = 2; for (let c = 0; c < 4; c += 2) g.b.units.push(mkUnit(g, 1, c, 'canho')); bust(); return g; };
it('5.000 hồ sơ khách không hồ sơ nào tự mâu thuẫn, mà vẫn đa dạng', () => {
  const bad: Record<string, number> = {}, seen = { type: new Set(), taste: new Set(), job: new Set(), goal: new Set(), hobby: new Set(), style: new Set(), xung: new Set(), combo: new Set() }; let n = 0, old = 0, pet = 0, noBike = 0;
  for (let s = 1; s <= 25; s++) { const g = wide(s); g.guests = []; const H = homes(g).filter((u) => ['103', '201', '203'].includes(u.id)); for (let i = 0; i < 200; i++, n++) { const x = newGuest(g, H[i % H.length], `hs${i}`), h = g.hhs[x.h], a = g.people[h.mem[0]]; for (const t of soi(g, x)) bad[t] = (bad[t] ?? 0) + 1; seen.type.add(h.type); seen.taste.add(h.taste); seen.job.add(a.job); seen.goal.add(a.goal); seen.hobby.add(h.hobby); seen.style.add(x.style); seen.xung.add(xung(a)); seen.combo.add([h.type, h.taste, a.job, a.trait].join()); if (a.age === 'old') old++; if (h.pet) pet++; if (!h.bikes) noBike++; } }
  expect(n).toBe(5000); expect(bad).toEqual({}); expect(seen.type.size).toBeGreaterThanOrEqual(14); expect(seen.taste.size).toBe(16); expect(seen.job.size).toBeGreaterThan(55); expect(seen.goal.size).toBeGreaterThan(22); expect(seen.hobby.size).toBeGreaterThan(6); expect(seen.style.size).toBeGreaterThan(13); expect(seen.xung.size).toBeGreaterThan(6); expect(seen.combo.size).toBeGreaterThan(4000); expect(old).toBeGreaterThan(40); expect(pet).toBeGreaterThan(300); expect(noBike).toBeGreaterThan(500);
}, 60000);
it('khách túi mỏng không nhận phòng quá sức, dù chủ trọ đòi thế nào', () => {
  let ky = 0, di = 0; for (let s = 1; s <= 6; s++) for (let i = 0; i < 60; i++) { const g = s % 2 ? wide(s) : newGame({ seed: s }); const u = homes(g).find((q) => q.id === (s % 2 ? '201' : '103'))!, x = newGuest(g, u, 'tui' + i), h = g.hhs[x.h]; negotiate(g, x, { a: 'xem' }); for (let k = 0; k < 6 && g.guests.includes(x) && ['ban', 'chot'].includes(x.neg.st); k++) negotiate(g, x, k < 2 && i % 2 ? { a: 'gia', price: x.neg.offer * 1.06 } : { a: 'dongy' }); const c = conH(g, h.id); if (c) { ky++; expect(c.rent, `${s}/${i}`).toBeLessThanOrEqual(h.max + 50_000); expect(c.dep).toBeLessThanOrEqual(c.rent * x.depMax); } else di++; } expect(ky).toBeGreaterThan(80); expect(di).toBeGreaterThan(30);
}, 60000);
it('xưng hô đổi đúng theo người nói', () => {
  const g = newGame({ seed: 5, me: { n: 'Lan', nu: true } as never }); expect(goi(g, 'bác')).toBe('con'); expect(noi(g, 'Dạ cho em về hỏi má một tiếng.', 'bác')).toBe('Cho bác về hỏi má một tiếng.'); expect(noi(g, 'Em quen anh Ba tổ trưởng đó.', 'chú')).toBe('Chú quen anh Ba tổ trưởng đó.'); expect(noi(g, 'Phòng này để hũ mắm nhỏ không cô?', 'em')).toBe('Phòng này để hũ mắm nhỏ không chị?'); expect(noi(g, 'Hai anh em mình ở chung.', 'tôi')).toBe('Hai anh em mình ở chung.');
});
it('người đã có đôi không yêu thêm ai, người dọn đi không còn trong phòng cũ', () => {
  const g = newGame({ seed: 8 }); g.cash += 1e9; g.cash0 += 1e9; g.b.floors = 3; for (let f = 1; f < 3; f++) for (let c = 0; c < 4; c++) g.b.units.push(mkUnit(g, f, c, 'tro')); bust();
  runDays(g, 700, (g) => { for (const x of [...g.guests]) { if (!g.guests.includes(x)) continue; negotiate(g, x, { a: 'xem' }); for (let k = 0; k < 4 && g.guests.includes(x) && ['ban', 'chot'].includes(x.neg.st); k++) negotiate(g, x, { a: 'dongy' }); }
    const so: Record<string, number> = {}; for (const P of Object.values(g.soc?.p ?? {})) if (P.tinh === 'yeu' || P.tinh === 'cuoi' || P.tinh === 'chung') for (const i of [P.a, P.b]) so[i] = (so[i] ?? 0) + 1; expect(Object.values(so).every((n) => n < 2)).toBe(true);
    const nha = living(g).flatMap((h) => h.mem); expect(new Set(nha).size).toBe(nha.length); for (const h of Object.values(g.hhs)) if (h.st === 'out') expect(conH(g, h.id)).toBeUndefined(); });
  void headP; void loverOf; void meet; void yeu;
}, 60000);
