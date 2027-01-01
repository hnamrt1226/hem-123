import { expect, it } from 'vitest';
import { newGame, tick } from '../src/core/engine';
import { ngapGio, hoiHong } from '../src/core/hong';
import { dangNgap, NGAP, ngapPc, RUT } from '../src/core/ngap';
import { rainHours, rainOn } from '../src/core/weather';
import { dvRate } from '../src/core/sanh';
import { today } from '../src/core/money';
import type { Game } from '../src/core/types';

const thu = (sys: string[]) => { let n = 0, mua = 0; for (let k = 0; k < 40; k++) { const g: Game = newGame({ seed: 900 + k }); for (const s of sys) g.b.sys[s] = { d: 0 }; const d0 = today(g); for (let d = d0 + 12; d < d0 + 380; d++) { g.tick = d * 144; if (rainOn(g, d) < 2) continue; mua++; g.flags.ngapD = -999; delete g.hong; ngapGio(g, rainHours(g, d)![0] + 1); if (dangNgap(g)) n++; } } return [(n / mua) * 100, mua]; };
it('mưa lớn ngập sảnh đúng tỉ lệ từng bậc thoát nước', () => {
  const B = [[], ['thoatnuoc'], ['thoatnuoc', 'thoat2'], ['thoatnuoc', 'thoat2', 'thoat3'], ['thoatnuoc', 'thoat2', 'thoat3', 'thoat4'], ['thoatnuoc', 'thoat2', 'thoat3', 'thoat4', 'thoat5']];
  B.forEach((s, i) => { const [p, m] = thu(s); expect(m).toBeGreaterThan(500); expect(Math.abs(p - NGAP[i])).toBeLessThan(4); });
}, 60000);
const ngap = () => { const g: Game = newGame({ seed: 5 }); g.cash = 1e9; for (let d = today(g) + 12; ; d++) { g.tick = d * 144 + 1; if (rainOn(g, d) < 2) continue; ngapGio(g, rainHours(g, d)![0] + 1); if (dangNgap(g)) return g; } };
it('đang ngập thì máy ngừng, lắp cống là hết, để mấy ngày nước tự rút', () => {
  const g = ngap(), m = g.msgs.find((q) => !q.done && q.kind === 'hong')!; expect(dvRate(g, 'dvnuoc', 1, g.tick)).toBe(0);
  const q = hoiHong(g, m)!; expect(q.ch.length).toBe(3); q.ch[1].run(); expect(dangNgap(g)).toBe(false); expect(ngapPc(g)).toBe(30);
  const b = ngap(); for (let i = 0; i < (RUT + 1) * 144; i++) tick(b); expect(dangNgap(b)).toBe(false);
});
