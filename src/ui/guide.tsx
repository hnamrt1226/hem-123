import { natOf } from '../core/fam';
import { useEffect, useRef } from 'react';
import type { Game } from '../core/types';
import { conOf, U, vacant } from '../core/home';
import { mergeWith } from '../core/estate';
import { TIPS } from '../content/tips';
import type { Sheet as Sh } from './store';
import { today } from '../core/money';
import { FaceN, Sheet } from './bits';
import { bump, clock, closeAll, persist, S, setOpt } from './store';
/** Hướng dẫn chơi từ đầu. Mỗi bài bắt người chơi làm thật, chữ đổi theo bảng đang mở. */
export const guiding = (g: Game) => S.opt.tips && (g.flags.hd ?? (g.stats.signed > 0 || today(g) > g.flags.start + 3 ? 99 : 0)) < 99;
interface Say { t: string; u?: string; css?: string; ok?: string }
const LESSONS: { n: string; say: (g: Game, top: string) => Say; done?: (g: Game) => boolean; pre?: (g: Game) => boolean }[] = [
  { n: 'Chào mừng', say: (g) => ({ t: (g.me ? `${g.me.n}, chìa` : 'Chìa') + ' khoá con cầm rồi đó. 101 với 102 đang có người, 103 trống, 104 bị dột. Dì chỉ con từng bước nha.', ok: 'Bắt đầu' }) },
  { n: 'Cách kiếm tiền', say: () => ({ t: 'Cho thuê phòng, mùng 1 đi thu tiền. Có tiền thì nâng cấp để cho thuê giá cao hơn, rồi xây thêm tầng.', ok: 'Hiểu rồi' }) },
  { n: 'Cho thuê phòng', done: (g) => g.stats.signed > 0, say: (g, top) => { const v = vacant(g).find((u) => g.guests.some((x) => x.unit === u.id && !x.hold && x.neg.st !== 'thoi')) ?? vacant(g)[0], has = v && g.guests.some((x) => x.unit === v.id && !x.hold && x.neg.st !== 'thoi');
    if (top === 'nego' && !g.guests.some((x) => x.h === S.stack[S.stack.length - 1].id && x.neg.st !== 'thoi')) return { t: 'Khách này không hợp phòng. Đóng bảng lại, mình gặp người khác.' };
    if (top === 'nego' && g.guests.some((x) => x.h === S.stack[S.stack.length - 1].id && x.neg.st === 'moi')) return { t: 'Bấm Mời khách vô xem để nói tiếp.', css: 'main' };
    if (top === 'nego') return { t: 'Khách tự ra giá. Bấm Chốt là xong. Muốn cao hơn thì bấm + rồi Đòi, nhưng ép quá họ bỏ đi.', css: 'go' };
    if (top === 'guest') return { t: 'Xem túi tiền và món khách cần. Dấu ✓ là phòng đã có. Ưng thì bấm Dẫn đi xem.', css: 'ft' };
    if (top === 'room') return has ? { t: 'Đây là những người đang hỏi thuê. Chạm vào một người để gặp.', css: 'row' } : { t: 'Phòng này chưa có khách hỏi. Đóng bảng lại rồi bấm ×1, sáng mai sẽ có người tới.' };
    if (top) return { t: 'Đóng bảng này lại, mình đi gặp khách trước nha.' };
    return !v ? { t: 'Chưa có phòng nào trống.', ok: 'Tiếp' } : has ? { t: `Phòng ${v.id} có khách hỏi. Chạm vào phòng đang nhấp nháy.`, u: v.id } : { t: 'Khách cũ đi hết rồi. Bấm ×1 cho thời gian chạy, sẽ có người mới tới hỏi.', css: 'spd' }; } },
  { n: 'Nâng cấp phòng', pre: (g) => !!g.flags.mo_slot, say: (g, top) => { const u = g.b.units.find((x) => conOf(g, x.id))?.id ?? '101';
    if (top === 'slot') return { t: 'Phòng càng xịn thì khách sau trả càng cao, người đang ở càng vui. Mua hay không tuỳ con.', ok: 'Hiểu rồi' };
    if (top === 'up') return { t: 'Mỗi món có 5 cấp. Số xanh là tiền thuê tăng thêm mỗi tháng. Chạm một món để xem.', css: 'slot' };
    if (top === 'room') return { t: 'Bấm nút Nâng cấp ở dưới bảng.', css: 'ft' }; if (top) return { t: 'Đóng bảng này rồi chạm vào một phòng.' };
    return { t: `Giờ xem cách nâng cấp. Chạm phòng ${u}.`, u }; } },
  { n: 'Phòng bị dột', done: (g) => !g.b.units.some((u) => u.st === 'leak') || g.jobs.some((j) => j.units.includes('104')), say: (_g, top) => (top === 'room' ? { t: 'Sửa phòng 104 là có thêm một phòng cho thuê. Đủ tiền thì sửa luôn, chưa thì để sau.', ok: 'Để sau', css: 'ft' } : top ? { t: 'Đóng bảng này rồi chạm phòng 104.' } : { t: 'Phòng 104 đang dột nên chưa cho thuê được. Chạm vào xem.', u: '104' }) },
  { n: 'Xây dựng', pre: (g) => !!g.flags.mo_build, say: (_g, top) => (top === 'build' ? { t: 'Xây tầng mới tăng thu nhiều nhất. Bên dưới là đồ dùng chung, món nào cũng ghi rõ lợi mỗi tháng.', ok: 'Hiểu rồi' } : { t: 'Bấm mục Xây dựng ở thanh dưới cùng.', css: 'xay' }) },
  { n: 'Cho thời gian chạy', done: () => clock.speed > 0 && !S.stack.length, say: (_g, top) => (top ? { t: 'Đóng bảng lại. Mở bảng thì thời gian tự dừng.' } : { t: 'Bấm ×1 để chạy, ×2 chạy nhanh. Nút hai gạch là dừng.', css: 'spd' }) },
  { n: 'Xong rồi!', say: () => ({ t: 'Khách nói gì trên đầu thì để ý: họ than nóng, ồn là phòng đang thiếu món đó. Mùng 1 nhớ đi gõ cửa thu tiền. Quên cách chơi thì vào Cài đặt.', ok: 'Vào chơi' }) },
];
/** Bài kế tiếp. Việc nào người chơi đã tự làm trước thì coi như xong, bỏ qua luôn. */
export const baiKe = (g: Game, i: number) => { let j = i + 1; while (j < LESSONS.length - 1 && (LESSONS[j].pre?.(g) || LESSONS[j].done?.(g))) j++; return j; };
/** Tính năng nào ứng với bảng đang mở. Bảng nhiều tính năng thì trả nhiều mã, hiện lần lượt từng mẹo chưa xem. */
export function tipKeys(g: Game, s: Sh | undefined): string[] {
  if (!s) return []; const id = s.id ?? '', u = U(g, id);
  switch (s.t) {
    case 'room': return u && u.st === 'home' ? ['phong', ...(u.k === 'tro' && !conOf(g, id) && mergeWith(g, u).length ? ['gop'] : [])] : [];
    case 'up': return u?.k === 'canho' ? ['canho'] : []; case 'slot': return s.s === 'cool' ? ['mat'] : []; case 'use': return ['congdung']; case 'nego': return ['nego']; case 'guest': return ['khach', ...(g.hhs[id] && natOf(g, g.hhs[id]) ? ['nuocngoai'] : [])];
    case 'build': return ['xay', ...(g.b.floors >= 4 ? ['tro'] : [])]; case 'offer': { const o = g.offers.find((x) => x.id === id); return o ? [o.kind === 'stall' ? 'hang' : 'bien'] : []; } case 'stall': return ['quan'];
    case 'khu': return ['khutro']; case 'people': return ['nguoi']; case 'hh': return ['ho', 'quanhe']; case 'rel': return ['quanhe']; case 'story': return []; case 'loan': return ['vay']; case 'me': return ['minh']; case 'save': return ['saoluu']; case 'money': return ['tien']; case 'inbox': return ['tin'];
    case 'msg': { const m = g.msgs.find((x) => x.id === id); return !m ? [] : m.kind === 'defer' ? ['khat'] : m.kind === 'late' ? ['tre'] : m.kind === 'renew' ? ['giahan'] : m.kind === 'doi' ? ['doiphong'] : m.kind === 'arc' ? ['chuyen'] : m.kind === 'event' ? ['sukien'] : ['chung', 'ghep', 'tach'].includes(m.kind) ? ['vechung'] : []; }
  } return [];
}
const seen = (g: Game, k: string) => !!g.flags['tip_' + k], mark = (g: Game, k: string) => { g.flags['tip_' + k] = 1; void persist(); bump(); };
const Box = ({ k, inline }: { k: string; inline?: boolean }) => { const g = S.g!, [n, t] = TIPS[k]; return <div className={inline ? 'coach in' : 'coach up'} role="status"><FaceN n="Dì May" look={87} /><div><div className="ct"><b>{n}</b><button className="sk" onClick={() => mark(g, k)}>Đã hiểu</button></div><p>{t}</p></div></div>; };
/** Mẹo lần đầu cho bảng đang mở */
export function Tip() { const g = S.g!, k = !S.opt.tips ? undefined : tipKeys(g, S.stack[S.stack.length - 1]).find((x) => !seen(g, x)); return k ? <Box key={k} k={k} /> : null; }
/** Mẹo nằm trong cửa sổ, dùng cho gõ cửa và tổng kết */
export const TipIn = ({ k }: { k: string }) => (!S.opt.tips || seen(S.g!, k) ? null : <Box k={k} inline />);
export function Guide() {
  const g = S.g!, i = Math.min(g.flags.hd ?? 0, LESSONS.length - 1), L = LESSONS[i], top = S.stack[S.stack.length - 1]?.t ?? '', s = L.say(g, top), end = L.done?.(g) ?? false;
  const next = () => { if (i >= LESSONS.length - 1) { g.flags.hd = 99; for (const k of ['phong', 'xay']) g.flags['tip_' + k] = 1; clock.set(1); } else g.flags.hd = baiKe(g, i); if (S.stack.length) closeAll(); if (g.flags.hd === 99) S.scene?.fitWidth(); void persist(); bump(); };
  useEffect(() => { if (end) { g.flags.hd = baiKe(g, i); void persist(); bump(); } }, [end, i]);
  useEffect(() => { if (S.scene) S.scene.hint = s.u ?? ''; document.documentElement.dataset.hd = s.css ?? ''; return () => { if (S.scene) S.scene.hint = ''; document.documentElement.dataset.hd = ''; }; }, [s.u, s.css]);
  const box = useRef<HTMLDivElement>(null); useEffect(() => { const e = box.current!, f = () => { if (S.scene) S.scene.padT = !top && innerHeight > 480 && innerWidth < 900 ? e.offsetTop + e.offsetHeight + 24 : 54; }; f(); const o = new ResizeObserver(f); o.observe(e); return () => { o.disconnect(); if (S.scene) S.scene.padT = 54; }; }, [top]);
  useEffect(() => { if (s.u && !top) S.scene?.room(s.u); }, [s.u, top]);
  return <div ref={box} className={top ? 'coach up' : 'coach'} role="status"><FaceN n="Dì May" look={87} /><div><div className="ct"><b>{L.n} <small>{i + 1}/{LESSONS.length}</small></b><button className="sk" aria-label="Bỏ qua hướng dẫn" onClick={() => { g.flags.hd = 99; void persist(); bump(); }}>Bỏ qua</button></div><p>{s.t}</p>{s.ok && <div className="cb"><button className="btn main" onClick={next}>{s.ok}</button></div>}</div></div>;
}
const HELP: [string, string][] = [
  ['Cho thuê phòng', 'Phòng có chữ “Có khách” là đang có người hỏi. Chạm vào phòng, chọn khách rồi dẫn đi xem. Khách tự ra giá, con chốt hoặc đòi thêm. Con chọn lấy cọc hay không, ký 6 tháng, 12 tháng hoặc không hợp đồng.'],
  ['Thu tiền', 'Mùng 1 hằng tháng con đi gõ cửa từng phòng, sau đó xem tổng kết tháng. Ai chưa đủ sẽ gửi sau, vào Tài chính để thu hoặc nhắc.'],
  ['Khách vui hay buồn', 'Mở hồ sơ khách để xem tháng này điểm hài lòng tăng hay giảm bao nhiêu và vì sao. Câu nói trên đầu khách cũng cho biết phòng thiếu gì. Khách buồn lâu sẽ bỏ đi, bỏ luôn tiền cọc. Khách ở hết hợp đồng thì mình trả cọc lại.'],
  ['Nâng cấp', 'Mỗi phòng thường có 7 món, căn hộ có 9 món, mỗi món 5 cấp. Khách cần máy lạnh chỉ nhận phòng có mục làm mát từ cấp 3. Giá hợp đồng đang ký không tự tăng, giá mới áp cho khách sau hoặc khi gia hạn.'],
  ['Cốt truyện', 'Truyện chính có 10 chương, mỗi chương vài hồi. Vào Tin nhắn, bấm Cốt truyện để xem đang tới đâu, hồi trước mình chọn gì. Chương nào hợp hoàn cảnh nhà mình thì tới trước. Xong mỗi chương có một món quà, ví dụ xây tầng kế rẻ hơn.'],
  ['Chuyện bất ngờ', 'Mỗi tháng có vài chuyện cần con quyết. Lúc đó giờ tự dừng, trả lời xong game chạy tiếp. Lựa chọn phải mua hay thuê thì ghi giá. Bấm xong mới biết hậu quả, và cách đắt nhất chưa chắc hay nhất.'],
  ['Khách tự yêu, tự ghét', 'Khách tự làm quen, thân, yêu hoặc giận nhau, con không ghép đôi được. Mở hồ sơ một khách, xem mục Quan hệ trong xóm, chạm vào một người để đọc chuyện của họ. Ở gần, cùng sở thích, hay gặp nhau thì dễ thân. Ồn, mùi, tranh chỗ thì dễ ghét. Cách âm, đổi phòng hoặc hoà giải sẽ đỡ hơn.'],
  ['Về chung, ở ghép, tách phòng', 'Người yêu lâu ngày có thể xin về chung một nhà, bạn thân có thể xin ở ghép. Con chọn phòng cho họ, giá thuê và tiền cọc được tính lại. Không hợp nữa thì họ xin tách ra.'],
  ['Khách xin đổi phòng', 'Khi lương, việc làm hay gia đình thay đổi, khách có thể xin đổi phòng. Con chọn tối đa ba phòng hợp nhất rồi báo giá, khách có thể trả giá lại. Chưa có phòng thì bấm ghi nhận, lúc nào có game sẽ nhắc. Tiền tháng này, cọc, hợp đồng và đồ đạc đều tự tính.'],
  ['Âm thanh', 'Nút hình loa ở góc phải để tắt hoặc bật tiếng. Muốn nhỏ to thì vào Cài đặt, có hai thanh riêng cho nhạc nền và tiếng động. Game nhớ mức con chọn.'],
  ['Mua thêm khu trọ', 'Xây đủ 10 tầng thì nút bản đồ hiện ở góc phải. Có năm nơi để mua, mỗi nơi có giá, kiểu khách, hàng quán và chuyện riêng. Tiền dùng chung một ví. Khu con không mở vẫn chạy, có người trông coi lo thu tiền và cho thuê. Không mua cũng không sao.'],
  ['Album kỷ niệm', 'Vào Tin nhắn, mục Kỷ niệm. Cột mốc, đám cưới, chuyện lớn và mỗi năm đều có một tấm ảnh, chụp những người đang ở lúc đó.'],
  ['Đồ đạc của khách', 'Khách mới tới có vali, vài ngày sau dọn đồ, một tháng thì bày đồ theo nghề, ở lâu thì tự mua thêm. Đồ này của họ, dọn đi thì mang theo, không tính vào tiền của con.'],
  ['Tên bạn và tên nhà trọ', 'Chọn lúc bắt đầu ván mới. Tên nhà trọ hiện trên bảng hiệu nóc nhà, khách gọi con là anh hay chị theo nhân vật đã chọn. Đổi lại lúc nào cũng được trong Cài đặt.'],
  ['Lưu và sao lưu', 'Game tự lưu trong trình duyệt. Mỗi tháng có thêm một bản sao lưu tự động, giữ bốn tháng gần nhất. Vào Cài đặt, Lưu và sao lưu để cất bản riêng, quay lại bản cũ, hoặc tải tệp về máy. Xoá dữ liệu trình duyệt là mất hết, chỉ tệp trong máy là còn.'],
  ['Vay ngân hàng', 'Vào Tài chính, bấm Vay ngân hàng. Được vay bao nhiêu tuỳ mức lời ba tháng gần nhất. Lãi 1,2% mỗi tháng trên số còn nợ, trả cố định vào mùng 1. Muốn trả thêm lúc nào cũng được, phần trả thêm trừ thẳng vào nợ nên bớt lãi.'],
  ['Thuế và chi phí', 'Tháng nào thu hơn 50 tr thì mùng 1 tháng sau đóng thuế trên phần vượt: 15%, qua 120 tr là 30%, qua 250 tr là 45%. Nhà càng nhiều phòng thì tiền người phụ việc và giá lắp thiết bị cũng tăng.'],
  ['Khu vực lên xuống', 'Cứ vài năm quanh đây lại có lúc sôi động, lúc ế ẩm. Lúc sôi động khách đông, giá nhích lên. Lúc ế thì phòng trống lâu hơn, nên giữ người đang ở và đừng đòi giá cao. Tin nhắn sẽ báo khi đổi mùa.'],
  ['Khách không ở tiếp', 'Hết hợp đồng, có khách sẽ dọn đi. Giá cao hơn quanh đây hoặc khách không vui thì dễ đi hơn. Người trẻ hay đổi chỗ, nhà có con nhỏ thường ở lâu.'],
  ['Xây dựng', 'Đủ tiền là xây thêm tầng được, tối đa 10 tầng. Giá báo đã gồm móng, điện, nước nếu nhà còn thiếu. Còn phòng trống vẫn xây được, chỉ là lâu hoàn vốn hơn. Hai phòng thường cạnh nhau có thể gộp thành căn hộ, và tách lại được.'],
  ['Hàng quán, biển quảng cáo', 'Lâu lâu có người tới hỏi thuê sân hoặc treo biển. Chọn tiền cố định, chia phần trăm hoặc mức sàn cộng phần trăm rồi đề nghị, tối đa 3 lượt. Họ chê thì sẽ ra giá lại. Bán đêm hay đèn sáng khuya có thể làm khách khó ngủ.'],
  ['Điều khiển', 'Kéo để xem, chụm hai ngón để phóng to, chạm vào người hoặc phòng để mở. Trên máy tính: phím cách dừng hoặc chạy, 1 và 2 đổi tốc độ, Esc quay lại.'],
];
export function HelpSheet() { const g = S.g!; return <Sheet title="Cách chơi" foot={<button className="btn full" onClick={() => { for (const k in TIPS) delete g.flags['tip_' + k]; g.flags.hd = 0; for (const k of ['slot', 'build']) delete g.flags['mo_' + k]; setOpt({ tips: true }); closeAll(); }}>Xem lại toàn bộ hướng dẫn</button>}>{HELP.map(([n, t]) => <div key={n} className="sec"><h3>{n}</h3><p>{t}</p></div>)}<h3>Từng tính năng</h3>{Object.values(TIPS).map(([n, t]) => <details key={n}><summary>{n}</summary><p>{t}</p></details>)}</Sheet>; }
