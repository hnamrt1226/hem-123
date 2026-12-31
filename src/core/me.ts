import type { Game } from './types';
/** Người chơi: tên, nam hay nữ. Ván cũ chưa có thì gọi chung chung như trước. */
export interface Me { n: string; nu: boolean }
export const MAXN = 14, MAXH = 30;
/** Bỏ khoảng trắng thừa, cắt theo số chữ cho phép */
export const clean = (s: string, max: number) => [...s.normalize('NFC').replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, max).join('').trim();
export const NAMES = { nam: ['Khoa', 'Tùng', 'Nam', 'Bảo', 'Hiếu', 'Long', 'Thịnh', 'An'], nu: ['Mai', 'Thảo', 'Linh', 'Ngọc', 'Trúc', 'My', 'Uyên', 'An'] };
export const HOUSES = ['Trọ Hoa Giấy', 'Nhà trọ Dì May', 'Trọ Mèo Cam', 'Trọ Bình Yên', 'Trọ Nắng Sớm', 'Trọ Cây Khế', 'Trọ Nhà Mình', 'Trọ Đèn Vàng'];
/** Khách gọi người chơi là anh hay chị */
export const ac = (g: Game) => (g.me ? (g.me.nu ? 'chị' : 'anh') : 'anh chị');
export const fill = (g: Game, t: string) => t.replace(/\{ten\}/g, g.me?.n ?? 'con').replace(/\{tro\}/g, g.name);
/** Lời khách nhắc tới người chơi, chỉ có khi đã đặt tên */
export const greet = (g: Game): string[] => { if (!g.me) return []; const a = ac(g), A = a[0].toUpperCase() + a.slice(1), n = g.me.n; return [`${A} ${n} ăn cơm chưa?`, `Có gì cứ kêu ${a} ${n} là xong.`, `Gặp ${a} ${n} là nhớ mùng 1 liền.`, `Ở ${g.name} riết quen, đi đâu cũng nhớ.`, `Ai hỏi địa chỉ, em nói ${g.name}, họ biết liền.`]; };
