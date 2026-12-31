import { expect, it } from 'vitest';
import { play, sane } from './bot';
it('10 năm, kiểu hien, hạt 123', () => { const r = play(123, 'hien', 10, true); sane(r.g); expect(r.g.stats.signed).toBeGreaterThan(20); }, 400_000);
