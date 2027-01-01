/** Hai chỉ số của người đi tìm phòng: Độ đông khách (bao nhiêu người tới hỏi) và Độ chịu chi (ngân sách họ mang theo). 30 điểm là mức thường. */
import type { Game } from './types';
import { clamp } from './rng';
import { hasSys, living, rank } from './home';
import { DV, dvLv } from './sanh';
import { anNinh } from './anninh';
import { bienLv, bienNow } from './bien';
import { coNv, nvMo } from './nv';
/** Một nguồn điểm: x điểm đang có trên w điểm tối đa; tang là cách tăng, di là mục trong Xây dựng */
export interface Nguon { n: string; x: number; w: number; tang: string; di?: string }
const tong = (L: Nguon[]) => Math.round(clamp(L.reduce((s, q) => s + q.x, 0), 0, 100));
const N = (n: string, k: number, w: number, tang: string, di?: string): Nguon => ({ n, x: clamp(k, 0, 1) * w, w, tang, di });
export const nguonDong = (g: Game): Nguon[] => [
  N('Uy tín', g.rep / 100, 45, 'giữ người đang ở hài lòng'),
  N('Hàng quán', g.stalls.filter((s) => s.st === 'active').length / 3, 20, 'cho thuê thêm chỗ bán hàng'),
  N('Biển hiệu', bienNow(g) ? bienLv(g) / 5 : 0, 20, bienNow(g) ? 'nâng biển trước nhà' : 'nhận treo biển quảng cáo', bienNow(g) ? 'cho' : undefined),
  N('Hẻm vui', (g.foot + 30) / 90, 15, 'chọn chuyện làm hẻm vui hơn'),
];
export const nguonChi = (g: Game): Nguon[] => { const L = living(g), s = L.reduce((a, h) => a + h.sat, 0) / Math.max(1, L.length); return [
  N('Đồ ở sảnh', DV.reduce((a, d) => a + dvLv(g, d.id), 0) / (DV.length * 2), 25, 'lắp thêm máy ở sảnh', 'sanh'),
  N('Sảnh đẹp', rank(g, ['sanhdep', 'sanhdep2', 'sanhdep3']) / 3, 20, 'trang trí sảnh', 'sanh'),
  N('An ninh', anNinh(g) / 5, 15, 'nâng an ninh', 'cho'),
  N('Hài lòng', L.length ? (s - 30) / 50 : 0, 20, 'nâng món trong phòng mà khách đang chê'),
  N('Sạch sẽ', coNv(g, 'don') ? 1 : 0, 10, nvMo(g) ? 'thuê người lau dọn' : '', 'nv'),
  N('Thang máy', hasSys(g, 'thangmay2') ? 1 : hasSys(g, 'thangmay1') ? .6 : 0, 10, 'lắp thang máy', 'cho'),
]; };
export const doDong = (g: Game) => tong(nguonDong(g)), doChi = (g: Game) => tong(nguonChi(g));
/** Số khách tới hỏi nhân với số này */
export const heDong = (g: Game) => .85 + doDong(g) / 200;
/** Ngân sách của khách mới nhân với số này */
export const heChi = (g: Game) => .955 + doChi(g) * .0015;
/** Nguồn còn thiếu nhiều điểm nhất mà làm được ngay */
export const nenTang = (L: Nguon[]) => L.filter((q) => q.tang && q.w - q.x > 1).sort((a, b) => b.w - b.x - (a.w - a.x))[0];
