import { expect, it } from 'vitest';
import { newGame } from '../src/core/engine';
import { doChi, doDong, heChi, heDong, nenTang, nguonChi, nguonDong } from '../src/core/suchut';
it('hai chỉ số nằm trong 0 tới 100, nguồn cộng đủ 100, tăng đúng khi nhà tốt lên', () => { const g = newGame({ seed: 3 }); for (const L of [nguonDong(g), nguonChi(g)]) { expect(L.reduce((s, q) => s + q.w, 0)).toBe(100); expect(nenTang(L)).toBeTruthy(); } const a = doDong(g), b = doChi(g), ha = heDong(g), hb = heChi(g); g.rep = 100; g.nv = { don: { d: 0, m: '', n: 0, a: 0 } }; g.b.sys.dvnuoc = { d: 0 } as never; expect(doDong(g)).toBeGreaterThan(a); expect(doChi(g)).toBeGreaterThan(b); expect(heDong(g)).toBeGreaterThan(ha); expect(heChi(g)).toBeGreaterThan(hb); expect(doDong(g)).toBeLessThanOrEqual(100); });
