import { expect, it } from 'vitest';
import { newGame } from '../src/core/engine';
import { doChi, doDong, heChi, heDong, nenTang, nguonChi, nguonDong } from '../src/core/suchut';
import { billOf, forecast } from '../src/core/estate';
it('hai chỉ số nằm trong 0 tới 100, nguồn cộng đủ 100', () => { const g = newGame({ seed: 3 }); for (const L of [nguonDong(g), nguonChi(g)]) { expect(L.reduce((s, q) => s + q.w, 0)).toBe(100); expect(nenTang(L)).toBeTruthy(); } for (const x of [doDong(g), doChi(g)]) { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(100); } });
it('nâng lên thì hàng quán đông hơn, mỗi khách mua nhiều hơn, doanh thu tăng đúng tỉ lệ', () => { const g = newGame({ seed: 3 }), o = { model: 'bunrieu', spot: 'san0' }, f = forecast(g, o), b = billOf(g, o.model), a = heDong(g) * heChi(g), d = heDong(g); g.rep = 100; expect(heDong(g)).toBeGreaterThan(d); expect(billOf(g, o.model)).toBe(b); g.b.sys.sanhdep = { d: 0 } as never; expect(billOf(g, o.model)).toBeGreaterThan(b); expect(forecast(g, o) / f).toBeCloseTo((heDong(g) * heChi(g)) / a, 4); });
