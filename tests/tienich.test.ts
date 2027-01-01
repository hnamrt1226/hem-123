import { expect, it } from 'vitest';
import { CHAINS, ICHLOI, SYS, THUTIEN } from '../src/content/house';
import { newGame, runDays } from '../src/core/engine';
import { bust, conH, conOf, homes, living, market, mood, nhaO, residents, tienIchThang, tiMon, tiNha } from '../src/core/home';
import { buyUp, chuTi, sysGain, upOf } from '../src/core/estate';
import { doiSong } from '../src/core/song';
import { dvSo, dvTien, dvTong, ghi } from '../src/core/sanh';
import { chuan } from '../src/core/save';
import { reconcile, today } from '../src/core/money';
import { ym } from '../src/core/cal';
it('giá hợp lý chỉ theo món trong phòng, đồ dùng chung không đổi giá phòng', () => {
  const g = newGame({ seed: 5 }), a = homes(g).map((u) => market(g, u)); expect(tienIchThang(g)).toBe(0);
  for (const s of SYS) g.b.sys[s.id] = { d: 1 }; g.b.dec.push(...CHAINS.flatMap((c) => c.ids).filter((x) => x === 'maihien')); bust(); expect(homes(g).map((u) => market(g, u))).toEqual(a); expect(tienIchThang(g)).toBeGreaterThan(5e5);
  const u = homes(g)[0], m = market(g, u); u.fin.bed = { ...u.fin.bed, t: 4 }; bust(); expect(market(g, u)).toBeGreaterThan(m);
});
it('tiện ích tự vào quỹ mỗi tối, đủ một tháng đúng bằng số ghi trên bảng; phòng trống không tính', () => {
  const g = newGame({ seed: 5 }); g.b.sys.router = { d: 1 }; g.b.sys.bep1 = { d: 1 }; bust(); const co = homes(g).filter((u) => conOf(g, u.id)).length; expect(co).toBeGreaterThan(0); const t = tienIchThang(g); expect(t / co).toBeGreaterThan(5e4);
  const k = ym(today(g)), c = g.books[k]?.dv ?? 0; const n = tienIchThang(g); runDays(g, 1); const d = (g.books[k]?.dv ?? 0) - c; expect(d).toBeGreaterThan(n / 32); expect(d).toBeLessThan(n / 27); expect(reconcile(g)).toEqual({ cash: 0, esc: 0 });
});
it('ván cũ: tách đồ dùng chung khỏi tiền phòng đúng một lần, món cơ bản không thu lại', () => {
  const g = newGame({ seed: 5 }); for (const c of CHAINS) for (const id of c.ids.slice(0, 2)) if (SYS.some((s) => s.id === id)) g.b.sys[id] = { d: 1 }; bust(); delete (g.flags as Record<string, number>).tienich; for (const c of g.con) c.rent = 45e5; const cu = g.con.reduce((s, c) => s + c.rent, 0), x = chuan(structuredClone(g)), moi = x.con.reduce((s, c) => s + c.rent, 0);
  expect(moi).toBeLessThan(cu); expect(moi).toBeGreaterThan(cu * .5); expect(reconcile(x)).toEqual(reconcile(g)); const y = chuan(structuredClone(x)); expect(y.con.map((c) => c.rent)).toEqual(x.con.map((c) => c.rent));
});
it('món chung nhân theo nhà đang ở, căn hộ 1,4 lần; thang máy từ tầng 3; máy giặt theo người và có trần', () => {
  const g = newGame({ seed: 5 }), n = nhaO(g); expect(n).toBe(2); expect(sysGain(g, 'router')).toBe(tiMon(g, 'router') * n); expect(chuTi(g, 'router')).toContain(`×\u00a0${n}\u00a0nhà`);
  expect(sysGain(g, 'thangmay1')).toBe(0); g.b.floors = 3;
  const u = homes(g).find((x) => conOf(g, x.id))!; u.f = 2; bust(); expect(sysGain(g, 'thangmay1')).toBe(tiMon(g, 'thangmay1')); u.w = 2; bust(); expect(sysGain(g, 'thangmay1')).toBe(Math.round(tiMon(g, 'thangmay1') * 1.4)); expect(sysGain(g, 'router')).toBe(Math.round(tiMon(g, 'router') * 2.4)); expect(chuTi(g, 'router')).toContain('1 căn hộ tính 1,4');
  const r = residents(g); expect(sysGain(g, 'maygiat')).toBe(Math.round((650e3 * (.35 + r / 22)) / 1e4) * 1e4); for (let i = 0; i < 60; i++) living(g)[0].mem.push(living(g)[0].mem[0]); bust(); expect(sysGain(g, 'maygiat')).toBe(1_040_000); expect(chuTi(g, 'maygiat')).toContain('mức trần');
});
it('thêm món thì tổng tăng đúng số đã ghi, trống phòng thì giảm', () => {
  const g = newGame({ seed: 5 }); g.cash = 9e9; for (const id of ['router', 'bep1', 'maygiat', 'maicach', 'hang1', 'sanphoi', 'sanhdep']) { const c = CHAINS.find((q) => q.ids.includes(id))!, a = tienIchThang(g), x = sysGain(g, id); expect(buyUp(g, upOf(g, c, id)), id).toBe(true); if (g.b.sys[id]) expect(tienIchThang(g) - a, id).toBe(x); }
  const t = tienIchThang(g), m = sysGain(g, 'maygiat'), o = homes(g).filter((u) => conOf(g, u.id)); expect(t).toBe(o.reduce((s, u) => s + tiNha(g, u), 0) + m); g.con.find((c) => c.st === 'active')!.st = 'ended'; bust(); expect(tienIchThang(g)).toBeLessThan(t);
});
it('nhu cầu cơ bản: không bậc nào thu tiền, bậc nào cũng ghi lợi ích, bếp, sảnh, khu nhận hàng làm khách vui hơn thật', () => {
  const g = newGame({ seed: 5 }); for (const c of CHAINS.filter((q) => 'gia dep'.includes(q.g))) for (const id of c.ids) { if (THUTIEN.includes(id) || id.startsWith('maygiat')) expect(upOf(g, c, id).gain.length, id).toBeGreaterThan(5); else { expect(sysGain(g, id), id).toBe(0); expect(ICHLOI[id] ?? upOf(g, c, id).gain, id).toBeTruthy(); } }
  const V = () => { bust(); return living(g).reduce((s, h) => s + mood(g, h, conH(g, h.id)!).s, 0); }; for (const k of ['bep1', 'bep2', 'hang1', 'hang2', 'sanhdep', 'sanhdep2', 'router', 'maicach', 'sanphoi', 'sanphoi2']) { const a = V(), e = doiSong(g, k); expect(e, k).not.toBeNull(); g.b.sys[k] = { d: 1 }; expect(V(), k).toBeGreaterThanOrEqual(a); } const a = V(); expect(a / living(g).length).toBeGreaterThan(50);
});
it('trạm sạc tính riêng, không cộng vào tổng của sảnh', () => { const g = newGame({ seed: 5 }); ghi(g, 'dvsac', dvTien(g, 'dvsac', 1, g.tick)); expect(dvSo(g, 'dvsac').a).toBeGreaterThan(0); expect(dvTong(g).a).toBe(0); });
