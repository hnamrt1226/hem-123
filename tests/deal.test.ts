import { expect, it } from 'vitest';
import { newGame } from '../src/core/engine';
import { appraise, negotiate } from '../src/core/guest';
import { conOf, U } from '../src/core/home';
import { reconcile } from '../src/core/money';
it('khách tự ra giá trước, chốt là ký đúng giá đó, đổi điều kiện trước khi trả giá không tốn lượt', () => {
  let coc = 0; for (let s = 1; s <= 200; s++) {
    const g = newGame({ seed: s }), x = g.guests[0], u = U(g, x.unit)!; negotiate(g, x, { a: 'xem' }); expect(x.neg.move).toBe('mo'); expect(x.neg.offer).toBeGreaterThan(1e6); expect(x.neg.offer).toBeLessThanOrEqual(appraise(g, x, u).value * 1.06);
    const a = x.neg.offer; negotiate(g, x, { a: 'term', term: 0 }); negotiate(g, x, { a: 'coc', dep: 2 }); expect(x.neg.round).toBe(0); expect(x.neg.log.length).toBe(1); negotiate(g, x, { a: 'coc', dep: 1 }); negotiate(g, x, { a: 'term', term: 6 }); expect(x.neg.offer).toBe(a);
    if (x.depMax < 2) { negotiate(g, x, { a: 'coc', dep: 2 }); const b = x.neg.offer; expect(negotiate(g, x, { a: 'dongy' })).toBe(false); expect(x.neg.move).toBe('coc'); expect(negotiate(g, x, { a: 'dongy' })).toBe(true); const c = conOf(g, u.id)!; expect(c.rent).toBe(b); expect(c.dep).toBe(b * x.depMax); coc++; }
    else { expect(negotiate(g, x, { a: 'dongy' })).toBe(true); expect(conOf(g, u.id)!.rent).toBe(a); } expect(reconcile(g)).toEqual({ cash: 0, esc: 0 });
  } expect(coc).toBeGreaterThan(20);
});
it('đòi thêm vừa phải thường được, đòi gấp đôi thì khách bỏ đi', () => { let up = 0, gone = 0; for (let s = 1; s <= 100; s++) { const g = newGame({ seed: s }), x = g.guests[0]; negotiate(g, x, { a: 'xem' }); const a = x.neg.offer; negotiate(g, x, { a: 'gia', price: a + 1e5 }); if (x.neg.st !== 'thoi' && x.neg.offer >= a) up++; const h = newGame({ seed: s }), y = h.guests[0]; negotiate(h, y, { a: 'xem' }); negotiate(h, y, { a: 'gia', price: a * 2 }); if (y.neg.st === 'thoi') gone++; } expect(up).toBeGreaterThan(70); expect(gone).toBeGreaterThan(90); });
