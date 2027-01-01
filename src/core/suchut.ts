/** Hai chỉ số của khách mua ở hàng quán: Đông khách (mỗi ngày bao nhiêu người mua) và Chịu chi (mỗi người mua bao nhiêu). 30 điểm là mức thường. */
import type { Game } from './types';
import { clamp } from './rng';
import { living, rank, residents } from './home';
import { anNinh } from './anninh';
import { bienLv } from './bien';
import { coNv, nvMo } from './nv';
/** Một nguồn điểm: x điểm đang có trên w điểm tối đa; tang là cách tăng, di là mục trong Xây dựng */
export interface Nguon { n: string; x: number; w: number; tang: string; di?: string }
const tong = (L: Nguon[]) => Math.round(clamp(L.reduce((s, q) => s + q.x, 0), 0, 100));
const N = (n: string, k: number, w: number, tang: string, di?: string): Nguon => ({ n, x: clamp(k, 0, 1) * w, w, tang, di });
export const nguonDong = (g: Game): Nguon[] => [
  N('Uy tín', g.rep / 100, 30, 'giữ người đang ở hài lòng'),
  N('Người ở', residents(g) / 40, 25, 'xây thêm tầng', 'tang'),
  N('Biển hiệu', bienLv(g) / 5, 20, 'nâng biển trước nhà', 'cho'),
  N('Hàng quán', g.stalls.filter((s) => s.st === 'active').length / 3, 15, 'mở thêm hàng quán'),
  N('Hẻm vui', (g.foot + 30) / 90, 10, 'chọn chuyện làm hẻm vui hơn'),
];
export const nguonChi = (g: Game): Nguon[] => { const L = living(g), s = L.reduce((a, h) => a + h.sat, 0) / Math.max(1, L.length); return [
  N('Sảnh đẹp', rank(g, ['sanhdep', 'sanhdep2', 'sanhdep3']) / 3, 30, 'trang trí sảnh', 'sanh'),
  N('Hài lòng', L.length ? (s - 30) / 50 : 0, 25, 'nâng món trong phòng mà khách đang chê'),
  N('Sân trước', rank(g, ['sanrong', 'sanrong2', 'sanrong3']) / 3, 20, 'mở rộng sân trước', 'cho'),
  N('An ninh', anNinh(g) / 5, 15, 'nâng an ninh', 'cho'),
  N('Sạch sẽ', coNv(g, 'don') ? 1 : 0, 10, nvMo(g) ? 'thuê người lau dọn' : '', 'nv'),
]; };
export const doDong = (g: Game) => tong(nguonDong(g)), doChi = (g: Game) => tong(nguonChi(g));
/** Số khách mua nhân với số này */
export const heDong = (g: Game) => .85 + doDong(g) / 200;
/** Tiền mỗi khách mua nhân với số này */
export const heChi = (g: Game) => .9 + doChi(g) / 300;
/** Nguồn còn thiếu nhiều điểm nhất mà làm được ngay */
export const nenTang = (L: Nguon[]) => L.filter((q) => q.tang && q.w - q.x > 1).sort((a, b) => b.w - b.x - (a.w - a.x))[0];
