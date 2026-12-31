import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { newGame } from '../src/core/engine';
import { bust, conH, U } from '../src/core/home';
import { doRieng, kieu, TENDO } from '../src/core/baytri';
import { makeHH } from '../src/core/guest';
import { relocate } from '../src/core/don';
import { market } from '../src/core/home';
import { HOBBY } from '../src/content/house';
const DEF = new Set(readFileSync('src/render/sprites.txt', 'utf8').split('\n').map((l) => l.split('|')[0]));
const vao = (g: any, u: string, k: string, ngay: number) => { const h = makeHH(g, k, U(g, u)!).h, d = Math.floor(g.tick / 144) - ngay; h.st = 'in'; h.since = d; g.hhs[h.id] = h; g.con.push({ id: 'c' + k, u, h: h.id, rent: 2e6, dep: 0, term: 6, start: d, end: null, st: 'active', leave: null }); bust(); return h; };
it('ngày đầu có vali, một tháng có đồ nghề, mỗi nhà một kiểu, tải lại không đổi', () => {
  const kieus = new Set<string>(); let nghe = 0; for (let i = 0; i < 60; i++) { const g = newGame({ seed: 5 }); g.nid += i; const h = vao(g, '103', 'k' + i, 0), u = U(g, '103')!; expect(doRieng(g, u).do[0]).toBe('vali'); g.tick += 144 * 12; bust(); const it1 = doRieng(g, u); expect(it1.buoc).toBe(1); expect(it1.do).not.toContain('vali'); g.tick += 144 * 25; bust(); const l = doRieng(g, u); expect(l.buoc).toBe(2); if (l.do.length > 1) nghe++; g.tick += 144 * 90; bust(); const s = doRieng(g, u); expect(s.buoc).toBe(3); expect(s.do.length).toBeGreaterThanOrEqual(l.do.length); for (const k of [...l.do, ...s.do]) expect(DEF.has(k) || ['plant', 'shelf', 'chairg'].includes(k), k).toBe(true);
    kieus.add(JSON.stringify(kieu(g, u))); const g2 = JSON.parse(JSON.stringify(g)); bust(); expect(kieu(g2, U(g2, '103')!)).toEqual(kieu(g, u)); expect(doRieng(g2, U(g2, '103')!)).toEqual(s); bust(); void h; } expect(kieus.size).toBe(60); expect(nghe).toBeGreaterThan(50);
});
it('đổi phòng thì đồ đi theo, bắt đầu lại từ thùng đồ, giá phòng cũ không đổi vì đồ của khách', () => {
  const g = newGame({ seed: 5 }), h = vao(g, '103', 'x', 200), u = U(g, '103')!; const gia = market(g, u); h.own = ['guitar']; bust(); expect(doRieng(g, u).do).toContain('guitar'); expect(market(g, u)).toBe(gia); const v = U(g, '104')!; v.st = 'home'; expect(relocate(g, h, v)).toBe(true); expect(conH(g, h.id)!.u).toBe('104'); expect(doRieng(g, u).do).toEqual([]); expect(doRieng(g, v).do[0]).toBe('vali'); expect(h.own).toEqual(['guitar']);
});
it('món nào cũng có tên và hình', () => { for (const k in TENDO) expect(DEF.has(k), k).toBe(true); for (const h of Object.values(HOBBY)) for (const [k] of h.items) expect(DEF.has(k) || ['plant', 'shelf', 'chairg'].includes(k), k).toBe(true); });
