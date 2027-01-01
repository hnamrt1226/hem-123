import { expect, it } from 'vitest';
import { newGame } from '../src/core/engine';
import { tuaThang } from '../src/core/tua';
import { reconcile } from '../src/core/money';
import { tickDay, tickMin, ymd } from '../src/core/cal';
it('tua tới 7 giờ mùng 1, chỉ dừng khi có việc gấp, chuyện chưa trả lời vẫn còn đó', () => { let den = 0, dung = 0; for (let s = 1; s <= 5; s++) { const a = newGame({ seed: s }); for (let k = 0; k < 6; k++) { const cho = a.msgs.filter((m) => !m.done && m.kind === 'arc').map((m) => m.id), r = tuaThang(a); expect(r.ngay).toBeLessThanOrEqual(31); if (r.vi) { dung++; expect(a.msgs.some((m) => !m.done && m.urgent && m.title === r.vi)).toBe(true); } else { den++; expect(ymd(tickDay(a.tick)).d).toBe(1); expect(tickMin(a.tick)).toBe(420); } void cho; for (const m of a.msgs) if (!m.done && m.kind === 'arc') expect(m.until).toBeGreaterThan(tickDay(a.tick)); } expect(reconcile(a)).toEqual({ cash: 0, esc: 0 }); } expect(den).toBeGreaterThan(dung * 2); }, 20000);
