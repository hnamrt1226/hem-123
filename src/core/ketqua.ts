/** Chuyện kéo theo sau một lựa chọn. Lựa chọn nào chỉ làm người ta vui hay buồn thì thêm một việc cụ thể, mỗi lần một kiểu, không lặp lại mấy lần gần nhất. */
import type { Attr, Game, HH, RoomCon } from './types';
import { addMonths, firstOf } from './cal';
import { conH, living, vacant } from './home';
import { post, today } from './money';
import { rnd } from './rng';
import { gan, meet, xich } from './soc';
import { refer } from './life';
interface Viec { id: string; k: 1 | -1; ok?: (g: Game, h: HH, c: RoomCon) => boolean; lam: (g: Game, h: HH, c: RoomCon, r: number) => void; t: string[] }
const mod = (attr: Attr, a: number, n: number) => (g: Game) => { g.mods.push({ attr, a, until: today(g) + n }); };
const ai = (g: Game, h: HH, r: number) => { const L = living(g).filter((x) => x.id !== h.id); return L[Math.floor(r * L.length)]; };
const tien = (a: number, b: number) => (g: Game, _h: HH, _c: RoomCon, r: number) => { const x = Math.round((a + r * (b - a)) / 10) * 1e4; post(g, 'chuyen', x, 'Chuyện trong hẻm', { at: 'chung' }); };
const VIEC: Viec[] = [
  { id: 'ban', k: 1, ok: (g) => vacant(g).length > 0, lam: (g, h, _c, r) => refer(g, 1, 'kq' + h.id + Math.floor(r * 1e6)), t: ['{A} kể với đồng nghiệp. Có người xin số hỏi phòng.', '{A} gửi hình phòng vô nhóm bạn học. Một người hẹn tới coi.', 'Em họ của {A} cũng đang kiếm phòng, nghe kể nên muốn ghé.'] },
  { id: 'othem', k: 1, ok: (_g, _h, c) => c.end !== null && !c.leave, lam: (_g, _h, c) => { c.end = addMonths(c.end!, 2); }, t: ['{A} xin ký thêm hai tháng, khỏi đợi tới hạn.', '{A} đem hợp đồng xuống, tự ghi thêm hai tháng rồi ký.'] },
  { id: 'phongbi', k: 1, lam: tien(6, 22), t: ['{A} dúi cho phong bì nhỏ, dặn là tiền trà nước.', '{A} trả lại khoản bạn ứng giùm bữa trước, còn dư ra một chút.', '{A} bán được mớ đồ cũ, chia cho quỹ nhà trọ một phần.'] },
  { id: 'quet', k: 1, lam: mod('clean', 4, 30), t: ['Sáng hôm sau {A} rủ thêm người quét hết hành lang.', '{A} lãnh luôn phần đổ rác cả tháng.'] },
  { id: 'cay', k: 1, lam: mod('green', 4, 60), t: ['{A} bê mấy chậu cây ra hành lang cho cả tầng.', '{A} gieo một hàng rau thơm cạnh cổng, ai cần cứ ngắt.'] },
  { id: 'cua', k: 1, lam: mod('safe', 4, 45), t: ['Từ bữa đó {A} tối nào cũng ngó lại ổ khoá cổng.', '{A} lập nhóm canh cổng, thay phiên nhau về trễ.'] },
  { id: 'khe', k: 1, lam: mod('quiet', 4, 30), t: ['{A} dán nỉ dưới chân ghế, tầng dưới ngủ ngon hẳn.', '{A} nhắc cả tầng nói nhỏ sau mười giờ. Ai cũng nghe.'] },
  { id: 'keo', k: 1, lam: (g) => { g.foot = Math.min(60, g.foot + 3); }, t: ['{A} dẫn cả phòng làm việc về hẻm ăn tối.', '{A} đăng bài khen hẻm, cuối tuần thấy nhiều người lạ ghé ăn.'] },
  { id: 'than', k: 1, ok: (g) => living(g).length > 1, lam: (g, h, _c, r) => { const b = ai(g, h, r), P = b && meet(g, h.mem[0], b.mem[0]); if (P) { gan(g, P, 2); P.seen = true; } }, t: ['Nhờ vụ này {A} có thêm người để rủ ăn cơm.', '{A} đem đồ ăn qua phòng khác mời, ngồi tới khuya mới về.'] },
  { id: 'themtien', k: 1, ok: (_g, h, c) => !c.nextRent && c.rent + 5e4 <= h.max, lam: (g, _h, c) => { c.nextRent = { rent: c.rent + 5e4, day: addMonths(firstOf(today(g)), 1) }; }, t: ['{A} nói phòng đáng giá hơn, tự xin đóng thêm năm chục mỗi tháng.'] },
  { id: 'quan', k: 1, ok: (g) => g.stalls.some((s) => s.st === 'active'), lam: (g) => { g.mon.push({ label: 'Hàng quán góp thêm', a: 8e4, until: addMonths(today(g), 2) + 1 }); }, t: ['Hàng quán dưới sân bán chạy hơn, góp thêm cho nhà trọ hai tháng.'] },
  { id: 'vui', k: 1, lam: mod('social', 5, 30), t: ['{A} bày bàn cờ ngoài hành lang, chiều nào cũng đông.', 'Cả tầng bắt chước {A}, chiều mở cửa ngồi nói chuyện.'] },
  { id: 'bot', k: -1, ok: (g, _h, c) => !c.cut || c.cut.until <= today(g), lam: (g, _h, c) => { c.cut = { pct: 5, until: addMonths(today(g), 1) }; }, t: ['{A} xin bớt chút tiền phòng tháng này, bạn không tiện từ chối.', '{A} tính lại sổ rồi đề nghị bớt một ít cho huề. Bạn gật.'] },
  { id: 'on', k: -1, lam: mod('quiet', -4, 20), t: ['{A} mở nhạc to hơn mọi ngày, cả tầng nghe chung.', 'Cửa phòng {A} dạo này đóng mạnh tay hẳn.'] },
  { id: 'rac', k: -1, lam: mod('clean', -4, 20), t: ['Túi rác của {A} nằm ngoài cửa tới ngày thứ ba.', '{A} thôi không quét phần hành lang trước phòng nữa.'] },
  { id: 'than2', k: -1, lam: (g) => { g.foot = Math.max(-30, g.foot - 3); }, t: ['{A} than với mấy quán đầu hẻm, khách lạ bớt ghé.', 'Chuyện này lên nhóm phường, có người dặn nhau đi đường khác.'] },
  { id: 'den', k: -1, lam: tien(-16, -5), t: ['Trong lúc lộn xộn ổ khoá cổng bị gãy, bạn phải thay.', 'Bóng đèn hành lang bể một cái, bạn mua cái khác.', 'Bạn mua ít trái cây qua làm hoà.'] },
  { id: 'ngan', k: -1, ok: (g, _h, c) => c.end !== null && c.end - today(g) > 75 && !c.leave, lam: (_g, _h, c) => { c.end = c.end! - 30; }, t: ['{A} xin rút hợp đồng ngắn lại một tháng.'] },
  { id: 'gian', k: -1, ok: (g) => living(g).length > 1, lam: (g, h, _c, r) => { const b = ai(g, h, r), P = b && meet(g, h.mem[0], b.mem[0]); if (P) { xich(g, P, 1); P.seen = true; } }, t: ['{A} với phòng khác lời qua tiếng lại vì chuyện này.', '{A} gặp người ta ở cầu thang thì quay mặt đi.'] },
  { id: 'dien', k: -1, lam: (g) => { g.mon.push({ label: 'Tiền điện hành lang tăng', a: -5e4, until: addMonths(today(g), 2) + 1 }); }, t: ['Từ đó đèn hành lang bật suốt đêm, tiền điện chung nhích lên.'] },
  { id: 'im', k: -1, lam: mod('social', -5, 25), t: ['Mấy bữa nay hành lang im re, ai về phòng nấy.', 'Nhóm chat nhà trọ bỗng nhiên chỉ còn tin báo tiền điện.'] },
];
/** huong: 1 chuyện tốt, -1 chuyện xấu. Trả về câu kể thêm. */
export function keoTheo(g: Game, K: string, A: string | undefined, huong: number): string {
  const L = living(g), h = (A && L.find((x) => x.id === A)) || L[Math.floor(rnd(g.seed, K, 'ai') * L.length)], c = h && conH(g, h.id); if (!h || !c) return ''; const r = (s: string) => rnd(g.seed, K, s), k = huong || (r('huong') < .58 ? 1 : -1), cu = (g.kq ??= []);
  const D = VIEC.filter((v) => v.k === k && (!v.ok || v.ok(g, h, c))); let M = D.filter((v) => !cu.includes(v.id)); if (!M.length) { const i = Math.min(...D.map((v) => cu.lastIndexOf(v.id))); M = D.filter((v) => cu.lastIndexOf(v.id) === i); } const v = M[Math.floor(r('viec') * M.length)]; if (!v) return ''; cu.push(v.id); if (cu.length > 10) cu.shift(); v.lam(g, h, c, r('so')); return v.t[Math.floor(r('cau') * v.t.length)].split('{A}').join(h.name);
}
