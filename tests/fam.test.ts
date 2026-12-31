import { expect, it } from 'vitest';
import { newGame } from '../src/core/engine';
import { makeHH, newGuest } from '../src/core/guest';
import { famName, kindOf, natOf } from '../src/core/fam';
import { BOY, CAST, GIRL, GOAL } from '../src/content/people';
import { NATION } from '../src/content/foreign';
const last = (n: string) => n.split(' ').pop()!;
it('nhiều kiểu khách, có đủ cặp đôi và gia đình, tên khớp số người', () => {
  const N: Record<string, number> = {}; for (let s = 1; s <= 8; s++) { const g = newGame({ seed: s }), u = g.b.units[2]; expect(g.guests.map((x) => kindOf(g.hhs[x.h]))).toEqual(['Một mình', 'Cặp đôi', 'Gia đình']);
    for (let i = 0; i < 100; i++) { const { h } = makeHH(g, 't' + i, u), k = kindOf(h); expect(['anhem', 'chiem', 'bachau']).not.toContain(h.type); const P = h.mem.map((m) => g.people[m]); N[k] = (N[k] ?? 0) + 1; expect(h.mem.length === 1).toBe(k === 'Một mình'); for (const p of P) expect(famName(g, h)).toContain(p.n); if (k === 'Cặp đôi') { expect(P.length).toBe(2); const [a, b] = P.map((p) => last(p.n)); expect((BOY.has(a) && BOY.has(b)) || (GIRL.has(a) && GIRL.has(b))).toBe(false); } } }
  expect(Object.keys(N).sort()).toEqual(['Cặp đôi', 'Gia đình', 'Một mình', 'Ở ghép']); expect(N['Cặp đôi']).toBeGreaterThan(140); expect(N['Gia đình']).toBeGreaterThan(90); expect(N['Một mình']).toBeGreaterThan(250); });
it('nhân vật riêng nào cũng có kiểu rõ ràng', () => { const g = newGame({ seed: 2 }); for (const c of CAST) { const { h } = makeHH(g, 'c' + c.id, null, c.id); expect(kindOf(h), c.id).toBeTruthy(); expect(h.name).toBe(c.n); expect(famName(g, h).split(c.n).length, famName(g, h)).toBe(2); } });
it('khách nước ngoài: tỉ lệ vừa phải, tên đúng nước, có hợp đồng, không lẫn vào ba khách đầu', () => {
  let f = 0, n = 0; const seen = new Set<string>(); for (let s = 1; s <= 8; s++) { const g = newGame({ seed: s }), u = g.b.units[2]; for (const x of g.guests) expect(natOf(g, g.hhs[x.h])).toBe('');
    for (let i = 0; i < 100; i++) { const x = newGuest(g, u, 'f' + i), h = g.hhs[x.h], nat = natOf(g, h); n++; if (!nat) { expect(x.style).not.toBe('nuocngoai'); continue; } f++; seen.add(nat); const P = h.mem.map((m) => g.people[m]); expect(P[0].from).toBeTruthy(); expect([6, 12]).toContain(x.term); expect(x.style).toBe('nuocngoai'); for (const p of P) { if (p.from) expect([...NATION[p.from].b, ...NATION[p.from].g]).toContain(p.n); expect(GOAL[p.goal], p.goal).toBeTruthy(); } } }
  expect(f / n).toBeGreaterThan(.08); expect(f / n).toBeLessThan(.19); expect(seen.size).toBe(Object.keys(NATION).length);
  const g = newGame({ seed: 5 }), x = newGuest(g, g.b.units[2], 'nn1'); expect(natOf(g, g.hhs[x.h])).not.toBe(''); });
