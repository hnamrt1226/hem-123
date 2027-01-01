/** Tua nhanh tới 7 giờ sáng mùng 1 kế tiếp. Chạy đủ từng nhịp như thường. Chuyện chưa trả lời thì chờ lại tới lúc tua xong; có việc gấp mới thì dừng. */
import type { Game } from './types';
import { tickDay, tickMin, ymd } from './cal';
import { tick } from './engine';
import { BAY } from './sanh';
const CHO = ['arc', 'event', 'gen', 'chung', 'ghep', 'tach'];
export function tuaThang(g: Game): { ngay: number; vi: string } {
  const a = g.tick, cu = new Set(g.msgs.map((m) => m.id)); let vi = '';
  for (let i = 0; i < 144 * 32 && !vi; i++) {
    { const d = tickDay(g.tick); for (const m of g.msgs) if (!m.done && CHO.includes(m.kind) && m.until < d + 3) m.until = d + 3; }
    tick(g); if (g.flags.hetvan) break; if (ymd(tickDay(g.tick)).d === 1 && tickMin(g.tick) === 420) break;
    if (g.tick % 6 === 0) { const m = g.msgs.find((q) => !q.done && !cu.has(q.id) && q.urgent); if (m) vi = m.title; }
  }
  BAY.length = 0; return { ngay: Math.round((g.tick - a) / 144), vi };
}
