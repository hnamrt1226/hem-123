import { expect, it } from 'vitest';
import { newGame, runDays, tick } from '../src/core/engine';
import { post, reconcile, today } from '../src/core/money';
import { hanAm, VONLAI } from '../src/core/phasan';
import { view, decide } from '../src/core/story';
import { migrate } from '../src/core/save';
import type { Game } from '../src/core/types';
const am = (g: Game, to = -5e8) => post(g, 'khac', to - g.cash, 'thử');
const same = (g: Game) => expect(reconcile(g)).toEqual({ cash: 0, esc: 0 });
it('tiền bắt buộc làm két âm, Dì May không tự ứng nữa', () => { const g = newGame({ seed: 3 }); g.loan = null; am(g, -2e6); expect(g.cash).toBe(-2e6); expect(g.loan).toBeNull(); same(g); });
it('hết âm trước hạn thì thoát, tin cũ tự đóng', () => { const g = newGame({ seed: 3 }); am(g); runDays(g, 2); expect(g.flags.amD).toBeDefined(); expect(g.msgs.some((m) => m.kind === 'am' && !m.done)).toBe(true); am(g, 5e8); runDays(g, 1); expect(g.flags.amD).toBeUndefined(); expect(g.msgs.some((m) => m.kind === 'am' && !m.done)).toBe(false); expect(g.flags.phasan).toBeUndefined(); });
it('âm liền 2 tháng là phá sản: nợ cũ xoá, mất máy và người làm; lần thứ tư là thua', () => {
  const g = newGame({ seed: 3 }); g.flags.danh = 2; g.b.sys.dvnuoc = 1 as never; g.nv = { tho: { d: 0, m: '', n: 0, a: 0 } };
  for (let n = 1; n <= 4; n++) { am(g); runDays(g, 1); const h = hanAm(g)! - today(g); expect(h).toBeGreaterThan(55); runDays(g, h - 2); expect(g.flags.phasan ?? 0).toBe(n - 1); runDays(g, 3); expect(g.flags.phasan).toBe(n); if (n < 4) { expect(g.cash).toBeGreaterThan(VONLAI - 2e7); expect(g.cash).toBeLessThan(5e7); expect(g.loan).toBeNull(); expect(Object.keys(g.nv ?? {})).toEqual([]); same(g); } }
  expect(g.flags.hetvan).toBeDefined(); const t = g.tick; tick(g); expect(g.tick).toBe(t);
});
it('tin hết tiền và phá sản có lựa chọn, chọn được', () => {
  for (const c of [0, 1, 2]) { const g = newGame({ seed: 3 }); am(g, -3e8); runDays(g, 64); const m = g.msgs.find((q) => q.kind === 'phasan')!; expect(m).toBeTruthy(); const v = view(g, m)!; expect(v.ch.length).toBe(3); decide(g, m.id, c); expect(m.done).toBe(true); same(g); expect(g.cash).toBeGreaterThan(0); }
});
it('mượn Dì May thì hết âm ngay', () => { const g = newGame({ seed: 3 }); g.loan = null; am(g, -2e6); runDays(g, 1); const m = g.msgs.find((q) => q.kind === 'am' && !q.done)!; decide(g, m.id, 0); expect(g.cash).toBeGreaterThan(0); expect(g.loan).toBeTruthy(); same(g); });
