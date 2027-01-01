/** Thú cưng: loài, tên, chủ. Mỗi con theo đúng một người, chủ đi đâu nó theo đó. */
import type { Game, HH } from './types';
import { hash, pick } from './rng';
/** Tên gọi trong game và tên tờ hình trong src/assets/pets */
export const LOAI: Record<string, string> = { 'mèo cam': 'ginger', 'mèo tam thể': 'calico', 'mèo mun': 'tuxedo', 'chó cỏ': 'vang', 'chó đốm': 'milo', 'chó trắng': 'bong', 'thỏ trắng': 'rabbit', 'chuột hamster': 'hamster', 'vịt con': 'duck' };
export const PETS = Object.keys(LOAI);
/** Loài trong ván lưu cũ đổi sang loài gần nhất có hình. Rùa của khách đặc biệt giữ nguyên */
const CU: Record<string, string> = { 'mèo vàng': 'mèo cam', 'mèo mướp': 'mèo tam thể', 'chó lùn': 'chó đốm', 'cặp vẹt': 'vịt con', 'thỏ': 'thỏ trắng' };
export const TENTHU = ['Đậu', 'Cơm', 'Mướp', 'Bông', 'Tí', 'Gạo', 'Xíu', 'Kẹo', 'Bún', 'Mắm', 'Mít', 'Sữa', 'Bơ', 'Khoai', 'Nếp', 'Tép'];
export interface Con { k: string; n: string; ch: string }
/** Mọi con đang ở trong một nhà */
export const thuOf = (h: HH): Con[] => { const o: Con[] = h.pet ? [{ k: h.pet, n: h.petName ?? 'Đậu', ch: h.petCh ?? '' }, ...(h.pet2 ?? [])] : []; return o.map((c) => (h.mem.includes(c.ch) ? c : { ...c, ch: h.mem[0] })); };
const dat = (h: HH, L: Con[]) => { h.pet = L[0]?.k ?? ''; h.petName = L[0]?.n; h.petCh = L[0]?.ch; h.pet2 = L.length > 1 ? L.slice(1) : undefined; h.tags = h.tags.filter((t) => t !== 'pet'); if (L.length) h.tags.push('pet'); };
/** Nhận nuôi thêm một con, nhà đã có thú thì thôi */
export function nuoi(g: Game, h: HH, loai = '') { if (h.pet || !g.pol.pet) return; const K = [g.seed, h.id, 'nuoi'], L = PETS.filter((k) => !loai || k.startsWith(loai)); dat(h, [{ k: pick(L, ...K, 'loai'), n: pick(TENTHU, ...K, 'ten'), ch: h.mem[0] }]); }
/** Hai nhà về chung: thú của cả hai cùng ở */
export const gopThu = (a: HH, L: Con[]) => dat(a, [...thuOf(a), ...L].slice(0, 3));
/** Một người dọn ra: thú của người đó đi theo */
export function tachThu(h: HH, pid: string): Con[] { const L = thuOf(h), di = L.filter((c) => c.ch === pid); if (di.length) dat(h, L.filter((c) => c.ch !== pid)); return di; }
export const nhanThu = (h: HH, L: Con[]) => dat(h, L);
export const thuChu = (h: HH) => thuOf(h).map((c) => `${c.k} tên ${c.n}`).join(', ');
/** Ván lưu cũ: đổi tên loài, ghi sẵn tên và chủ để từ đó không đổi nữa */
export function thuCu(h: HH) { if (!h.pet || !h.mem?.length) return; h.pet = CU[h.pet] ?? h.pet; h.petName ||= TENTHU[(hash('ten', h.id) >>> 0) % TENTHU.length]; h.petCh ??= h.mem[0]; }
