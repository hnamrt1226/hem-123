/** Dấu ấn riêng của từng phòng. Mọi thứ suy ra từ hạt của ván, mã phòng và người ở, nên tải lại vẫn y như cũ và không tốn chỗ trong bản lưu. */
import type { Game, HH, Unit } from './types';
import { hash } from './rng';
import { conH, conOf } from './home';
import { today } from './money';

/** Người đang ở được bao nhiêu ngày trong chính phòng này */
export const oDuoc = (g: Game, h: HH) => { const c = conH(g, h.id); return c ? today(g) - (c.vao ?? Math.min(c.start, h.since || c.start)) : 0; };
/** 0 mới dọn tới, 1 đã xếp đồ, 2 có đồ theo nghề, 3 đã ở lâu */
export const buocO = (n: number) => (n < 3 ? 0 : n < 30 ? 1 : n < 90 ? 2 : 3);

/** Màu sắc và kiểu đồ. Phòng trống dùng hạt của phòng, có người thì mỗi nhà một bộ khác nhau. */
export interface Kieu { tuong: number; chan: number; goi: number; rem: number; remK: number; cay: number; tranh: number; tham: number; ban: number; nho: number }
export function kieu(g: Game | null, u: Unit): Kieu {
  const h = g && conOf(g, u.id)?.h, p = (k: string, n: number) => hash('phong', g?.seed ?? 0, u.id, k) % n, q = (k: string, n: number) => (h ? hash('nha', g!.seed, u.id, h, k) % n : p(k, n));
  return { tuong: p('tuong', 9973), chan: q('chan', 10), goi: q('goi', 6), rem: q('rem', 9), remK: q('remk', 4), cay: q('cay', 6), tranh: q('tranh', 6), tham: q('tham', 7919), ban: q('ban', 6), nho: q('nho', 5) };
}

/** Đồ theo nghề: [mẫu nhận nghề, các món]. Món đứng trước hiện trước. */
const NGHE: [RegExp, string[]][] = [
  [/sinh viên y|điều dưỡng|dược sĩ|thú y/, ['vothuoc', 'sachvo', 'aoblouse']], [/sinh viên|nghiên cứu|thực tập/, ['sachvo', 'lichthi', 'balo']],
  [/giáo viên|gia sư|dạy kèm/, ['bangcon', 'sachvo']], [/lập trình|biên tập|phiên dịch|viết quảng cáo/, ['coc', 'giaynho', 'sachvo']], [/văn phòng|kế toán|lưu trữ|tổng đài|phòng lab|sân bay/, ['coc', 'aotreo', 'giaynho']],
  [/bán hàng online|siêu thị|nhân viên kho/, ['thunghang', 'tuihang', 'mayin']], [/shipper|tài xế|giao hoa|tiếp viên/, ['muxe', 'thungship', 'aotreo']],
  [/thợ hồ|cơ khí|điện lạnh|sửa xe|thợ khoá|thợ mộc/, ['muho', 'hopdo', 'aotreo']], [/thợ may|công nhân may|in áo|kiểm định vải|giặt ủi/, ['cuonvai', 'aotreo']],
  [/tóc|làm móng|xăm/, ['saytoc', 'guongban']], [/bếp|bánh|pha chế|quán ăn|mắm/, ['tapde', 'lohu']], [/nhạc|piano|guitar|âm thanh|lồng tiếng|dẫn chương trình/, ['guitar', 'giaynho']],
  [/chụp/, ['mayanh', 'giaynho']], [/huấn luyện/, ['ta', 'khan']], [/hoa/, ['binhhoa', 'tuihang']], [/bảo vệ/, ['denpin', 'aotreo']], [/dắt chó/, ['daydat', 'aotreo']], [/vé số/, ['mayanh', 'non']], [/rạp phim/, ['veposter', 'aotreo']],
];
/** Hoàn cảnh gia đình và thú cưng */
const NHA = (g: Game, h: HH): string[] => { const o: string[] = [], tre = h.mem.some((m) => g.people[m]?.age === 'kid'); if (tre) o.push('dochoi', 'anhgd'); else if (h.type === 'doi' || h.tags.some((t) => t.startsWith('yeu'))) o.push('anhdoi', 'gaubong'); if (h.pet) o.push('bowl', /cho|dog/.test(h.pet) ? 'cushion' : 'cathouse'); return o; };
/** Đồ lấy theo sở thích, dùng khi khách chưa tự mua món nào */
const THICH: Record<string, string[]> = { game: ['headset', 'gamepad'], dep: ['guongban', 'saytoc', 'perfume'], cay: ['cactus', 'can'], ban: ['tuihang', 'mayin'], nhac: ['giaynho'], bep: ['lohu', 'tapde'], meo: ['ball'], sach: ['sachvo', 'giaynho'] };

/** Danh sách đồ cá nhân đang có trong phòng, theo thứ tự ưu tiên. Không tính vào tiền đầu tư của chủ nhà. */
const nho = new WeakMap<HH, { k: string; v: { buoc: number; do: string[] } }>();
/** Cảnh hỏi mỗi khung hình nên nhớ lại kết quả, chỉ tính khi sang ngày hoặc có đổi */
export function doRieng(g: Game, u: Unit): { buoc: number; do: string[] } {
  const h = conOf(g, u.id) && g.hhs[conOf(g, u.id)!.h]; if (!h) return { buoc: 0, do: [] }; const k = `${u.id}|${oDuoc(g, h)}|${today(g)}|${h.own.length}|${h.mem.length}|${h.pet}`, c = nho.get(h); if (c?.k === k) return c.v; const v = tinh(g, h); nho.set(h, { k, v }); return v;
}
function tinh(g: Game, h: HH): { buoc: number; do: string[] } {
  const n = oDuoc(g, h), b = buocO(n); if (b === 0) return { buoc: 0, do: ['vali', 'thungdo', 'tuido'] };
  const o: string[] = [], them = (...x: string[]) => { for (const k of x) if (!o.includes(k)) o.push(k); }, seed = hash('do', g.seed, h.id), xoay = (l: string[]) => l.map((_, i) => l[(i + seed) % l.length]);
  if (b === 1) them(...(n < 10 ? ['thungdo'] : []), h.pet ? 'bowl' : 'dep', ...h.own.slice(0, 1)); else {
    const job = h.mem.map((m) => NGHE.find(([r]) => r.test(g.people[m]?.job ?? ''))?.[1] ?? []), nha = NHA(g, h); them(...nha.slice(0, 1)); if (job[0]?.length) them(job[0][0]); them(...h.own); them(...nha.slice(1)); if (b === 3) them(...xoay(job[0] ?? []).slice(0, 2), ...(job[1] ?? []).slice(0, 1)); them(...xoay(THICH[h.hobby] ?? []).slice(0, b - 1)); them('dep');
  } return { buoc: b, do: o };
}
export const TENDO: Record<string, string> = { vali: 'vali', thungdo: 'thùng đồ chưa mở', tuido: 'túi đồ', vothuoc: 'hộp y tế', sachvo: 'chồng sách vở', aoblouse: 'áo blouse', lichthi: 'lịch thi', balo: 'ba lô', bangcon: 'bảng con', coc: 'ly cà phê', giaynho: 'giấy ghi chú', aotreo: 'đồng phục', thunghang: 'thùng hàng', tuihang: 'túi đóng gói', mayin: 'máy in đơn', muxe: 'mũ bảo hiểm', thungship: 'thùng giao hàng', muho: 'mũ bảo hộ', hopdo: 'hộp đồ nghề', cuonvai: 'cuộn vải', saytoc: 'máy sấy tóc', guongban: 'gương trang điểm', tapde: 'tạp dề', lohu: 'hũ gia vị', guitar: 'cây guitar', mayanh: 'máy ảnh', ta: 'tạ tay', khan: 'khăn tập', binhhoa: 'bình hoa', denpin: 'đèn pin', daydat: 'dây dắt chó', non: 'nón lá', veposter: 'poster phim', dochoi: 'đồ chơi trẻ em', anhgd: 'ảnh gia đình', anhdoi: 'ảnh kỷ niệm', gaubong: 'gấu bông', bowl: 'bát ăn thú cưng', cushion: 'đệm nằm', cathouse: 'nhà mèo', headset: 'tai nghe', gamepad: 'tay cầm chơi game', perfume: 'nước hoa', cactus: 'sen đá', can: 'bình tưới', ball: 'banh đồ chơi', dep: 'đôi dép' };
