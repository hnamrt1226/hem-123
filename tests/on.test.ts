import { expect, it } from 'vitest';
import { newGame } from '../src/core/engine';
import { bust, conH, dienTich, homes, living, mood, U } from '../src/core/home';
import { CACHAM, cachSua, onDB, song } from '../src/core/song';
it('tường tốt hơn thì bớt ồn đúng số ghi, khách vui hơn, chê ồn thì chỉ tới Cải tạo phòng', () => {
  const g = newGame({ seed: 5 }), h = living(g)[0], c = conH(g, h.id)!, u = U(g, c.u)!; h.taste = 'yentinh'; const S = (t: number) => { u.fin.reno = { t, w: 0 }; bust(); return [onDB(g, u), mood(g, h, c).s]; };
  const A = [1, 2, 3, 4, 5].map(S); for (let i = 1; i < 5; i++) { expect(A[0][0] - A[i][0]).toBe(CACHAM[i + 1]); expect(A[i][1]).toBeGreaterThan(A[i - 1][1]); }
  S(1); expect(song(g, u).find((x) => x.id === 'on')!.lv).toBeLessThan(0); expect(cachSua(g, u, 'd_on')[0].slot).toBe('reno');
});
it('diện tích cố định: phòng thường 20, căn hộ 45, có gác vẫn vậy', () => { const g = newGame({ seed: 5 }), u = homes(g)[0]; expect(dienTich(u)).toBe(20); u.gac = 5; u.fin.reno = { t: 5, w: 0 }; expect(dienTich(u)).toBe(20); u.gac = undefined; u.k = 'canho'; expect(dienTich(u)).toBe(45); });
