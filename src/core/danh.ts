import type { Game } from './types';
import { living } from './home';
import { MAXH } from './me';
/** Danh hiệu theo tiến độ. Chỉ lên, không tụt: có khách dọn đi thì vẫn giữ. ten là cách gọi trên bảng hiệu. */
export interface Danh { n: string; ten: string; tang: number; ho: number; vui: number; loi: string }
export const DANH: Danh[] = [
  { n: 'Dãy trọ nhỏ', ten: 'Trọ', tang: 1, ho: 0, vui: 0, loi: 'Bốn phòng, một cái cổng. Bắt đầu từ đây.' },
  { n: 'Nhà trọ', ten: 'Nhà trọ', tang: 2, ho: 4, vui: 0, loi: 'Có tầng lầu rồi. Người ta hết gọi là dãy trọ, giờ kêu là nhà trọ đàng hoàng.' },
  { n: 'Nhà trọ khang trang', ten: 'Nhà trọ', tang: 3, ho: 7, vui: 55, loi: 'Khách giới thiệu khách. Đi ngang ai cũng ngó vô một cái.' },
  { n: 'Toà nhà cho thuê', ten: 'Toà nhà', tang: 4, ho: 11, vui: 58, loi: 'Bốn tầng sáng đèn. Shipper khỏi hỏi đường, cứ nói toà nhà đó là biết.' },
  { n: 'Chung cư mini', ten: 'Chung cư mini', tang: 6, ho: 16, vui: 60, loi: 'Hồi má con thuê phòng 104, đâu ai dám nghĩ chỗ này thành chung cư.' },
  { n: 'Chung cư mini cao cấp', ten: 'Chung cư mini', tang: 9, ho: 25, vui: 65, loi: 'Cả quận biết tiếng. Dì May đứng dưới đường ngước lên, không nói gì, chỉ cười.' },
];
export const LEN = 3; // tiếng lành cộng mỗi bậc
export const danhNow = (g: Game) => DANH[g.flags.danh ?? 0];
const vui = (g: Game) => { const L = living(g); return L.length ? Math.round(L.reduce((s, h) => s + h.sat, 0) / L.length) : 0; };
/** Còn thiếu gì để lên bậc i */
export const canGi = (g: Game, i: number): { t: string; ok: boolean; co: string }[] => { const D = DANH[i], n = living(g).length, v = vui(g); return [
  { t: `Xây tới ${D.tang} tầng`, ok: g.b.floors >= D.tang, co: `${g.b.floors}/${D.tang}` },
  { t: `${D.ho} hộ đang ở`, ok: n >= D.ho, co: `${n}/${D.ho}` },
  ...(D.vui ? [{ t: `Hài lòng chung từ ${D.vui}`, ok: v >= D.vui, co: `${v}/${D.vui}` }] : [])]; };
/** Xét mỗi tối. Đạt nhiều bậc một lúc thì lên thẳng bậc cao nhất, popup một lần. */
export function xetDanh(g: Game): boolean { const cu = g.flags.danh ?? 0; let i = cu; while (i + 1 < DANH.length && canGi(g, i + 1).every((x) => x.ok)) i++; if (i === cu) return false; g.flags.danh = i; g.flags.danhmoi = 1; g.rep = Math.min(100, g.rep + LEN * (i - cu)); g.news.push({ d: Math.floor(g.tick / 144), t: `${g.name} lên danh hiệu ${DANH[i].n}`, sure: true }); return true; }
/** Tên bảng hiệu theo danh hiệu mới, giữ phần tên riêng. Rỗng nếu không cần đổi. */
export function tenMoi(g: Game): string { const goc = g.name.replace(/^(nhà trọ|dãy trọ|khu trọ|phòng trọ|xóm trọ|trọ|toà nhà|tòa nhà|chung cư mini|chung cư)\s+/i, '').trim(), t = `${danhNow(g).ten} ${goc}`; return goc && t !== g.name && t.length <= MAXH ? t : ''; }
