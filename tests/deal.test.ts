import { expect, it } from 'vitest';
import { newGame } from '../src/core/engine';
import { appraise, negotiate } from '../src/core/guest';
import { bust, conOf, market, U } from '../src/core/home';
import { reconcile } from '../src/core/money';
it('mình ra giá hợp lý trước, khách chịu thì ký đúng giá đó, không chịu thì xin giảm hoặc xin điều kiện', () => {
  let ky = 0, xin = 0; for (let s = 1; s <= 200; s++) {
    const g = newGame({ seed: s }), x = g.guests[s % 3], u = U(g, x.unit)!, m = market(g, u); negotiate(g, x, { a: 'xem' }); if (!(s % 3)) expect(x.neg.move).toBe('mo'); else if (x.neg.move !== 'mo') continue; expect(x.neg.offer).toBe(m);
    negotiate(g, x, { a: 'term', term: 0 }); negotiate(g, x, { a: 'coc', dep: 2 }); expect(x.neg.round).toBe(0); expect(x.neg.log.length).toBe(1); negotiate(g, x, { a: 'coc', dep: 1 }); negotiate(g, x, { a: 'term', term: 6 }); expect(x.neg.offer).toBe(m);
    if (negotiate(g, x, { a: 'dongy' })) { expect(conOf(g, u.id)!.rent).toBe(m); ky++; } else { expect(x.neg.move).not.toBe('mo'); if (x.neg.st === 'ban') { expect(x.neg.offer).toBeLessThanOrEqual(m + 5e5); xin++; } } expect(reconcile(g)).toEqual({ cash: 0, esc: 0 });
  } expect(ky).toBeGreaterThan(30); expect(xin).toBeGreaterThan(30);
});
it('khách dư ngân sách chịu cao hơn giá hợp lý một phần, khách túi mỏng thì không, giá hợp lý theo món đã nâng chứ không theo thị trường', () => {
  const g = newGame({ seed: 5 }), x = g.guests[0], u = U(g, x.unit)!, h = g.hhs[x.h], m = market(g, u); h.ok = m * 1.5; h.max = m * 2; const giau = appraise(g, x, u).value; h.ok = m; h.max = m * .9; const ngheo = appraise(g, x, u).value; expect(giau).toBeGreaterThan(ngheo); expect(giau).toBeLessThanOrEqual(m * 1.3 + 5e4); expect(ngheo).toBeLessThanOrEqual(m * .9);
  g.mk.dan += 20; g.rep = 90; bust(); expect(market(g, u)).toBe(m); const k = Object.keys(u.fin)[0]; u.fin[k] = { ...u.fin[k], t: 4 }; bust(); expect(market(g, u)).toBeGreaterThan(m);
});
it('đòi thêm vừa phải thường được, đòi gấp đôi thì khách bỏ đi', () => { let up = 0, gone = 0; for (let s = 1; s <= 100; s++) { const g = newGame({ seed: s }), x = g.guests[0]; negotiate(g, x, { a: 'xem' }); const a = x.neg.offer; negotiate(g, x, { a: 'gia', price: a + 1e5 }); if (x.neg.st !== 'thoi' && x.neg.offer >= a) up++; const h = newGame({ seed: s }), y = h.guests[0]; negotiate(h, y, { a: 'xem' }); negotiate(h, y, { a: 'gia', price: a * 2 }); if (y.neg.st === 'thoi') gone++; } expect(up).toBeGreaterThan(70); expect(gone).toBeGreaterThan(90); });
