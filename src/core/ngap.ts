/** Ngập sảnh: mưa lớn mà cống yếu thì nước tràn vào sảnh, máy dịch vụ ngừng tới khi nước rút. */
import type { Game } from './types';
import { rank } from './home';
import { CHAINS } from '../content/house';

const IDS = CHAINS.find((c) => c.ids[0] === 'thoatnuoc')!.ids;
/** Phần trăm bị ngập mỗi trận mưa lớn theo bậc thoát nước: chưa có, bậc 1 tới 5 */
export const NGAP = [60, 30, 12, 4, 1, 0];
/** Không bơm thì mấy ngày nước tự rút */
export const RUT = 3;
export const ngapPc = (g: Game) => NGAP[rank(g, IDS)];
export const dangNgap = (g: Game) => !!g.hong?.some((x) => x.k === 'c_ngap');
