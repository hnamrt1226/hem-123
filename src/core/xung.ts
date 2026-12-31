import type { Game, Person } from './types';
import { hash } from './rng';
import { ac } from './me';
import { sexOf } from './soc';
/** Mỗi người có một cách xưng hô, giữ nguyên suốt đời theo tuổi, giới và quê quán. */
export function xung(p: Person): string {
  if (p.from) return 'tôi'; if (p.age === 'kid') return 'con'; const ti = /^(Chú|Cô|Bà|Ông|Chị|Anh|Thầy) /.exec(p.n); if (ti) return ti[1] === 'Thầy' ? 'tôi' : ti[1].toLowerCase();
  const nu = sexOf(p) === 'g', k = (hash('xung', p.id) & 0x7fffffff) % 100; if (p.age === 'old') return k < 45 ? 'bác' : nu ? 'cô' : 'chú'; if (p.age === 'young') return 'em';
  return k < 58 ? 'em' : k < 72 ? 'mình' : k < 88 ? (nu ? 'chị' : 'anh') : 'tôi';
}
const LON = ['bác', 'cô', 'chú', 'bà', 'ông'];
/** Người đó gọi chủ trọ là gì */
export const goi = (g: Game, me: string) => (LON.includes(me) ? 'con' : me === 'anh' || me === 'chị' ? 'em' : ac(g));
/** Đổi một câu viết sẵn sang đúng cách xưng hô của người nói. from là tiếng tự xưng trong câu gốc. */
export function noi(g: Game, t: string, me: string, from = 'em'): string {
  const you = goi(g, me), YOU: Record<string, string[]> = { em: ['anh', 'chị', 'cô'], chị: ['em', 'cưng'], anh: ['em'], cô: ['con'], bác: ['con'], tôi: ['anh', 'chị'], mình: ['anh', 'chị'] };
  let s = t.replace(/anh chị/g, '\u0001').replace(/(?<!\p{L})(em|anh|chị|cô|con|bác|cưng)(?!\p{L})/giu, (w, _q, i: number) => {
    const L = w.toLowerCase(), a = t.replace(/anh chị/g, '\u0001').slice(0, i), b = t.replace(/anh chị/g, '\u0001').slice(i + w.length), up = w[0] !== L[0];
    if (/(anh|chị|hai|đứa|bà|các|trẻ|cái|cặp|ba|bốn|mấy|có|từng) $/iu.test(a) && !/tụi $/iu.test(a) && L !== 'cô' && L !== 'cưng' && !(L !== from && YOU[from]?.includes(L) && !/(hai|đứa|bà|các|cái) $/iu.test(a))) return w;
    if (/^ (bé|trai|gái|út|họ|phòng|bán|hàng|nhỏ|tư|em|mèo|gà|số|của em)(?!\p{L})/iu.test(b) || /^ \p{Lu}/u.test(b)) return w;
    const r = L === from ? me : YOU[from]?.includes(L) ? you : L; return up ? r[0].toUpperCase() + r.slice(1) : r; });
  s = s.replace(/\u0001/g, you);
  if (LON.includes(me) || me === 'anh' || me === 'chị') s = s.replace(/^Dạ[,…]? ?/u, '').replace(/ ạ(?=[?.!,…]|$)/gu, ''); return s ? s[0].toUpperCase() + s.slice(1) : t;
}
