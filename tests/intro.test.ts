import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { INTRO } from '../src/content/intro';
it('truyện mở đầu: 9 trang, trang nào cũng có tranh, tên và lời, người nói đều có mặt', () => { const art = readFileSync('src/render/intro.ts', 'utf8'); expect(INTRO.length).toBe(9); for (const p of INTRO) { expect(p.n && p.l.length).toBeTruthy(); expect(art).toContain(`\n  ${p.art}(x, f`); for (const [n, t] of p.l) { expect(['', 'Dì May', 'Bạn', 'Chú Bảy Khoá', 'Hân']).toContain(n); expect(t.length).toBeLessThan(170); } } });
