import { expect, it } from 'vitest';
import { CHAINS, SYS } from '../src/content/house';
import { newGame, runDays } from '../src/core/engine';
import { bust, conOf, homes, market, tienIchPhong, tienIchThang } from '../src/core/home';
import { chuan } from '../src/core/save';
import { reconcile, today } from '../src/core/money';
import { ym } from '../src/core/cal';
it('giá hợp lý chỉ theo món trong phòng, đồ dùng chung không đổi giá phòng', () => {
  const g = newGame({ seed: 5 }), a = homes(g).map((u) => market(g, u)); expect(tienIchPhong(g)).toBe(0);
  for (const s of SYS) g.b.sys[s.id] = { d: 1 }; g.b.dec.push(...CHAINS.flatMap((c) => c.ids).filter((x) => x === 'maihien')); bust(); expect(homes(g).map((u) => market(g, u))).toEqual(a); expect(tienIchPhong(g)).toBeGreaterThan(1e6);
  const u = homes(g)[0], m = market(g, u); u.fin.bed = { ...u.fin.bed, t: 4 }; bust(); expect(market(g, u)).toBeGreaterThan(m);
});
it('tiện ích tự vào quỹ mỗi tối, đủ một tháng đúng bằng số ghi trên bảng; phòng trống không tính', () => {
  const g = newGame({ seed: 5 }); g.b.sys.router = { d: 1 }; g.b.sys.bep1 = { d: 1 }; bust(); const co = homes(g).filter((u) => conOf(g, u.id)).length; expect(co).toBeGreaterThan(0); const t = tienIchPhong(g); expect(t / co).toBeGreaterThan(5e4);
  const k = ym(today(g)), c = g.books[k]?.dv ?? 0; const n = tienIchThang(g); runDays(g, 1); const d = (g.books[k]?.dv ?? 0) - c; expect(d).toBeGreaterThan(n / 32); expect(d).toBeLessThan(n / 27); expect(reconcile(g)).toEqual({ cash: 0, esc: 0 });
});
it('ván cũ: tách đồ dùng chung khỏi tiền phòng đúng một lần, tổng thu gần như cũ', () => {
  const g = newGame({ seed: 5 }); for (const c of CHAINS) for (const id of c.ids.slice(0, 2)) if (SYS.some((s) => s.id === id)) g.b.sys[id] = { d: 1 }; bust(); delete (g.flags as Record<string, number>).tienich; for (const c of g.con) c.rent = 45e5; const cu = g.con.reduce((s, c) => s + c.rent, 0), x = chuan(structuredClone(g)), moi = x.con.reduce((s, c) => s + c.rent, 0);
  expect(moi).toBeLessThan(cu); const tong = (moi + tienIchPhong(x)) / cu; expect(tong).toBeGreaterThan(.85); expect(tong).toBeLessThan(1.15); expect(reconcile(x)).toEqual(reconcile(g)); const y = chuan(structuredClone(x)); expect(y.con.map((c) => c.rent)).toEqual(x.con.map((c) => c.rent));
});
