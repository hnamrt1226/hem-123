import { expect, it } from 'vitest';
import { newGame, runDays } from '../src/core/engine';
import { cho, banCua, botSua, hoiTham, muaUngHo, nhoViec, tiemMo, tiemO, vuongNho } from '../src/core/tiem';
import { TIEM } from '../src/content/tiem';
import { reconcile, today } from '../src/core/money';
import { exportText, importText } from '../src/core/save';
import { conH, living, mood } from '../src/core/home';
it('bảng tiệm đủ dữ liệu, tiệm nào cũng mở được trong tuần', () => {
  for (const [k, L] of Object.entries(TIEM)) { expect(new Set(L.map((t) => t.id)).size, k).toBe(L.length); expect(L.some((t) => t.k === 'gt'), k).toBe(true); for (const t of L) { expect(t.say.length, t.id).toBe(3); expect(t.gia).toBeGreaterThan(0); expect(t.to).toBeGreaterThan(t.from); expect([0, 1, 2, 3, 4, 5, 6].filter((d) => tiemMo(t, d, t.from)).length, t.id).toBe(6); expect(tiemMo(t, 1, t.to)).toBe(false); } }
});
it('làm quen rồi nhờ việc: có hạn ngày, tiền khớp sổ, lưu và mở lại vẫn còn', () => {
  const g = newGame({ seed: 9 }), T = tiemO(g), gt = T.find((t) => t.k === 'gt')!, an = T.find((t) => t.k === 'an')!, sua = T.find((t) => t.k === 'sua')!, tin = T.find((t) => t.k === 'tin')!;
  expect(vuongNho(g, gt.id)).toBe('Cần quen mặt trước'); expect(nhoViec(g, gt.id)).toBe(''); const c = g.cash; expect(muaUngHo(g, gt.id)).not.toBe(''); expect(g.cash).toBe(c - gt.gia); expect(muaUngHo(g, gt.id)).toBe(''); expect(hoiTham(g, gt.id)).not.toBe(''); expect(hoiTham(g, gt.id)).toBe(''); expect(cho(g, gt.id, 'hoi')).toBe(3);
  runDays(g, 7); muaUngHo(g, gt.id); expect(banCua(g, gt.id).p).toBe(38); g.guests = []; if (!vuongNho(g, gt.id)) { expect(nhoViec(g, gt.id)).not.toBe(''); expect(g.guests.length).toBe(1); expect(cho(g, gt.id, 'nho')).toBe(60); }
  for (const t of [an, sua, tin]) (g.ban ??= {})[t.id] = { p: 80, hoi: -99, mua: -99, nho: -99 }; const h = living(g)[0], a = mood(g, h, conH(g, h.id)!).s; nhoViec(g, an.id); expect(mood(g, h, conH(g, h.id)!).s - a).toBeGreaterThanOrEqual(Math.min(4, 100 - a) - .01); expect(nhoViec(g, an.id)).toBe('');
  const r = g.rep; nhoViec(g, tin.id); expect(g.rep).toBe(Math.min(100, r + 2)); expect(botSua(g)).toBeCloseTo(.8); expect(reconcile(g)).toEqual({ cash: 0, esc: 0 }); const x = importText(exportText(g)); expect(x.ban).toEqual(g.ban); expect(today(x)).toBe(today(g));
});
