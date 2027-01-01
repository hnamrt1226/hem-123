import { expect, it } from 'vitest';
import { newGame, runDays } from '../src/core/engine';
import { BV, bvNow } from '../src/core/guixe';
import { baiLv, bust, conH, living, mood } from '../src/core/home';
import { reconcile } from '../src/core/money';
import { ym } from '../src/core/cal';
import { today } from '../src/core/money';
import { dvSo } from '../src/core/sanh';
it('bãi cấp nào có người giữ xe cấp đó, lương mỗi tháng không quá nửa tiền gửi xe', () => {
  for (const lv of [1, 2, 3, 4, 5]) for (const phi of [0, 8e4, 2e5]) {
    const g = newGame({ seed: 7 }); for (let i = 1; i < lv; i++) g.b.sys['baixe' + i] = { d: 0 }; g.pol.xe = phi; for (const h of living(g)) h.bikes = 2; bust(); expect(baiLv(g)).toBe(lv); expect(bvNow(g)).toBe(BV[lv - 1]); let luong = 0;
    runDays(g, 75, (q) => { const thu = dvSo(q, 'bai').ma, tra = dvSo(q, 'bv').ma; expect(tra).toBeLessThanOrEqual(thu * .5 + 1); expect(tra).toBeLessThanOrEqual(BV[lv - 1].w + 1); }); for (const t of g.led) if (/^Lương giữ xe/.test(t.note)) { luong -= t.a; const xe = g.led.filter((x) => /^Gửi xe/.test(x.note) && ym(x.d) === ym(t.d)).reduce((s, x) => s + x.a, 0); expect(-t.a).toBeLessThanOrEqual(xe * .5 + 1); } expect(luong).toBeGreaterThan(0); expect(reconcile(g)).toEqual({ cash: 0, esc: 0 }); void today;
  }
}, 60000);
it('không thu tiền gửi xe thì không tốn lương, cấp cao người có xe yên tâm hơn', () => {
  const g = newGame({ seed: 7 }); g.pol.xe = 0; g.pol.xeLuot = 0; runDays(g, 40); expect(g.led.some((t) => /Lương giữ xe/.test(t.note))).toBe(false); const h = living(g)[0], c = conH(g, h.id)!; h.bikes = 1; for (let i = 1; i < 5; i++) g.b.sys['baixe' + i] = { d: 0 }; bust(); expect(mood(g, h, c).parts.find((p) => p[0] === '+~bãi xe có người trông')?.[1]).toBeGreaterThan(1.5); h.bikes = 0; bust(); expect(mood(g, h, c).parts.some((p) => p[0] === '+~bãi xe có người trông')).toBe(false);
});
