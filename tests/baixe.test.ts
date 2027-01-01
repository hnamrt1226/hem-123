import { expect, it } from 'vitest';
import { newGame, tick } from '../src/core/engine';
import { BAI, bikeCap, bikesNow, bust, capO, conH, living, market, U } from '../src/core/home';
import { buildFloor, buildOpt, CONG, gopDo, huyGop, mergeOpt, mkUnit, PHITACH, splitOpt, workDay, buocGac, giaGac, gacLoi, xayGac } from '../src/core/estate';
import { dangKy, guiNgay, leTick, muaBan, phiCau, phiSat, xeLe } from '../src/core/guixe';
import { xinBai } from '../src/core/life';
import { decide, view } from '../src/core/story';
import { dvSo } from '../src/core/sanh';
import { reconcile } from '../src/core/money';
import { keoTheo } from '../src/core/ketqua';
import { newGuest } from '../src/core/guest';
import { chuan } from '../src/core/save';
import { slotsOf } from '../src/content/house';
const mo = () => { const g = newGame({ seed: 5 }); bust(); return g; };
const len = (g: ReturnType<typeof mo>, lv: number) => { for (const id of BAI.slice(0, lv - 1)) g.b.sys[id] = { d: 0 }; bust(); };
it('xe khách lẻ không bao giờ lấn vào chỗ đã đăng ký', () => {
  for (const lv of [1, 2, 3, 5]) { const g = mo(); len(g, lv); let co = 0; for (let t = 0; t < 1500; t++) { const L = xeLe(g, t).filter((v) => v.den <= t && t < v.di); co += L.length; expect(L.length + dangKy(g)).toBeLessThanOrEqual(bikeCap(g)); expect(new Set(L.map((v) => v.s)).size).toBe(L.length); } expect(co).toBeGreaterThan(0); }
  const g = mo(); living(g)[0].bikes = bikeCap(g) + 3; bust(); expect(xeLe(g, 400)).toEqual([]);
});
it('tiền lượt vào đúng một lần lúc xe vừa tới, tiền tháng chia đều từng ngày', () => {
  const g = mo(); len(g, 3); g.pol.xeLuot = 5000; const c = g.cash; let n = 0; for (let i = 0; i < 288; i++) { g.tick++; n += xeLe(g).filter((v) => v.den === g.tick).length; leTick(g); } expect(n).toBeGreaterThan(0); expect(g.cash - c).toBe(n * 5000); expect(dvSo(g, 'bai').ma).toBe(n * 5000);
  living(g)[0].bikes = 2; bust(); g.pol.xe = 9e4; const a = g.cash; for (let i = 0; i < 30; i++) guiNgay(g, 30); expect(g.cash - a + dvSo(g, 'bv').ma).toBe(bikesNow(g) * 9e4); g.pol.xe = 0; const b = g.cash; guiNgay(g, 30); expect(g.cash).toBe(b); expect(Object.values(reconcile(g)).every((v) => !v)).toBe(true);
});
it('miễn phí thì vui và đông khách, đắt thì than', () => { const g = mo(), h = living(g)[0]; h.bikes = 1; g.pol.xe = 0; expect(phiSat(g, h)).toBeGreaterThan(0); const a = phiCau(g); g.pol.xe = 2e5; expect(phiSat(g, h)).toBeLessThan(-5); expect(phiCau(g)).toBeLessThan(a); h.bikes = 0; expect(phiSat(g, h)).toBe(0); });
it('người ở có lúc mua, có lúc bán, bãi đầy thì xin mở rộng', () => {
  const g = mo(), h = living(g)[0]; for (const i of h.mem) g.people[i].age = 'adult'; h.buf = h.inc * 9; let R = new Set<string>(); len(g, 3); for (let i = 0; i < 600; i++) { h.buf = h.inc * 9; R.add(muaBan(g, h, 'k' + i)); expect(h.bikes).toBeGreaterThanOrEqual(0); expect(h.bikes).toBeLessThanOrEqual(h.mem.length * 2); } expect([...R].sort()).toEqual(['', 'ban', 'mua']);
  for (const id of BAI) delete g.b.sys[id]; h.bikes = 0; living(g)[1].bikes = 6; bust(); R = new Set(); for (let i = 0; i < 600; i++) { h.buf = h.inc * 9; R.add(muaBan(g, h, 'z' + i)); } expect(R.has('xin')).toBe(true); expect(h.bikes).toBe(0);
  xinBai(g, h, true); const m = g.msgs.find((x) => x.kind === 'baixe')!; expect(view(g, m)!.ch.length).toBe(3); g.cash = 9e7; const cap = bikeCap(g); expect(decide(g, m.id, 0)).toContain('Bãi mới'); expect(bikeCap(g)).toBeGreaterThan(cap); expect(h.bikes).toBe(1);
});
it('gộp căn hộ 30 ngày, xây tầng 60 ngày, đang làm thì chưa cho thuê', () => {
  const g = mo(); g.cash = 9e9; g.b.floors = 2; for (let c = 0; c < 4; c++) g.b.units.push(mkUnit(g, 1, c, 'tro')); g.guests = []; bust(); expect([CONG.merge, CONG.floor]).toEqual([30, 60]);
  expect(buildOpt(g, mergeOpt(g, U(g, '201')!, U(g, '202')!))).toBe(true); expect(U(g, '201')!.st).toBe('build'); for (let i = 0; i < 29; i++) expect(workDay(g)).toEqual([]); expect(workDay(g).length).toBe(1); expect(U(g, '201')!.k).toBe('canho');
  expect(buildFloor(g, 'coban')).toBe(true); expect(buildFloor(g, 'coban')).toBe(false); const f = g.b.floors; for (let i = 0; i < 59; i++) workDay(g); expect(g.b.floors).toBe(f); workDay(g); expect(g.b.floors).toBe(f + 1);
});
it('tách hoặc huỷ gộp: trả phí, hai phòng thường đều cấp 2', () => {
  const g = mo(); g.cash = 9e9; g.b.floors = 2; for (let c = 0; c < 4; c++) g.b.units.push(mkUnit(g, 1, c, 'tro')); g.guests = []; bust(); U(g, '201')!.fin.bed = { t: 5, w: 0 };
  const cap2 = () => { for (const i of ['201', '202']) { const u = U(g, i)!; expect([u.k, u.st]).toEqual(['tro', 'home']); for (const s of slotsOf('tro')) expect(u.fin[s.id].t, i + s.id).toBe(2); } };
  buildOpt(g, mergeOpt(g, U(g, '201')!, U(g, '202')!)); expect(gopDo(g, '202')).toBeTruthy(); const a = g.cash; expect(huyGop(g, '202')).toBe(true); expect(a - g.cash).toBe(PHITACH); expect(g.jobs.length).toBe(0); cap2(); expect(huyGop(g, '202')).toBe(false);
  buildOpt(g, mergeOpt(g, U(g, '201')!, U(g, '202')!)); for (let i = 0; i < 30; i++) workDay(g); const b = g.cash, o = splitOpt(U(g, '201')!); expect(buildOpt(g, o)).toBe(true); expect(b - g.cash).toBe(o.cost); cap2();
});
it('chuyện kéo theo đa dạng, không lặp lại gần nhau', () => { const g = mo(); for (const k of [1, -1]) { const L: string[] = []; for (let i = 0; i < 24; i++) { keoTheo(g, 'x' + k + i, living(g)[i % living(g).length].id, k); L.push(g.kq![g.kq!.length - 1]); } expect(new Set(L).size).toBeGreaterThanOrEqual(6); for (let i = 3; i < L.length; i++) expect(L.slice(i - 3, i)).not.toContain(L[i]); } void conH; void tick; });
it('gác lửng: thêm một chỗ ở, năm bậc, giá tăng 15 tới 50%, nhà đông người chuộng hơn', () => {
  const g = mo(), u = g.b.units[2]; g.cash = 9e8; g.guests = []; { const a = market(g, u); let cu = 0; for (let t = 1; t <= 5; t++) { const k = gacLoi(g, u, t) / a; expect(k).toBeGreaterThan(cu); cu = k; } expect(gacLoi(g, u) / a).toBeGreaterThan(.12); expect(cu).toBeLessThan(.53); expect(u.gac).toBeUndefined(); for (const s of slotsOf('tro')) for (let t = 1; t <= 5; t++) expect(giaGac(u, t)).toBeGreaterThan(s.t[t - 1].cost); }
  const dem = (co: boolean) => { let n = 0; for (let i = 0; i < 400; i++) { const x = newGuest(g, u, 'gg' + co + i); if (g.hhs[x.h].mem.length > 1) n++; expect(g.hhs[x.h].mem.length).toBeLessThanOrEqual(capO(u)); g.guests = []; } return n; }; expect(capO(u)).toBe(2); const truoc = dem(false), c = g.cash; expect(xayGac(g, u)).toBe(true); expect(c - g.cash).toBe(9e6); expect(xayGac(g, u)).toBe(false); expect(capO(u)).toBe(3); expect(dem(true)).toBeGreaterThan(truoc * 1.5); const c2 = g.cash, gia = giaGac(u, 2); expect(xayGac(g, u, 4)).toBe(false); expect(buocGac(g, u, 2).gia).toBe(gia); expect(xayGac(g, u, 2)).toBe(true); expect(c2 - g.cash).toBe(gia); expect(u.gac).toBe(2); expect(xayGac(g, u, 1)).toBe(false); expect(capO(u)).toBe(3); const v: any = JSON.parse(JSON.stringify(g)); v.b.units[2].gac = true; v.b.units[2].fin.bed = { t: 5, w: 0 }; expect(chuan(v).b.units[2].gac).toBe(3);
});
