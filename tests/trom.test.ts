import { expect, it } from 'vitest';
import { newGame } from '../src/core/engine';
import { ACHAIN, hoiTrom, tromNgay, xayRa } from '../src/core/anninh';
import { TROM, tromPc } from '../src/content/trom';
import { bust, conH, living, mood } from '../src/core/home';
import { reconcile, today } from '../src/core/money';
import { decide, expire, view } from '../src/core/story';
import { CHAINS, ROOF, SYSM } from '../src/content/house';
const G = (s = 3) => { const g = newGame({ seed: s }); g.cash += 1e8; g.cash0 += 1e8; bust(); return g; };
it('chưa có an ninh thì mỗi tháng 75% mất trộm, lên bậc thì giảm đúng như bảng ghi', () => {
  for (const lv of [0, 1, 3, 5]) { let mat = 0, thang = 0; for (let s = 1; s <= 30; s++) { const g = G(s); ACHAIN.ids.slice(0, lv).forEach((k) => { g.b.sys[k] = { d: 0 }; }); bust(); const d0 = today(g); for (let d = d0 + 31; d < d0 + 31 + 720; d++) { g.tick = d * 144; const n = g.msgs.length; tromNgay(g); if (g.msgs.slice(n).some((m) => m.kind === 'trom')) mat++; for (const h of living(g)) h.bikes = 1; } thang += 23.7; } expect(Math.abs((mat / thang) * 100 - tromPc(lv))).toBeLessThan(5); }
  expect([0, 1, 2, 3, 4, 5].map(tromPc)).toEqual([75, 56, 41, 26, 11, 1.5]);
}, 60000);
it('đền đủ, đền nửa hay từ chối: tiền và sổ khớp, từ chối thì khách buồn và phòng khác lo', () => {
  for (const k of TROM) { const thu = (t: string) => { const g = G(), h = living(g)[0], n = h.bikes, m = xayRa(g, k, h), v = view(g, m)!, i = v.ch.findIndex((c) => c.t === t), a = g.cash; expect(i).toBeGreaterThanOrEqual(0); decide(g, m.id, i); expect(reconcile(g)).toEqual({ cash: 0, esc: 0 }); bust(); return { g, h, n, tra: a - g.cash, s: mood(g, h, conH(g, h.id)!).s }; };
    const du = thu('Đền đủ'), nua = thu('Đền một nửa'), ko = thu('Từ chối đền'); expect(du.tra).toBe(k.gia); expect(nua.tra).toBe(k.gia / 2); expect(ko.tra).toBe(0); expect(du.s).toBeGreaterThan(nua.s); expect(nua.s).toBeGreaterThan(ko.s); if (k.id === 'xemay') { expect(du.h.bikes).toBe(du.n); expect(ko.h.bikes).toBe(Math.max(0, ko.n - 1)); } if (living(ko.g).length > 1) expect(living(ko.g)[1].mods.some((x) => x.why === 'lo mất đồ không ai đền')).toBe(true); }
});
it('để quá hạn không trả lời thì coi như từ chối', () => { const g = G(), h = living(g)[0], m = xayRa(g, TROM[1], h), a = g.cash; expect(hoiTrom(g, m)!.ch.at(-1)!.t).toBe('Từ chối đền'); g.tick += 144 * 9; expire(g); expect(m.done).toBe(true); expect(g.cash).toBe(a); expect(h.mods.some((x) => x.why === 'bị từ chối đền đồ mất')).toBe(true); });
it('mọi món ở mục Tiện ích và Thu thêm đều đủ 5 bậc, bậc sau cần ít nhất bằng số tầng bậc trước', () => { for (const c of CHAINS.filter((c) => c.g === 'gia' || c.g === 'thu')) { expect(c.ids.length, c.n).toBe(5); const f = c.ids.map((k) => (SYSM[k] ?? ROOF[k]).minFl); for (let i = 1; i < 5; i++) { expect(f[i], c.ids[i]).toBeGreaterThanOrEqual(f[i - 1]); expect(SYSM[c.ids[i]].req).toBe(c.ids[i - 1]); } expect(f[4]).toBeGreaterThanOrEqual(5); } });
