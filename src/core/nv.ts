/** Người làm thuê trả lương tháng. Tệp này chỉ có số liệu, việc hằng ngày ở nhanvien.ts */
import type { Game } from './types';
export type NvId = 'quanly' | 'tho' | 'don';
export interface NV { id: NvId; n: string; ten: string; look: number; job: string; goc: number; phong: number; viec: string[] }
export const NVS: NV[] = [
  { id: 'quanly', n: 'Quản lý', ten: 'Chị Thảo', look: 33, job: 'nhân viên văn phòng', goc: 2.5e6, phong: 120e3, viec: ['Tự cho thuê phòng trống đúng giá hợp lý', 'Tự thu tiền mùng 1, tiền khách hẹn tới là vào sổ'] },
  { id: 'tho', n: 'Thợ sửa', ten: 'Anh Lực', look: 45, job: 'thợ điện', goc: 1e6, phong: 60e3, viec: ['Đồ hỏng sửa trong ngày, khỏi trả tiền thợ', 'Đồ ít hỏng hơn 50%, cũ chậm hơn một nửa'] },
  { id: 'don', n: 'Người lau dọn', ten: 'Cô Mận', look: 86, job: 'lao công', goc: 1.2e6, phong: 60e3, viec: ['Nhà nào cũng hài lòng hơn'] },
];
export const NVM = Object.fromEntries(NVS.map((x) => [x.id, x])) as Record<NvId, NV>;
/** Mở ở danh hiệu thứ ba, Nhà trọ khang trang */
export const NVDANH = 2;
export const nvMo = (g: Game) => (g.flags.danh ?? 0) >= NVDANH;
export const coNv = (g: Game, id: NvId) => !!g.nv?.[id];
/** Lương một tháng theo số phòng đang có */
export const luong = (g: Game, id: NvId) => { const x = NVM[id]; return Math.round((x.goc + x.phong * g.b.units.filter((u) => u.st === 'home').length) / 5e4) * 5e4; };
