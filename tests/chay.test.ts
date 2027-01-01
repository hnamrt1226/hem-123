import { expect, it } from 'vitest';
import { newGame, runDays } from '../src/core/engine';
import { chayLv, chayPc, hoiChay, kiemTra, phatChay } from '../src/core/chay';
import { bust } from '../src/core/home';
import { reconcile } from '../src/core/money';
import { decide, view } from '../src/core/story';
import { SYSM } from '../src/content/house';
const nha = (s: number, tang = 3) => { const g = newGame({ seed: s }); g.cash += 9e7; g.cash0 += 9e7; g.b.floors = tang; bust(); return g; };
it('chưa có bình thì bị phạt, lắp rồi thì thôi', () => {
  let thieu = 0, du = 0; for (let s = 1; s <= 12; s++) for (const co of [0, 1]) { const g = nha(s); if (co) g.b.sys.pccc = { d: 0 } as never; bust(); expect(chayPc(g) > 0).toBe(!co); runDays(g, 400); const n = g.flags.phatchay ?? 0; if (co) du += n; else thieu += n; expect(reconcile(g)).toEqual({ cash: 0, esc: 0 }); } expect(du).toBe(0); expect(thieu).toBeGreaterThan(6);
}, 60000);
it('nhà một tầng chưa bị kiểm tra, nhưng mua giấy phép và bình được ngay', () => { expect(chayPc(nha(1, 1))).toBe(0); expect(SYSM.pccc.minFl).toBe(1); });
it('nộp phạt đúng tiền, lắp luôn thì có bình, lần sau nặng hơn', () => {
  const g = nha(2), p = phatChay(g), m = kiemTra(g), c = g.cash, v = view(g, m)!; expect(v.ch.length).toBe(2); decide(g, m.id, 1); expect(c - g.cash).toBe(p); expect(phatChay(g)).toBeGreaterThan(p);
  const q = kiemTra(g), cost = hoiChay(g, q).ch[0].cost!, k = g.cash; decide(g, q.id, 0); expect(k - g.cash).toBe(cost); runDays(g, 1); expect(chayLv(g)).toBe(1);
});
