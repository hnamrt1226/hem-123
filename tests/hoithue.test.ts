import { buocO, buySlot, buyUp, slotBlock, upOf } from '../src/core/estate';
import { CHAINS, mucCua } from '../src/content/house';
import { expect, it } from 'vitest';
import { newGame, runDays } from '../src/core/engine';
import { dangQc, doanHoi, giaQc, soHoi, vuongQc } from '../src/core/hoithue';
import { bust, conH, HANGSAT, living, mood, vacant } from '../src/core/home';
import { hanKhach } from '../src/core/guest';
import { ymd } from '../src/core/cal';
import { reconcile, today } from '../src/core/money';
import { soHang } from '../src/render/nangcap';
import { NHOM } from '../src/content/nhom';
it('đăng quảng cáo trả đúng tiền, có thêm 1 tới 2 khách trong vài ngày', () => {
  let tong = 0; for (let s = 1; s <= 12; s++) {
    const g = newGame({ seed: s }); g.cash += 5e6; g.cash0 += 5e6; g.guests = []; const p = giaQc(g), c = g.cash, v = vacant(g)[0]; v.next = today(g) + 60;
    expect(vuongQc(g)).toBe(''); expect(dangQc(g)).toBe(true); expect(c - g.cash).toBe(p); expect(dangQc(g)).toBe(false); const n = g.flags.qcN, h0 = soHoi(g)[0]; expect([1, 2]).toContain(n);
    runDays(g, 5); expect(g.flags.qcN).toBe(0); expect(soHoi(g)[0] - h0).toBeGreaterThanOrEqual(n); tong += n; expect(reconcile(g)).toEqual({ cash: 0, esc: 0 });
  } expect(tong).toBeGreaterThan(12); expect(tong).toBeLessThan(24);
});
it('số ước chừng gần với số khách tới thật', () => {
  let doan = 0, that = 0; for (let s = 1; s <= 20; s++) { const g = newGame({ seed: s }); g.guests = []; g.flags = { ...g.flags }; const k = Object.keys(g.flags).filter((x) => /^hoi\d/.test(x)); for (const x of k) g.flags[x] = 0; doan += doanHoi(g); for (let i = 0; i < 30; i++) { runDays(g, 1); g.guests = g.guests.filter(() => false); } that += Object.keys(g.flags).filter((x) => /^hoi\d/.test(x)).reduce((q, x) => q + g.flags[x], 0); }
  expect(doan / that).toBeGreaterThan(.6); expect(doan / that).toBeLessThan(1.6);
});
it('nhóm hẻm lâu lâu có câu vu vơ, không còn dấu ngoặc mẫu', () => {
  expect(new Set(NHOM).size).toBe(NHOM.length); const g = newGame({ seed: 4 }), a = g.chat.length; runDays(g, 40); const L = g.chat.slice(a); expect(living(g).length).toBeGreaterThan(0); expect(L.length).toBeGreaterThan(15); for (const c of L) expect(c.t).not.toMatch(/\[|#|undefined/); expect(new Set(L.map((c) => c.t)).size).toBeGreaterThan(L.length * .7); expect('news' in g).toBe(false);
});
it('hàng chờ lấy: chiều nhiều hơn sáng, mỗi ngày mỗi khác, không tràn khu', () => {
  const ngay = new Set<number>(); for (let d = 0; d < 30; d++) { const c = soHang(10, 1, d, 16, 4, false); ngay.add(c); expect(c).toBeGreaterThanOrEqual(soHang(10, 1, d, 6, 4, false)); expect(soHang(200, 1, d, 16, 0, true)).toBeLessThanOrEqual(6); expect(soHang(200, 1, d, 16, 4, true)).toBeLessThanOrEqual(36); for (let b = 1; b < 5; b++) expect(soHang(12, 1, d, 16, b, false)).toBeGreaterThan(soHang(12, 1, d, 16, b - 1, false)); } expect(ngay.size).toBeGreaterThan(3);
});
it('khách đợi tới hết tháng, qua tháng mới hoặc hết phòng trống thì đi', () => {
  const g = newGame({ seed: 6 }), d = today(g); for (const x of g.guests) expect(x.until).toBe(hanKhach(d)); for (let i = 0; i < 60; i++) { const h = hanKhach(d + i); expect(ymd(h + 1).d).toBe(1); expect(h - d - i).toBeGreaterThan(2); expect(h - d - i).toBeLessThan(35); }
  const cu = g.guests.map((x) => x.h); expect(cu.length).toBe(3); runDays(g, hanKhach(d) - d); expect(cu.every((h) => g.guests.some((x) => x.h === h))).toBe(true); runDays(g, 2); expect(cu.some((h) => g.guests.some((x) => x.h === h))).toBe(false);
  const q = newGame({ seed: 7 }); expect(q.guests.length).toBeGreaterThan(0); for (const u of vacant(q)) q.con.push({ ...q.con[0], id: 'thu' + u.id, u: u.id }); bust(); runDays(q, 1); expect(q.guests.length).toBe(0);
});
it('khu nhận hàng bậc càng cao cả nhà càng hài lòng; khen chê cân nhau', () => {
  const g = newGame({ seed: 5 }), h = living(g)[0], c = conH(g, h.id)!, d = today(g), o = [mood(g, h, c).s]; for (let i = 1; i < 5; i++) { g.b.sys['hang' + i] = { d }; bust(); o.push(mood(g, h, c).s); } for (let i = 1; i < 5; i++) expect(o[i]).toBeGreaterThan(o[i - 1]); expect(HANGSAT.length).toBe(5);
  const diem = (a: number) => { h.mods = ['a', 'b', 'c', 'd', 'e'].map((why) => ({ why, a, until: d + 9 })); const M = mood(g, h, c); expect(M.s).toBeCloseTo(60 + M.parts.reduce((q, x) => q + x[1], 0), 5); return M.s; }, giua = diem(0), khen = diem(20) - giua, che = giua - diem(-20); expect(khen).toBeGreaterThan(4); expect(che).toBeGreaterThan(4); expect(khen).toBeLessThan(15); expect(che).toBeLessThan(15);
});
it('nâng món trong phòng phải lần lượt từng bậc; bếp chung năm bậc ở sảnh làm khách vui và phòng được giá', () => {
  const g = newGame({ seed: 5 }), h = living(g)[0], c = conH(g, h.id)!, u = g.b.units.find((x) => x.id === c.u)!, t = u.fin.desk?.t ?? 0; g.cash += 5e8; g.cash0 += 5e8;
  expect(buySlot(g, u, 'desk', t + 2)).toBe(false); expect(slotBlock(g, u, 'desk', t + 2)).toContain('trước'); const b = buocO(g, u, 'desk', t + 1), b2 = buocO(g, u, 'desk', t + 2), tien = g.cash; expect(buySlot(g, u, 'desk', t + 1)).toBe(true); expect(tien - g.cash).toBe(b.gia); expect(b.loi).toBeGreaterThan(0); expect(buocO(g, u, 'desk', t + 2)).toEqual(b2);
  const C = CHAINS.find((x) => x.ids[0] === 'bep1')!; expect(C.ids.length).toBe(5); expect(mucCua('bep3')).toBe('sanh'); expect(mucCua('maygiat2')).toBe('sanh'); expect(buyUp(g, upOf(g, C, 'bep2'))).toBe(false);
  for (const id of C.ids) { const x = upOf(g, C, id), vui = mood(g, h, c).s; expect(x.month, id).toBeGreaterThan(0); expect(x.gain).toContain('hài lòng'); expect(buyUp(g, x)).toBe(true); expect(mood(g, h, c).s, id).toBeGreaterThan(vui); }
  expect(reconcile(g)).toEqual({ cash: 0, esc: 0 });
});
