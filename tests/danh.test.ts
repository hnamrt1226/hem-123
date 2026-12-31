import { expect, it } from 'vitest';
import { DANH, tenMoi, xetDanh } from '../src/core/danh';
import { newGame } from '../src/core/engine';
import { play } from './bot';
it('ván mới là dãy trọ nhỏ, chưa đủ thì không lên bậc', () => { const g = newGame({ seed: 1 }); expect(xetDanh(g)).toBe(false); g.b.floors = 6; expect(xetDanh(g)).toBe(false); expect(g.flags.danh ?? 0).toBe(0); });
it('đủ điều kiện thì lên một lần, không tụt, tên bảng hiệu giữ phần riêng', () => { const g = newGame({ seed: 1, name: 'Trọ Hoa Giấy' }), c = g.con[0]; while (g.con.length < 16) g.con.push({ ...c, id: 'x' + g.con.length }); g.b.floors = 6; g.hhs[c.h].sat = 90; const r = g.rep; expect(xetDanh(g)).toBe(true); expect(DANH[g.flags.danh].n).toBe('Chung cư mini'); expect(g.rep).toBe(Math.min(100, r + 12)); expect(g.flags.danhmoi).toBe(1); expect(tenMoi(g)).toBe('Chung cư mini Hoa Giấy'); g.name = tenMoi(g); expect(tenMoi(g)).toBe(''); g.con.length = 1; g.b.floors = 1; expect(xetDanh(g)).toBe(false); expect(g.flags.danh).toBe(4); });
it('chơi thật thì lên được bậc', () => { const r = play(11, 'xay', 6); expect(r.g.flags.danh ?? 0).toBeGreaterThanOrEqual(2); }, 100_000);
