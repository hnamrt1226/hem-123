import { expect, it } from 'vitest';
import { newGame, runDays } from '../src/core/engine';
import { makeHH, newGuest } from '../src/core/guest';
import { bust, conH, conOf, homes, living, U } from '../src/core/home';
import { mkUnit } from '../src/core/estate';
import { chuan } from '../src/core/save';
import { apply } from '../src/core/story';
import { apart, join, moveIn, relocate } from '../src/core/don';
import { LOAI, PETS, tachThu, thuOf } from '../src/core/thu';
import { Agents, floorY, SHAFT, unitX } from '../src/render/agents';
import { planOf } from '../src/render/room';
import { BayThu } from '../src/render/thu';
import CF from '../src/assets/pets/pets.json';
const nha = (seed = 4) => { const g = newGame({ seed }); g.b.floors = 3; for (let f = 1; f < 3; f++) for (let c = 0; c < 4; c++) if (!U(g, `${f + 1}0${c + 1}`)) g.b.units.push(mkUnit(g, f, c, 'tro')); bust(); return g; };
it('đủ chín loài, mỗi loài đúng một tờ hình, sáu hàng bốn cột', () => { expect(Object.values(LOAI).sort()).toEqual([...CF.names].sort()); expect(CF.rows.length).toBe(6); expect(CF.columns).toBe(4); });
it('chừng 15% hộ mới có thú, nội quy cấm thì không ai có', () => {
  const g = newGame({ seed: 9 }), u = homes(g)[2], dem = () => { let n = 0; for (let i = 0; i < 3000; i++) { const { h } = makeHH(g, 'k' + i, u, ''); if (h.pet) { n++; expect(PETS).toContain(h.pet); expect(h.petName).toBeTruthy(); expect(h.petCh).toBe(h.mem[0]); } delete g.hhs[h.id]; for (const m of h.mem) delete g.people[m]; } return n / 3000; };
  const p = dem(); expect(p).toBeGreaterThan(.13); expect(p).toBeLessThan(.17); g.pol.pet = false; expect(dem()).toBe(0);
});
it('người đang ở nhận nuôi được, tên và chủ giữ nguyên qua lưu, chuyển phòng, về chung, tách ra', () => {
  const g = nha(), [a, b] = living(g); a.pet = b.pet = ''; apply(g, 'pet.A', { A: a.id }, 'thu'); apply(g, 'pet.A.cho', { A: b.id }, 'thu'); expect(a.pet).toMatch(/^mèo/); expect(b.pet).toMatch(/^chó/); const ta = thuOf(a)[0], tb = thuOf(b)[0];
  const g2 = chuan(JSON.parse(JSON.stringify(g))); expect(thuOf(g2.hhs[a.id])).toEqual([ta]); const moi = homes(g).find((u) => u.id === '202')!; relocate(g, a, moi, 2e6); expect(thuOf(a)).toEqual([ta]);
  while (a.mem.length > 1) a.mem.pop(); while (b.mem.length > 1) b.mem.pop(); const bm = b.mem[0]; expect(join(g, a, b)).toBe(true); expect(thuOf(a)).toEqual([ta, tb]); const di = apart(g, a, bm, homes(g).find((u) => u.id === '303')!)!; expect(thuOf(a)).toEqual([ta]); expect(thuOf(di)).toEqual([tb]); expect(tachThu(a, 'ai đó')).toEqual([]);
});
it('ván cũ: loài cũ đổi sang loài có hình, có sẵn tên và chủ', () => { const g = newGame({ seed: 3 }), h = living(g)[0]; h.pet = 'mèo vàng'; delete h.petCh; delete h.petName; const q = chuan(JSON.parse(JSON.stringify(g))).hhs[h.id]; expect(q.pet).toBe('mèo cam'); expect(q.petName).toBeTruthy(); expect(q.petCh).toBe(q.mem[0]); });
it('một ngày của thú: không xuyên tường, không bay giữa tầng, đủ sáu kiểu, có ra đón, có chơi chung, dừng giờ thì đứng yên', () => {
  const g = nha(); for (const u of homes(g)) if (!conOf(g, u.id)) { const { h } = makeHH(g, 'd' + u.id, u, ''); moveIn(g, h, u, 2e6, 6); } bust(); let i = 0; for (const u of homes(g)) { const h = living(g).find((x) => conH(g, x.id)?.u === u.id); if (h) { h.pet = PETS[i % 9]; h.petName = 'T' + i; h.petCh = h.mem[0]; i++; } } expect(i).toBeGreaterThan(2);
  const A = new Agents(), B = new BayThu(), hang = new Set<number>(); A.sync(g); B.sync(g); expect(B.list.length).toBe(i); let don = 0, choi = 0, san = 0, qua = 0; const cu = new Map<string, { x: number; y: number; o: string; f: number }>();
  const t0 = g.tick; for (let s = 0; s < 36000; s++) { const phut = (s / 9000) * 1440; g.tick = t0 + Math.floor(phut / 10); const hour = (6.5 + phut / 60) % 24, dt = [1 / 60, 1 / 30, .16][s % 3]; A.update(g, dt, hour); B.update(g, dt, hour, A.list);
    for (const p of B.list) { hang.add(p.hang); const u = U(g, p.u)!, c = cu.get(p.id); if (p.viec === 'don') don++; if (p.viec === 'choi') choi++; if (p.o === 'san') { san++; expect(p.y).toBeGreaterThan(50); expect(p.x).toBeGreaterThanOrEqual(SHAFT); } else { expect(p.y).toBe(floorY(u.f) - 3); expect(p.x).toBeGreaterThanOrEqual(unitX(u) + 11); expect(p.x).toBeLessThanOrEqual(unitX(u) + planOf(u).wc - 12); } if (c && (c.o !== p.o || Math.abs(c.x - p.x) > 8)) { qua++; expect(Math.max(0, c.f)).toBe(0); } cu.set(p.id, { x: p.x, y: p.y, o: p.o, f: p.fade }); } }
  expect([...hang].sort()).toEqual([0, 1, 2, 3, 4, 5]); expect(don).toBeGreaterThan(0); expect(choi).toBeGreaterThan(0); expect(san).toBeGreaterThan(0); expect(qua).toBeGreaterThan(0);
  const yen = JSON.stringify(B.list); for (let k = 0; k < 50; k++) B.update(g, 0, 12, A.list); expect(JSON.stringify(B.list)).toBe(yen);
}, 60000);
it('chủ chuyển phòng thì thú qua phòng mới, chủ dọn đi thì thú đi theo', () => {
  const g = nha(), h = living(g)[0]; h.pet = 'mèo cam'; h.petName = 'Đậu'; h.petCh = h.mem[0]; const B = new BayThu(); B.sync(g); const p = B.list.find((q) => q.h === h.id)!; relocate(g, h, homes(g).find((u) => u.id === '302')!, 2e6); B.sync(g); expect(p.u).toBe('302'); expect(p.y).toBe(floorY(2) - 3); conH(g, h.id)!.st = 'ended'; bust(); B.sync(g); expect(B.list.some((q) => q.h === h.id)).toBe(false);
});
it('chạy một năm vẫn có nhà xin nuôi hoặc dọn vào cùng thú, khách có thú vẫn hỏi phòng được', () => { const g = newGame({ seed: 6 }); runDays(g, 60); const u = homes(g)[0]; let n = 0; for (let i = 0; i < 60; i++) { const x = newGuest(g, u, 'tt' + i); if (g.hhs[x.h].pet) { n++; expect(x.must).toBe('thu'); } } expect(n).toBeGreaterThan(1); });
