import { expect, it } from 'vitest';
import { newGame, runDays } from '../src/core/engine';
import { conH, living } from '../src/core/home';
import { dangChuyen, moiCuoiThang, moiDen, tinhMoi } from '../src/core/hopdong';
import { reconcile } from '../src/core/money';
import { chuan } from '../src/core/save';
import { coCoc } from './coc';
it('người ở sẵn: không cọc, không hợp đồng; đang có chuyện riêng thì chưa mời đi, xong là mời được mà không đền', () => {
  const g = newGame({ seed: 3 }), h = living(g)[0], c = conH(g, h.id)!; expect(g.esc).toBe(0); expect([c.dep, c.term, c.end]).toEqual([0, 0, null]);
  expect(dangChuyen(g, h)).toBe(true); expect(moiDen(g, h)).toBe(''); expect(moiCuoiThang(g, h).ok).toBe(false); expect(c.leave).toBeNull();
  g.arcs = g.arcs.filter((a) => a.id !== h.cast); expect(dangChuyen(g, h)).toBe(false); const T = tinhMoi(g, h); expect([T.coc, T.boi, T.hd]).toEqual([0, 0, false]); expect(moiDen(g, h)).toBe(''); const k = g.led.length; expect(moiCuoiThang(g, h).ok).toBe(true); expect(g.led.length).toBe(k); runDays(g, 30); expect(conH(g, h.id)).toBeDefined(); runDays(g, 1); expect(conH(g, h.id)).toBeUndefined(); expect(reconcile(g)).toEqual({ cash: 0, esc: 0 });
});
it('ván cũ: bỏ cọc và hợp đồng của người ở sẵn đúng một lần, tiền trong quỹ giữ nguyên, người đã gia hạn thì giữ hợp đồng', () => {
  const g = coCoc(newGame({ seed: 3 })); delete (g.flags as Record<string, number>).nguoicu; g.con[1].end! += 180; const het = g.con[1].end, tien = g.cash, x = chuan(g); expect(x.cash).toBe(tien); expect(x.esc).toBe(0); expect(x.con.map((c) => c.dep)).toEqual([0, 0]); expect([x.con[0].term, x.con[0].end]).toEqual([0, null]); expect(x.con[1].end).toBe(het); expect(reconcile(x)).toEqual({ cash: 0, esc: 0 });
});
