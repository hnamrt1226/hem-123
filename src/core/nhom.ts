/** Nhóm chat của hẻm: lâu lâu có người nhắn một câu vu vơ. Chỉ để vui, không đổi tiền hay điểm. */
import { NHOM } from '../content/nhom';
import { conH, living } from './home';
import { pick, rnd } from './rng';
import { today } from './money';
import { tiemO } from './tiem';
import { rainOn } from './weather';
import type { Game } from './types';
/** Một người lớn bất kỳ trong nhà nói câu này. Nhà trống thì thôi */
export function noiNhom(g: Game, t: string, k: string, hour = 9): boolean {
  const L = living(g), d = today(g); if (!L.length) return false; const h = pick(L, g.seed, 'nhom', k, d), M = h.mem.map((m) => g.people[m]).filter((p) => p && p.age !== 'kid'), p = M.length ? pick(M, g.seed, 'nhomai', k, d) : g.people[h.mem[0]];
  const B = L.filter((x) => x !== h), b = B.length ? pick(B, g.seed, 'nhomkia', k, d) : null; if (/\[[np]\]/.test(t) && !b) return false;
  const s = t.replace('[n]', b?.name ?? '').replace('[p]', (b && conH(g, b.id)?.u) ?? '').replace('[t]', () => { const x = pick(tiemO(g), g.seed, 'nhomt', k, d).b; return x[0] + x.slice(1).toLowerCase(); });
  g.chat.push({ d, m: hour * 60, who: p.n, look: p.look, t: s, h: h.id }); return true;
}
/** Gọi lúc 9 giờ sáng và 20 giờ tối. Câu mới nhắn gần đây thì chừa ra */
export function nhomNgay(g: Game, hour: number) {
  const d = today(g), k = `${d}-${hour}`; if (rnd(g.seed, 'nhom?', k) > .5) return; const mua = rainOn(g, d), gan = g.flags.nhomgan ?? 0, n = NHOM.length;
  for (let i = 0; i < 8; i++) { const j = Math.floor(rnd(g.seed, 'nhomcau', k, i) * n), [, the, cau] = /^(?:#(\S+) )?(.*)$/.exec(NHOM[j])!; if (j === gan || (the === 'mua' && !mua) || (the === 'nang' && (mua || hour > 12)) || (the === 'dem' && hour < 19)) continue; const s = cau.slice(0, 12); if (!cau.startsWith('[') && g.chat.slice(-25).some((c) => c.t.startsWith(s))) continue; if (noiNhom(g, cau, k, hour)) { g.flags.nhomgan = j; return; } }
}
