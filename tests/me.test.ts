import { expect, it } from 'vitest';
import { newGame, runDays } from '../src/core/engine';
import { ac, clean, fill, greet, HOUSES, MAXH, MAXN, NAMES } from '../src/core/me';
import { exportText, importText } from '../src/core/save';
import { subst } from '../src/core/story';
it('đặt tên: cắt gọn, nam nữ gọi đúng, lưu và mở lại còn nguyên, ván cũ vẫn chạy', () => {
  expect(clean('  Bé \n  Ba  ', MAXN)).toBe('Bé Ba'); expect(clean('   ', MAXN)).toBe(''); expect([...clean('ộ'.repeat(40), MAXH)].length).toBe(MAXH); for (const n of [...NAMES.nam, ...NAMES.nu]) expect(clean(n, MAXN)).toBe(n); for (const n of HOUSES) expect(clean(n, MAXH)).toBe(n);
  const g = newGame({ seed: 4, name: 'Trọ Mèo Cam', me: { n: 'Mai', nu: true } }), o = newGame({ seed: 4 }); expect(ac(g)).toBe('chị'); expect(subst(g, 'Muốn nghe anh chị nói.', {})).toBe('Muốn nghe chị nói.'); expect(fill(g, '{ten} coi {tro}')).toBe('Mai coi Trọ Mèo Cam'); expect(greet(g).join()).not.toContain('{');
  expect(o.me).toBeUndefined(); expect(greet(o)).toEqual([]); expect(subst(o, 'anh chị', {})).toBe('anh chị'); runDays(g, 60); runDays(o, 60); expect([g.cash, g.con.length]).toEqual([o.cash, o.con.length]); const r = importText(exportText(g)); expect([r.name, r.me]).toEqual(['Trọ Mèo Cam', { n: 'Mai', nu: true }]);
});
