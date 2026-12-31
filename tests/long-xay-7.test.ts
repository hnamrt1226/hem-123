import { expect, it } from 'vitest';
import { play, sane } from './bot';
it('10 năm, kiểu xay, hạt 7', () => { const r = play(7, 'xay', 10, true); sane(r.g); expect(r.g.stats.signed).toBeGreaterThan(20); }, 400_000);
