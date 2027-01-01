import { expect, it } from 'vitest';
import { CHAINS, SYS } from '../src/content/house';
import { newGame, runDays } from '../src/core/engine';
import { bust, conOf, homes, market, nhaO, tienIchThang, tiMon, tiNha } from '../src/core/home';
import { buyUp, chuTi, sysGain, upOf } from '../src/core/estate';
import { chuan } from '../src/core/save';
import { reconcile, today } from '../src/core/money';
import { ym } from '../src/core/cal';
it('giá hợp lý chỉ theo món trong phòng, đồ dùng chung không đổi giá phòng', () => {
  const g = newGame({ seed: 5 }), a = homes(g).map((u) => market(g, u)); expect(tienIchThang(g)).toBe(0);
  for (const s of SYS) g.b.sys[s.id] = { d: 1 }; g.b.dec.push(...CHAINS.flatMap((c) => c.ids).filter((x) => x === 'maihien')); bust(); expect(homes(g).map((u) => market(g, u))).toEqual(a); expect(tienIchThang(g)).toBeGreaterThan(1e6);
  const u = homes(g)[0], m = market(g, u); u.fin.bed = { ...u.fin.bed, t: 4 }; bust(); expect(market(g, u)).toBeGreaterThan(m);
});
it('tiện ích tự vào quỹ mỗi tối, đủ một tháng đúng bằng số ghi trên bảng; phòng trống không tính', () => {
  const g = newGame({ seed: 5 }); g.b.sys.router = { d: 1 }; g.b.sys.bep1 = { d: 1 }; bust(); const co = homes(g).filter((u) => conOf(g, u.id)).length; expect(co).toBeGreaterThan(0); const t = tienIchThang(g); expect(t / co).toBeGreaterThan(5e4);
  const k = ym(today(g)), c = g.books[k]?.dv ?? 0; const n = tienIchThang(g); runDays(g, 1); const d = (g.books[k]?.dv ?? 0) - c; expect(d).toBeGreaterThan(n / 32); expect(d).toBeLessThan(n / 27); expect(reconcile(g)).toEqual({ cash: 0, esc: 0 });
});
it('ván cũ: tách đồ dùng chung khỏi tiền phòng đúng một lần, tổng thu gần như cũ', () => {
  const g = newGame({ seed: 5 }); for (const c of CHAINS) for (const id of c.ids.slice(0, 2)) if (SYS.some((s) => s.id === id)) g.b.sys[id] = { d: 1 }; bust(); delete (g.flags as Record<string, number>).tienich; for (const c of g.con) c.rent = 45e5; const cu = g.con.reduce((s, c) => s + c.rent, 0), x = chuan(structuredClone(g)), moi = x.con.reduce((s, c) => s + c.rent, 0);
  expect(moi).toBeLessThan(cu); const tong = (moi + tienIchThang(x)) / cu; expect(tong).toBeGreaterThan(.85); expect(tong).toBeLessThan(1.15); expect(reconcile(x)).toEqual(reconcile(g)); const y = chuan(structuredClone(x)); expect(y.con.map((c) => c.rent)).toEqual(x.con.map((c) => c.rent));
});
it('mọi món tiện ích đều là tiền mỗi nhà nhân số nhà đang ở; thêm khách thì tăng, trống phòng thì giảm', () => {
  const g = newGame({ seed: 5 }); g.cash = 9e9; for (const id of ['router', 'bep1', 'maygiat', 'maicach', 'hang1', 'sanphoi', 'sanhdep']) { const c = CHAINS.find((q) => q.ids.includes(id))!, a = tienIchThang(g), x = sysGain(g, id); expect(x, id).toBe(tiMon(g, id) * nhaO(g)); expect(chuTi(g, id)).toContain(`×\u00a0${nhaO(g)}\u00a0nhà`); expect(buyUp(g, upOf(g, c, id)), id).toBe(true); if (g.b.sys[id]) expect(tienIchThang(g) - a, id).toBe(x); }
  const n = nhaO(g), t = tienIchThang(g); expect(t).toBe(tiNha(g) * n); g.con.find((c) => c.st === 'active')!.st = 'ended'; bust(); expect(nhaO(g)).toBe(n - 1); expect(tienIchThang(g)).toBe(tiNha(g) * (n - 1));
});
