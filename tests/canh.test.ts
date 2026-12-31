import { expect, it } from 'vitest';
import { newGame, runDays } from '../src/core/engine';
import { Agents } from '../src/render/agents';
import { floorY, unitX } from '../src/render/agents';
import { RW } from '../src/render/room';
import { bust, U } from '../src/core/home';
import { mkUnit } from '../src/core/estate';
import { newGuest, sign } from '../src/core/guest';
it('ngắm cả ngày: không ai đứng chồng lên nhau, không ai ra ngoài tường, mỗi người chỉ ở một nơi', () => {
  const g = newGame({ seed: 4 }); g.b.floors = 3; for (let f = 1; f < 3; f++) { g.b.units.push(mkUnit(g, f, 0, 'canho'), mkUnit(g, f, 2, 'canho')); } bust(); for (const u of g.b.units) if (u.st === 'home') for (let i = 0; i < 40; i++) { const x = newGuest(g, u, u.id + i); if (g.hhs[x.h].mem.length > (u.k === 'canho' ? 2 : 0)) { if (sign(g, x)) break; } } runDays(g, 1);
  const A = new Agents(); A.sync(g); expect(A.list.length).toBeGreaterThan(14); expect(new Set(A.list.map((a) => a.id)).size).toBe(A.list.length); let chong = 0, n = 0; const lying = new Set<string>();
  for (let s = 0; s < 9000; s++) { const hour = (s / 9000) * 24; A.update(g, .2, hour); if (s % 10) continue; const E = A.list.filter((a) => a.mode === 'nha' && !a.next); for (const a of E) { n++; for (const b of E) if (a.id < b.id && Math.abs(a.x - b.x) < 12 && Math.abs(a.y - b.y) < 8) chong++; const u = U(g, a.u)!; if (a.where === 'phòng ' + a.u) { expect(a.x).toBeGreaterThan(unitX(u)); expect(a.x).toBeLessThan(unitX(u) + u.w * RW); expect(Math.abs(a.y - floorY(u.f))).toBeLessThan(20); } } for (const a of A.list) if (a.mode === 'nam') { lying.add(a.id); expect(a.x - unitX(U(g, a.u)!)).toBeLessThan(U(g, a.u)!.w * RW - 24); } }
  expect(n).toBeGreaterThan(3000); expect(chong / n).toBeLessThan(.004); expect(lying.size).toBeGreaterThan(10);
});
