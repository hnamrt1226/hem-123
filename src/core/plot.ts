import PLOT from '../content/plot.txt?raw';
import type { Game } from './types';
/** Mạch truyện: mỗi tuyến có bối cảnh và việc cần làm, mỗi hồi có tên, tình huống và kết quả của từng lựa chọn. */
export interface Beat { n: string; sit: string; res: string[] }
export interface Plot { id: string; intro: string; goal: string; lock: string; s: Record<string, Beat> }
export const PLOTS: Plot[] = (() => { const o: Plot[] = []; let b: Beat | null = null; for (const l of PLOT.replace(/\r/g, '').split('\n')) { if (!l.trim()) continue; if (l[0] === '#') { const [id, intro, goal, lock = ''] = l.slice(2).split('|'); o.push({ id, intro, goal, lock, s: {} }); } else if (l[0] === '@') { const [id, n, sit] = l.slice(1).split('|'); o[o.length - 1].s[id] = b = { n, sit, res: [] }; } else b!.res.push(l.slice(1)); } return o; })();
export const PLOTM: Record<string, Plot> = Object.fromEntries(PLOTS.map((p) => [p.id, p]));
/** Thứ tự ưu tiên của 10 chương chính; ba tuyến cuối tệp là truyện của ba nhà thuê đầu tiên */
export const CHAP = PLOTS.filter((p) => p.lock).map((p) => p.id), FIRST = PLOTS.filter((p) => !p.lock).map((p) => p.id);
export const chapDone = (g: Game) => CHAP.filter((id) => g.done[id]).length;
/** Xong n chương thì được xây tới tầng n + 1 */
export const floorCap = (g: Game) => 1 + chapDone(g);
