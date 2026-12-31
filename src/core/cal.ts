import { CFG } from './config';
/** Lịch dương thật, tính theo số ngày từ 1970-01-01. Không dùng Date nên không lệch múi giờ thiết bị. */
export function dayOf(y: number, m: number, d: number): number {
  y -= m <= 2 ? 1 : 0;
  const era = Math.floor(y / 400), yoe = y - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}
export interface YMD { y: number; m: number; d: number }
export function ymd(day: number): YMD {
  const z = day + 719468, era = Math.floor(z / 146097), doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153), d = doy - Math.floor((153 * mp + 2) / 5) + 1, m = mp < 10 ? mp + 3 : mp - 9;
  return { y: yoe + era * 400 + (m <= 2 ? 1 : 0), m, d };
}
export const dim = (y: number, m: number) => (m === 2 ? ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31);
/** 0 = thứ Hai … 6 = Chủ nhật */
export const dow = (day: number) => (((day + 3) % 7) + 7) % 7;
export const DOW = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
export const DOWS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
export const ym = (day: number) => { const a = ymd(day); return `${a.y}-${String(a.m).padStart(2, '0')}`; };
export const firstOf = (day: number) => { const a = ymd(day); return day - a.d + 1; };
export const nextFirst = (day: number) => { const a = ymd(day); return day - a.d + 1 + dim(a.y, a.m); };
export function addMonths(day: number, n: number): number {
  const a = ymd(day), k = a.y * 12 + a.m - 1 + n, y = Math.floor(k / 12), m = (k % 12) + 1;
  return dayOf(y, m, Math.min(a.d, dim(y, m)));
}
/** Trong máy vẫn dùng năm dương để tính Tết và thứ. Người chơi chỉ thấy năm 1, năm 2… */
export const namThu = (y: number) => y - CFG.start.y + 1;
export const fmtDay = (day: number, year = false) => { const a = ymd(day); return `${a.d}/${a.m}${year ? ' năm ' + namThu(a.y) : ''}`; };
export const fmtYm = (k: string) => `${+k.slice(5)} năm ${namThu(+k.slice(0, 4))}`;
export const startTick = () => dayOf(CFG.start.y, CFG.start.m, CFG.start.d) * CFG.ticksPerDay + (CFG.start.h * 60 + CFG.start.min) / 10;
export const tickDay = (t: number) => Math.floor(t / CFG.ticksPerDay);
export const tickMin = (t: number) => (t % CFG.ticksPerDay) * 10;

/** Mùng 1 Tết theo năm. Từ 2046 trở đi là ước lượng theo chu kỳ trăng, có thể lệch một ngày. */
const TET: Record<number, [number, number]> = { 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 2], 2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8], 2036: [1, 28], 2037: [2, 15], 2038: [2, 4], 2039: [1, 24], 2040: [2, 12], 2041: [2, 1], 2042: [1, 22], 2043: [2, 10], 2044: [1, 30], 2045: [2, 17] };
export function tetDay(y: number): { day: number; approx: boolean } {
  const e = TET[y];
  if (e) return { day: dayOf(y, e[0], e[1]), approx: false };
  const base = dayOf(2045, 2, 17), lo = dayOf(y, 1, 21);
  let n = Math.ceil((lo - base) / 29.530588 - 1e-9);
  return { day: Math.round(base + n * 29.530588), approx: true };
}
export type Season = 'tet' | 'nang' | 'mua' | 'nhaphoc' | 'cuoinam' | 'thuong';
export function season(day: number): Season {
  const a = ymd(day), t = tetDay(a.y).day;
  if (day >= t - 14 && day <= t + 9) return 'tet';
  if (a.m === 8 && a.d >= 10 || a.m === 9) return 'nhaphoc';
  if (a.m >= 5 && a.m <= 11) return 'mua';
  if (a.m === 3 || a.m === 4) return 'nang';
  if (a.m === 12) return 'cuoinam';
  return 'thuong';
}
export const SEASON: Record<Season, string> = { tet: 'Mùa Tết', nang: 'Đợt nóng', mua: 'Mùa mưa', nhaphoc: 'Mùa nhập học', cuoinam: 'Cuối năm', thuong: 'Ngày thường' };
