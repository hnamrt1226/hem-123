/** Album kỷ niệm: lấy từ những cột mốc đã có ngày thật trong ván, nên bản lưu cũ cũng có album. Người trong ảnh được ghi lại đúng ngày xảy ra. */
import { namThu } from './cal';
import type { Game } from './types';
import { GOALSET } from './goals';
import { KHUM, goc, moiKhu, tenKhu } from './khu';
import { living } from './home';
import { today } from './money';
import { ARC } from './story';
export interface Nguoi { id: string; n: string; look: number; job: string; age: string }
export interface Anh { key: string; d: number; t: string; s: string; khu: string; tang: number; who: Nguoi[]; k: 'moc' | 'cuoi' | 'chuyen' | 'khu' | 'nam' }
type Tho = Omit<Anh, 'khu' | 'tang' | 'who'> & { ai?: string[] };
function tho(g: Game): Tho[] {
  const o: Tho[] = []; if (!g.khu) for (const q of GOALSET) if (g.goals[q.id]) o.push({ key: 'g' + q.id, d: g.goals[q.id], t: q.n, s: q.d, k: 'moc' });
  for (const [id, x] of Object.entries(g.done)) if (x.end !== 'gone' && ARC[id] && ['dai', 'rieng', 'lon'].includes(ARC[id].kind)) o.push({ key: 'c' + id, d: x.d, t: x.name, s: ARC[id].n, k: 'chuyen' });
  for (const [id, p] of Object.entries(g.soc?.p ?? {})) if (p.cuoi) { const A = g.people[p.a], B = g.people[p.b]; if (A && B) o.push({ key: 'l' + id, d: p.cuoi, t: `Đám cưới ${A.n} và ${B.n}`, s: 'Cưới ngay tại nhà trọ, cả xóm đi dự.', k: 'cuoi', ai: [p.a, p.b] }); }
  for (const [id, d] of Object.entries(g.muaNgay ?? {})) o.push({ key: 'k' + id, d, t: `Mua ${KHUM[id].n.toLowerCase()}`, s: KHUM[id].co + '.', k: 'khu' });
  for (const y of g.yearly) o.push({ key: 'n' + y.y, d: g.anh?.['n' + y.y]?.d ?? Math.round(Date.UTC(y.y + 1, 0, 1) / 864e5), t: `Hết năm ${namThu(y.y)}`, s: `${y.units} phòng, ${y.come} hộ tới, ${y.go} hộ đi.`, k: 'nam' }); return o;
}
const chan = (g: Game, id: string): Nguoi | null => { const p = g.people[id]; return p ? { id, n: p.n, look: p.look, job: p.job, age: p.age } : null; };
/** Mỗi tối ghi lại ai đang có mặt cho các cột mốc vừa xảy ra trong ngày */
export function chup(g: Game) {
  const d = today(g); for (const x of tho(g)) { if (g.anh?.[x.key] || d - x.d > 1) continue; const ai = (x.ai ?? living(g).slice().sort((a, b) => a.since - b.since).slice(0, 4).map((h) => h.mem[0])).map((i) => chan(g, i)).filter((q): q is Nguoi => !!q); (g.anh ??= {})[x.key] = { d: x.d, tang: g.b.floors, who: ai }; }
}
/** Cả album của mọi khu, mới nhất trước */
export const album = (g: Game): Anh[] => moiKhu(g).flatMap((x) => tho(x).map(({ ai, ...a }) => { const p = x.anh?.[a.key]; return { ...a, khu: a.k === 'khu' ? a.key.slice(1) : x.khu ?? 'hem', tang: a.k === 'khu' ? 1 : p?.tang ?? Math.min(x.b.floors, 3), who: p?.who ?? (ai ?? []).map((i) => chan(x, i)).filter((q): q is Nguoi => !!q) }; })).sort((a, b) => b.d - a.d);
export const datDuoc = (g: Game) => GOALSET.filter((q) => goc(g).goals[q.id]).length;
export { tenKhu };
