import { expect, it } from 'vitest';
import { play, sane } from './bot';
it('10 năm, kiểu hien, hạt 2026', () => { const r = play(2026, 'hien', 10, true); sane(r.g); expect(r.g.stats.signed).toBeGreaterThan(20); }, 400_000);
