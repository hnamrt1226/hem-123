import { expect, it } from 'vitest';
import { addMonths, dim, firstOf, ym, ymd } from '../src/core/cal';
import { treo, endSign } from '../src/core/bien';
import { newGame, runDays } from '../src/core/engine';
import { endStall, mkVendor } from '../src/core/estate';
import { moiCuoiThang } from '../src/core/hopdong';
import { reconcile, today } from '../src/core/money';
import { monthSum } from '../src/core/rentday';
import type { Game, StallCon } from '../src/core/types';
const Z = { cash: 0, esc: 0 }, thu = (g: Game, k: string, m: string) => g.books[m]?.[k] ?? 0;
const quay = (g: Game, mode: 'fix' | 'pct'): StallCon => { const d = today(g), s: StallCon = { id: 'q' + mode, spot: mode === 'fix' ? 'san1' : 'san2', model: 'banhmi', v: mkVendor(g, 'x' + mode), from: 5, to: 10, days: 127, small: false, mode, fee: 1_500_000, pct: 10, start: d, end: addMonths(d, 12), st: 'active', ng: d, rev: 0, profit: 0, lossM: 0, blocked: 0, boom: [], hist: [] }; g.stalls.push(s); return s; };
it('tiền biển, tiền chỗ bán: trong tháng chưa vào, tối cuối tháng vào một lần đúng giá tháng, sổ khớp', () => {
  const g = newGame({ seed: 3 }), m = ym(today(g)), n = dim(ymd(today(g)).y, ymd(today(g)).m); g.signs = []; const b = treo(g, 'giat', 900_000, 12), f = quay(g, 'fix'), p = quay(g, 'pct');
  runDays(g, n - 2); expect([thu(g, 'san', m), thu(g, 'bien', m)]).toEqual([0, 0]); expect(b.cho).toBeGreaterThan(7e5); expect(f.cho).toBeGreaterThan(12e5); expect(p.cho).toBeGreaterThan(0);
  const r0 = p.cho!; runDays(g, 2); expect(ym(today(g))).not.toBe(m); expect(thu(g, 'bien', m)).toBe(900_000); expect(thu(g, 'san', m)).toBeGreaterThanOrEqual(1_500_000 + r0); expect(monthSum(g, m).rows.find((x) => x[0].startsWith('Hàng quán'))![1]).toBe(thu(g, 'san', m) + 900_000); expect(reconcile(g)).toEqual(Z);
});
it('dừng giữa tháng: nhận đủ tới hôm đó, không nhận thêm; ván cũ đã nhận một phần hôm nay thì không tính lại phần đó', () => {
  const g = newGame({ seed: 3 }), d = today(g), m = ym(d); g.signs = []; const b = treo(g, 'giat', 900_000, 12), f = quay(g, 'fix'), c = quay(g, 'pct'); c.mode = 'fix'; c.pd = d; c.pa = 40_000; runDays(g, 10); expect(f.cho! - c.cho!).toBe(40_000); const x = b.cho!, y = f.cho!; c.cho = 0; const t = g.cash; endSign(g, b, 'x'); endStall(g, f, 'x'); endStall(g, c, 'x'); endStall(g, f, 'x'); expect(g.cash - t).toBe(x + y); expect(thu(g, 'bien', m)).toBe(x); expect(today(g)).toBeLessThan(addMonths(firstOf(d), 1)); expect(reconcile(g)).toEqual(Z);
});
it('tổng kết: tiền gửi xe đứng dòng riêng, không lẫn với sảnh', () => { const g = newGame({ seed: 3 }), k = ym(today(g)); g.books[k] = { xe: 500_000, sanh: 200_000 }; expect(monthSum(g, k).rows).toEqual([['Gửi xe, sạc xe', 500_000], ['Sảnh dịch vụ', 200_000]]); });
it('mời dọn sát ngày, kể cả ngày cuối tháng: vẫn dọn cuối chính tháng này, tiền khớp', () => {
  for (const con of [5, 1]) { const g = newGame({ seed: 3 }), n = addMonths(firstOf(today(g)), 1); runDays(g, n - con - today(g)); expect(n - today(g)).toBe(con); const c = g.con.find((x) => x.st === 'active')!, h = g.hhs[c.h]; g.arcs = []; c.leave = null; expect(moiCuoiThang(g, h).ok).toBe(true); expect(c.leave!.day).toBe(n); runDays(g, con); expect(c.st).not.toBe('active'); expect(reconcile(g)).toEqual(Z); }
});
