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
/** Phần thưởng mỗi chương. Truyện không khoá việc xây, chỉ giúp xây rẻ hơn, thêm đội thợ hoặc kéo khách tới. */
export const GIFT: Record<string, { n: string; xay?: number; tho?: number; mk?: Partial<Game['mk']>; foot?: number }> = {
  homay: { n: 'Dì May giới thiệu thợ quen: tầng kế tiếp rẻ hơn 12%', xay: 12 }, sotdat: { n: 'Dân tìm chỗ ở kéo về hẻm: phòng bình dân dễ cho thuê hơn', mk: { dan: 6 } },
  trieucuong: { n: 'Quen được đội chống thấm: từ nay làm thêm được một việc cùng lúc', tho: 1 }, daihoc: { n: 'Sinh viên biết tới nhà mình: khách ở ghép đông hơn', mk: { ghep: 8 } },
  moduong: { n: 'Đường rộng hơn: hàng quán và biển được trả giá cao hơn', mk: { mb: 6 }, foot: 6 }, catviec: { n: 'Thợ trong xóm nhận làm giá mềm: tầng kế tiếp rẻ hơn 12%', xay: 12 },
  doithu: { n: 'Lá Mạ bớt giành khách với nhà mình', mk: { riv: -10 } }, antoan: { n: 'Nhà có giấy an toàn, thầu bớt giá: tầng kế tiếp rẻ hơn 15%', xay: 15 },
  metro: { n: 'Có ga gần nhà: khách khá giả hỏi nhiều hơn', mk: { cap: 8 }, foot: 6 }, daiket: { n: 'Hẻm 123 có tên trong bản đồ thành phố: khách nào cũng muốn tới', mk: { dan: 5, cap: 6, ghep: 5 } },
};
export function gift(g: Game, id: string): string { const x = GIFT[id]; if (!x) return ''; if (x.xay) g.flags.giamxay = Math.min(25, (g.flags.giamxay ?? 0) + x.xay); if (x.tho) g.flags.doitho = (g.flags.doitho ?? 0) + x.tho; for (const k in x.mk) { const q = k as keyof Game['mk']; g.mk0[q] += x.mk[q]!; g.mk[q] += x.mk[q]!; } g.foot += x.foot ?? 0; return x.n; }
