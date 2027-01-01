import { natOf } from '../core/fam';
import { useEffect, useRef, useState } from 'react';
import type { Game } from '../core/types';
import { conOf, U, vacant } from '../core/home';
import { LEAK, mergeWith } from '../core/estate';
import { TIPS } from '../content/tips';
import type { Sheet as Sh } from './store';
import { today } from '../core/money';
import { floorY, unitX } from '../render/agents';
import { RH, RW } from '../render/room';
import { FaceN, Seg, Sheet } from './bits';
import { bump, clock, closeAll, persist, S, setOpt } from './store';
/** Hướng dẫn chơi từ đầu. Mỗi bài bắt người chơi làm thật, chữ đổi theo bảng đang mở. */
export const guiding = (g: Game) => S.opt.tips && (g.flags.hd ?? (g.stats.signed > 0 || today(g) > g.flags.start + 3 ? 99 : 0)) < 99;
/** t: một câu ngắn. u: phòng cần chạm. css: nút duy nhất cần bấm lúc này, được khoét sáng còn chỗ khác tối đi. */
interface Say { t: string; u?: string; css?: string }
const DONG = '.sheet .hd button[aria-label="Đóng"]', X1 = '.spd button:nth-child(1)';
const cho = (): Say => (clock.speed ? { t: 'Đợi chút, sẽ có người tới hỏi thuê.' } : { t: 'Chưa có khách. Bấm nút ▶ cho thời gian chạy.', css: X1 });
/** Chỉ ba việc bắt buộc. Nâng cấp, xây dựng và các mục khác có mẹo riêng ở lần đầu mở. */
const LESSONS: { n: string; say: (g: Game, top: string) => Say; done: (g: Game) => boolean }[] = [
  { n: 'Cho thuê phòng', done: (g) => g.stats.signed > 0, say: (g, top) => { const hoi = (id: string) => g.guests.some((x) => x.unit === id && !x.hold && x.neg.st !== 'thoi'), v = vacant(g).find((u) => hoi(u.id)), id = S.stack[S.stack.length - 1]?.id ?? '', k = g.guests.find((x) => x.h === id);
    if (top === 'nego') return !k || k.neg.st === 'thoi' ? { t: 'Khách này không hợp. Đóng lại, gặp người khác.', css: DONG } : k.neg.st === 'moi' ? { t: 'Bấm để bàn giá.', css: '.sheet .btn.main' } : { t: k.neg.move === 'mo' ? 'Giá hợp lý điền sẵn rồi. Bấm Cho thuê.' : 'Khách trả lời rồi. Bấm Chốt để ký.', css: '.sheet .btn.go' };
    if (top === 'guest') return { t: 'Bấm để bàn giá thuê.', css: '.sheet .ft .btn' };
    if (top === 'room' && hoi(id)) return { t: 'Chọn một khách để gặp.', css: '.sheet button.row' };
    if (top) return { t: 'Đóng bảng này lại đã.', css: DONG };
    return v ? { t: `Phòng ${v.id} có khách hỏi. Chạm vào phòng.`, u: v.id } : cho(); } },
  { n: 'Sửa phòng dột', done: (g) => { const u = g.b.units.find((x) => x.st === 'leak'); return !u || g.jobs.some((j) => j.units.includes(u.id)) || g.cash < LEAK.cost; }, say: (g, top) => { const u = g.b.units.find((x) => x.st === 'leak')?.id ?? '104';
    return top === 'room' && S.stack[S.stack.length - 1].id === u ? { t: `Sửa xong là có thêm phòng cho thuê.`, css: '.sheet .sec .btn.main' } : top ? { t: 'Đóng bảng này lại đã.', css: DONG } : { t: `Phòng ${u} đang dột. Chạm vào phòng.`, u }; } },
  { n: 'Cho thời gian chạy', done: () => clock.speed > 0 && !S.stack.length, say: (_g, top) => (top ? { t: 'Đóng bảng này lại đã.', css: DONG } : { t: 'Bấm nút ▶. Mùng 1 nhớ đi gõ cửa thu tiền.', css: X1 }) },
];
/** Bài kế tiếp. Việc nào người chơi đã tự làm trước thì coi như xong, bỏ qua luôn. */
export const baiKe = (g: Game, i: number) => { let j = i + 1; while (j < LESSONS.length - 1 && LESSONS[j].done(g)) j++; return j; };
/** Tính năng nào ứng với bảng đang mở. Bảng nhiều tính năng thì trả nhiều mã, hiện lần lượt từng mẹo chưa xem. */
export function tipKeys(g: Game, s: Sh | undefined): string[] {
  if (!s) return ['tocdo']; const id = s.id ?? '', u = U(g, id);
  switch (s.t) {
    case 'room': return u && u.st === 'home' ? ['phong', 'oduoc', ...(u.k === 'tro' && !conOf(g, id) && mergeWith(g, u).length ? ['gop'] : [])] : [];
    case 'up': return ['nangcap', ...(u?.k === 'canho' ? ['canho'] : [])]; case 'slot': return s.s === 'cool' ? ['mat'] : s.s === 'reno' ? ['on'] : []; case 'gac': return ['gac']; case 'nego': return ['nego']; case 'guest': return ['khach', ...(g.hhs[id] && natOf(g, g.hhs[id]) ? ['nuocngoai'] : [])];
    case 'build': return [...(s.s === 'nv' ? ['nhanvien'] : s.s === 'sanh' ? ['sanh'] : ['xay', 'thicong']), ...(g.b.floors >= 4 ? ['tro'] : [])]; case 'offer': { const o = g.offers.find((x) => x.id === id); return o ? (o.kind === 'stall' ? ['hang', 'suchut'] : ['bien']) : []; } case 'stall': return ['quan']; case 'moi': return ['moi']; case 'gia': return ['gia']; case 'chuyen': return ['chuyen2'];
    case 'danh': return s.s === 'moi' ? [] : ['danh']; case 'khu': return ['khutro']; case 'tiem': return ['tiem']; case 'may': return [id === 'dvsac' ? 'sac' : 'sanh']; case 'bai': return ['baixe']; case 'tua': return []; case 'people': return ['nguoi', 'chiso', ...(vacant(g).length ? ['quangcao'] : [])]; case 'hh': return ['ho', 'loi', 'quanhe']; case 'rel': return ['quanhe']; case 'story': return []; case 'loan': return ['vay']; case 'me': return ['minh']; case 'save': return ['saoluu']; case 'money': return ['tien']; case 'inbox': return ['tin'];
    case 'msg': { const m = g.msgs.find((x) => x.id === id); return !m ? [] : m.kind === 'am' || m.kind === 'phasan' ? ['phasan'] : m.kind === 'defer' ? ['khat'] : m.kind === 'hong' && g.hong?.some((q) => q.id === m.data.id && q.k === 'c_ngap') ? ['ngap'] : m.kind === 'hong' || m.kind === 'xingiam' ? ['hong'] : m.kind === 'trom' ? ['trom'] : m.kind === 'chay' ? ['chay'] : m.kind === 'bung' ? ['bung'] : m.kind === 'late' ? ['tre'] : m.kind === 'renew' ? ['giahan'] : m.kind === 'doi' ? ['doiphong'] : m.kind === 'arc' ? ['chuyen'] : m.kind === 'event' ? ['sukien'] : ['chung', 'ghep', 'tach'].includes(m.kind) ? ['vechung'] : []; }
  } return [];
}
const seen = (g: Game, k: string) => !!g.flags['tip_' + k], mark = (g: Game, k: string) => { g.flags['tip_' + k] = 1; void persist(); bump(); };
const Box = ({ k, inline }: { k: string; inline?: boolean }) => { const g = S.g!, [n, t] = TIPS[k]; return <button type="button" className={inline ? 'coach cham in' : 'coach cham up'} onClick={() => mark(g, k)}><FaceN n="Dì May" look={87} /><div><div className="ct"><b>{n}</b><small>Chạm để tiếp tục</small></div><p>{t}</p></div></button>; };
/** Mẹo lần đầu cho bảng đang mở */
export function Tip() { const g = S.g!, k = !S.opt.tips ? undefined : tipKeys(g, S.stack[S.stack.length - 1]).find((x) => !seen(g, x)); return k ? <Box key={k} k={k} /> : null; }
/** Mẹo nằm trong cửa sổ, dùng cho gõ cửa và tổng kết */
export const TipIn = ({ k }: { k: string }) => (!S.opt.tips || seen(S.g!, k) ? null : <Box k={k} inline />);
/** Khoét sáng đúng một chỗ cần bấm, phần còn lại tối đi. Không chặn chạm. */
function Den({ s }: { s: Say }) {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let id = 0, cuon = false; const f = () => {
      id = requestAnimationFrame(f); const o = r.current, c = S.scene; if (!o) return; let b: { x: number; y: number; w: number; h: number } | null = null;
      if (s.u && c) { const u = U(S.g!, s.u); if (u) { const q = c.cv.getBoundingClientRect(), [x, y] = c.screen(unitX(u), floorY(u.f) - RH), [x2, y2] = c.screen(unitX(u) + u.w * RW, floorY(u.f)); b = { x: q.left + x, y: q.top + y, w: x2 - x, h: y2 - y }; } }
      else if (s.css) { const e = document.querySelector<HTMLElement>(s.css); if (e) { if (!cuon) { cuon = true; const bd = e.closest('.bd')?.getBoundingClientRect(), q = e.getBoundingClientRect(); if (bd && (q.bottom > bd.bottom || q.top < bd.top)) e.scrollIntoView({ block: 'center' }); } const q = e.getBoundingClientRect(); b = { x: q.left - 4, y: q.top - 4, w: q.width + 8, h: q.height + 8 }; } }
      o.style.display = b ? '' : 'none'; if (b) { const x = Math.max(3, b.x), y = Math.max(3, b.y); o.style.transform = `translate(${x}px,${y}px)`; o.style.width = `${Math.min(innerWidth - 3, b.x + b.w) - x}px`; o.style.height = `${Math.min(innerHeight - 3, b.y + b.h) - y}px`; }
    }; f(); return () => cancelAnimationFrame(id);
  }, [s.u, s.css]);
  return <div ref={r} className="den" aria-hidden="true" />;
}
export function Guide() {
  const g = S.g!, i = Math.min(g.flags.hd ?? 0, LESSONS.length - 1), L = LESSONS[i], top = S.stack[S.stack.length - 1]?.t ?? '', s = L.say(g, top), end = L.done(g);
  useEffect(() => { g.flags.hd ??= 0; }, []);
  useEffect(() => { if (!end) return; const cuoi = i >= LESSONS.length - 1; S.bill = null; g.flags.hd = cuoi ? 99 : baiKe(g, i); if (cuoi) { S.note = 'Xong phần hướng dẫn. Cách chơi nằm trong Cài đặt.'; S.scene?.fitWidth(); } else if (S.stack.length) closeAll(); void persist(); bump(); }, [end, i]);
  const box = useRef<HTMLDivElement>(null); useEffect(() => { const e = box.current!, f = () => { if (S.scene) S.scene.padT = !top && innerHeight > 480 ? e.offsetTop + e.offsetHeight + 24 : 54; }; f(); const o = new ResizeObserver(f); o.observe(e); return () => { o.disconnect(); if (S.scene) S.scene.padT = 54; }; }, [top]);
  useEffect(() => { if (s.u && !top) S.scene?.room(s.u); }, [s.u, top]);
  return <><Den key={(s.u ?? '') + (s.css ?? '') + top} s={s} /><div ref={box} className={top ? 'coach hd3 up' : 'coach hd3'} role="status"><FaceN n="Dì May" look={87} /><div><div className="ct"><b><small className="bb">Cần làm {i + 1}/{LESSONS.length}</small> {L.n}</b><button className="sk" aria-label="Bỏ qua hướng dẫn" onClick={() => { g.flags.hd = 99; if (!clock.speed) clock.set(1); void persist(); bump(); }}>Bỏ qua</button></div><p>{s.t}</p></div></div></>;
}
const HELP: [string, string][] = [
  ['Cho thuê phòng', 'Phòng có chữ “Có khách” là đang có người hỏi. Chạm vào phòng, chọn khách rồi bấm Bàn giá. Con ra giá trước, giá hợp lý đã điền sẵn, khách chịu thì ký luôn, không thì khung màu ở đầu bảng ghi rõ khách trả giá, xin điều kiện hay không thuê và vì sao. Mỗi điều khách chê có ghi trả bớt bao nhiêu. Không lấy cọc thì khách chịu giá cao hơn 6%, cọc 2 tháng thì khách trả thấp hơn 6%. Ký 6 tháng, 12 tháng hoặc không hợp đồng.'],
  ['Thu tiền', 'Mùng 1 hằng tháng con đi gõ cửa từng phòng, sau đó xem tổng kết tháng. Mỗi phòng ghi riêng tiền phòng và tiền điện nước. Ai đóng sau thì tiền tự vào quỹ. Tiền hàng quán, biển quảng cáo vào một lần, tối cuối tháng. Vào Tài chính, mục Chưa đóng để nhắc người trễ.'],
  ['Giá điện nước', 'Vào Tài chính, mục Tháng để chọn. Đúng giá thì lời ít mà khách vui. Giá cao thì lời gấp đôi, đổi lại nhà nào cũng giảm hài lòng.'],
  ['Phòng này ở ra sao', 'Chạm vào phòng để xem mấy độ, mạng bao nhiêu, nước, điện, an ninh. Mỗi kiểu khách để ý một khác: người làm ở nhà ghét mạng chậm, người già ngại leo thang, người mê nắng không thấy nóng. Làm đúng món trong Xây dựng là chỗ đó hết ngay. Phòng nóng thì lắp mái cách nhiệt hoặc nâng Làm mát. Chạm vào ô đỏ hoặc lý do có gạch chân là tới thẳng món cần làm.'],
  ['Khách vui hay buồn', 'Mở hồ sơ khách để xem tháng này điểm hài lòng tăng hay giảm bao nhiêu và vì sao. Câu nói trên đầu khách cũng cho biết phòng thiếu gì: khung đỏ là bực, xanh là hài lòng, hồng là chuyện tình cảm, xám là mệt. Khách buồn lâu sẽ bỏ đi, bỏ luôn tiền cọc. Khách ở hết hợp đồng thì mình trả cọc lại.'],
  ['Nâng cấp', 'Mua là có ngay, không chờ thợ. Mỗi phòng thường có 7 món, căn hộ có 9 món, mỗi món 5 cấp, nâng lần lượt từng cấp. Số đỏ là tiền nâng, số xanh là tiền phòng tăng mỗi tháng. Khách cần máy lạnh chỉ nhận phòng có mục làm mát từ cấp 3. Giá hợp đồng đang ký không tự tăng, giá mới áp cho khách sau hoặc khi gia hạn.'],
  ['Cốt truyện', 'Truyện chính có 10 chương, mỗi chương vài hồi. Vào Tin nhắn, bấm Cốt truyện để xem đang tới đâu, hồi trước mình chọn gì. Chương nào hợp hoàn cảnh nhà mình thì tới trước. Xong mỗi chương có một món quà, ví dụ xây tầng kế rẻ hơn.'],
  ['Chuyện bất ngờ', 'Mỗi tháng có vài chuyện cần con quyết. Lúc đó giờ tự dừng, trả lời xong game chạy tiếp. Lựa chọn phải mua hay thuê thì ghi giá. Bấm xong mới biết kết quả, và cách đắt nhất chưa chắc hay nhất.'],
  ['Khách tự yêu, tự ghét', 'Khách tự làm quen, thân, yêu hoặc giận nhau, con không ghép đôi được. Mở hồ sơ một khách, xem mục Quan hệ trong xóm, chạm vào một người để đọc chuyện của họ. Ở gần, cùng sở thích, hay gặp nhau thì dễ thân. Ồn, mùi, tranh chỗ thì dễ ghét. Cách âm, đổi phòng hoặc hoà giải sẽ đỡ hơn.'],
  ['Về chung, ở ghép, tách phòng', 'Người yêu lâu ngày có thể xin về chung một nhà, bạn thân có thể xin ở ghép. Con chọn phòng cho họ, giá thuê và tiền cọc được tính lại. Không hợp nữa thì họ xin tách ra.'],
  ['Tiền phòng và tiện ích', 'Giá hợp lý của phòng chỉ tính theo món đã nâng trong phòng và gác lửng. Món nào bạn cũng trả tiền xây. Nước, mái, hành lang, an ninh, chữa cháy, thoát nước, sân phơi, khu nhận hàng, bếp chung, sảnh là nhu cầu cơ bản nên không thu tiền. Đổi lại phòng mát hơn, nước mạnh hơn, ít ngập, ít trộm, cư dân vui nên ở lâu và uy tín tăng. Chỉ ba món có thu thêm: mạng tính theo nhà, thang máy tính từ tầng 3, căn hộ đóng gấp 1,4 lần, còn máy giặt tính theo số người ở và có mức trần. Tiền tự vào quỹ mỗi tối. Xem tổng trong Xây dựng, mục Tiện ích, hoặc trong Tài chính.'],
  ['Khu nhận hàng', 'Hàng của cả nhà gom về một góc trước sân, sáng ít, chiều đầy, tối có người lấy bớt. Trong Xây dựng, mục Tiện ích có bốn bậc: kệ, kệ có mái, tủ khoá, trạm tự động. Bậc càng cao thì cả nhà càng hài lòng, không thu tiền. Bao nhiêu hàng cũng nhận, không giới hạn.'],
  ['Khách hỏi thuê, quảng cáo', 'Vào Người thuê, mục Khách hỏi để xem tháng này mấy người hỏi, tháng trước mấy người và ước chừng mỗi tháng. Khách đợi tới hết tháng, qua tháng mới hoặc hết phòng trống thì họ đi. Bấm Đăng quảng cáo thì vài ngày sau có thêm 1 tới 2 khách.'],
  ['Phòng cháy', 'Bậc 1 gồm giấy phép và bình chữa cháy, mua được ngay khi nhà còn một tầng. Nhà từ 2 tầng mà chưa có thì mỗi tháng có khả năng công an tới kiểm tra và phạt, nhà càng cao phạt càng nặng. Bậc 2 báo khói, bậc 3 vòi phun trong phòng, bậc 4 tủ vòi mỗi tầng, bậc 5 trung tâm báo cháy.'],
  ['Mất trộm và đền đồ', 'Chưa có an ninh thì mỗi tháng 75% bị trộm. Năm bậc an ninh giảm còn 56%, 41%, 26%, 11% rồi 1,5%. Kẻ trộm lấy đồ lặt vặt, đồ đáng tiền hoặc xe máy, rồi khách đòi bạn đền. Đền đủ thì khách vui lại. Đền một nửa thì đỡ giận. Từ chối hoặc để quá hạn thì khách buồn lâu, mấy phòng khác cũng lo. Tháng đầu chưa bị trộm.'],
  ['Năm bậc nâng cấp', 'Món nào ở mục Tiện ích và Thu thêm cũng có 5 bậc. Bậc cao cần nhà nhiều tầng hơn, thiếu tầng thì nút ghi cần mấy tầng. Mua xong hình trong cảnh đổi theo đúng bậc.'],
  ['Nhìn thấy món đã mua', 'Món nào mua xong cũng hiện trong cảnh: cổng và bảo vệ bên trái nhà, mái, bình chữa cháy ở cầu thang, sổ thu tiền ở sảnh, ô sân mới bên phải. Mua xong khung nhìn tự tới chỗ đó.'],
  ['Người ở sẵn', 'Phòng 101 và 102 có người ở từ thời Dì May, không cọc, không hợp đồng, tiền phòng thấp. Xong chuyện riêng của họ thì con mời dọn đi vào cuối tháng, không phải đền, rồi cho thuê lại theo giá hợp lý. Muốn giữ họ thì chỉnh giá thuê lên từ từ.'],
  ['Tiền cọc', 'Khách cọc là con xài được liền. Khách ở đủ hạn hoặc mình mời đi thì phải trả lại, thiếu tiền thì két âm. Khách bỏ ngang thì mất cọc. Xem còn phải trả bao nhiêu ở đầu bảng Tài chính.'],
  ['Khách xin đổi phòng', 'Khi lương, việc làm hay gia đình thay đổi, khách có thể xin đổi phòng. Con chọn tối đa ba phòng hợp nhất rồi báo giá, khách có thể trả giá lại. Chưa có phòng thì bấm ghi nhận, lúc nào có game sẽ nhắc. Tiền tháng này, cọc, hợp đồng và đồ đạc đều tự tính.'],
  ['Âm thanh', 'Nút loa nhỏ dưới bánh răng để tắt hoặc bật tiếng. Muốn nhỏ to thì vào Cài đặt (bánh răng góc phải), có hai thanh riêng cho nhạc nền và tiếng động. Game nhớ mức con chọn.'],
  ['Tiệm trong hẻm', 'Kéo màn hình qua hai bên nhà để thấy các tiệm. Tiệm mở cửa theo giờ, mỗi tuần nghỉ một ngày. Chủ tiệm có dấu ba chấm trên đầu là đang rảnh nói chuyện. Hỏi thăm hoặc mua ủng hộ thì thân dần: quen mặt là nhờ được việc, thân thiết thì nhờ được thường hơn.'],
  ['Mua thêm khu trọ', 'Xây đủ 10 tầng thì nút bản đồ hiện ở góc phải. Có năm nơi để mua, mỗi nơi có giá, kiểu khách, hàng quán và chuyện riêng. Tiền dùng chung một ví. Khu con không mở vẫn chạy, có người trông coi lo thu tiền và cho thuê. Không mua cũng không sao.'],
  ['Album kỷ niệm', 'Vào Tin nhắn, mục Kỷ niệm. Cột mốc, đám cưới, chuyện lớn và mỗi năm đều có một tấm ảnh, chụp những người đang ở lúc đó.'],
  ['Đồ đạc của khách', 'Khách mới tới có vali, vài ngày sau dọn đồ, một tháng thì bày đồ theo nghề, ở lâu thì tự mua thêm. Đồ này của họ, dọn đi thì mang theo, không tính vào tiền của con.'],
  ['Danh hiệu', 'Nhà trọ có sáu danh hiệu, từ Dãy trọ nhỏ tới Chung cư mini cao cấp. Mỗi bậc cần đủ số tầng, số hộ đang ở và mức hài lòng chung. Mỗi tối 20 giờ game xét một lần, lên bậc thì được cộng uy tín và chọn đổi tên bảng hiệu. Đã lên thì không bị tụt. Xem còn thiếu gì ở đầu bảng Xây dựng.'],
  ['Tên bạn và tên nhà trọ', 'Chọn lúc bắt đầu ván mới. Tên nhà trọ hiện trên bảng hiệu nóc nhà, khách gọi con là anh hay chị theo nhân vật đã chọn. Đổi lại lúc nào cũng được trong Cài đặt.'],
  ['Lưu và sao lưu', 'Game tự lưu trong trình duyệt. Mỗi tháng có thêm một bản sao lưu tự động, giữ bốn tháng gần nhất. Vào Cài đặt, Lưu và sao lưu để cất bản riêng, quay lại bản cũ, hoặc tải tệp về máy. Xoá dữ liệu trình duyệt là mất hết, chỉ tệp trong máy là còn.'],
  ['Vay ngân hàng', 'Vào Tài chính, bấm Vay ngân hàng. Lúc nào cũng vay được, số tiền tuỳ số phòng và mức lời. Lãi 1,2% mỗi tháng trên số còn nợ, trả cố định vào mùng 1. Muốn trả thêm lúc nào cũng được, phần trả thêm trừ thẳng vào nợ nên bớt lãi.'],
  ['Thuế và chi phí', 'Tháng nào thu hơn 50 tr thì mùng 1 tháng sau đóng thuế trên phần vượt: 15%, qua 120 tr là 30%, qua 250 tr là 45%, qua 500 tr là 60%. Nhà càng nhiều phòng thì tiền người phụ việc và giá lắp thiết bị cũng tăng.'],
  ['Khu vực lên xuống', 'Cứ vài năm quanh đây lại có lúc sôi động, lúc ế ẩm. Lúc sôi động khách đông. Lúc ế thì phòng trống lâu hơn, nên giữ người đang ở và đừng đòi giá cao. Tin nhắn sẽ báo khi đổi mùa.'],
  ['Khách không ở tiếp', 'Hết hợp đồng, có khách sẽ dọn đi. Giá cao hơn mức hợp lý hoặc khách không vui thì dễ đi hơn. Người trẻ hay đổi chỗ, nhà có con nhỏ thường ở lâu.'],
  ['Xây dựng', 'Đủ tiền là xây thêm tầng được, tối đa 10 tầng. Giá báo đã gồm móng, điện, nước nếu nhà còn thiếu. Còn phòng trống vẫn xây được, chỉ là lâu hoàn vốn hơn. Hai phòng thường cạnh nhau có thể gộp thành căn hộ, mất 1 tháng. Xây tầng mất 2 tháng, các món khác có ngay. Tách căn hộ thì trả phí, hai phòng về cơ bản cấp 2.'],
  ['Gác lửng', 'Chạm phòng thường, bấm Nâng cấp, chọn Gác lửng. Có năm bậc, làm lần lượt từng bậc, giá thuê tăng 15, 23, 31, 40 rồi 50%. Có gác thì ở tối đa 3 người thay vì 2. Lên bậc thì gác cũ được trừ lại một nửa tiền. Gộp thành căn hộ hoặc tách phòng thì gác bị dỡ.'],
  ['Tiếng ồn, tường cách âm', 'Mỗi phòng có số đo tiếng ồn bằng dB. Tầng thấp, sát cầu thang, gần hàng ăn, cạnh công trình hoặc nhà bên hay ồn thì số cao. Từ 50 dB là khách than, từ 40 dB trở xuống là khách thích. Vào Nâng cấp, chọn Cải tạo: tường gạch bớt 8 dB, vách cách âm bớt 14 dB, cửa kính hai lớp bớt 20 dB. Phòng thường luôn rộng 20 m², căn hộ 45 m².'],
  ['Bếp chung, máy giặt', 'Vào Xây dựng, mục Sảnh. Bếp chung là phòng riêng ở góc phải sảnh, có năm bậc, máy giặt ba bậc. Người ở xuống nấu ăn, giặt đồ nên hài lòng hơn. Ai mê nấu ăn thích bếp gấp rưỡi. Mỗi bậc chỉ đủ cho một số người, nhà đông hơn thì phải chờ nên bớt vui. Căn hộ có bếp riêng nên ít cần bếp chung. Trời mưa thì máy có sấy đông khách. Bếp không thu tiền, máy giặt thu theo tháng.'],
  ['Thú cưng', 'Chừng 15 phần trăm khách mới có nuôi thú. Người đang ở cũng hay xin nhận nuôi, bạn đồng ý thì bé về nhà. Mỗi bé có tên, theo đúng một chủ, chủ chuyển phòng hay dọn đi thì bé đi cùng. Bé tự lo ăn ngủ, ra đón chủ về, trời khô thì xuống sân chơi với nhau. Bạn không phải chăm.'],
  ['Sảnh dịch vụ', 'Tầng trệt đặt được tủ nước, tủ mì, máy gắp thú và ghế massage, mỗi loại ba cấp. Người ở và khách đi ngang dùng xong thì tiền mới vào. Xem tổng trong Xây dựng, mục Sảnh.'],
  ['Bãi xe', 'Bãi có năm bậc, từ 6 tới 60 chỗ. Người ở đăng ký chỗ nào được giữ chỗ đó, dù xe đang đi vắng. Chỗ dư thì khách ngoài gửi theo lượt. Chạm vào bãi để chỉnh phí tháng và phí lượt. Khách có thể mua thêm hoặc bán bớt xe, bãi đầy thì họ xin mở rộng. Người giữ xe đổi theo cấp bãi: từ ông Tám hàng xóm tới đội an ninh. Lương từng cấp ghi rõ trước khi nâng. Cấp cao thì lương cao hơn, người có xe cũng yên tâm hơn. Trạm sạc xe điện đứng cạnh bãi, lên bậc thì rộng ra từ 1 tới 3 rồi 5 chỗ, mua trong bảng bãi xe hoặc Xây dựng, mục Khác.'],
  ['Uy tín và hài lòng', 'Hai số này nằm đầu bảng Người thuê, kèm tác dụng đang có: thêm bớt bao nhiêu phần trăm khách hỏi phòng, mấy phòng dễ dọn đi.'],
  ['Hàng quán, biển quảng cáo', 'Lâu lâu có người tới hỏi thuê sân hoặc treo biển. Chọn tiền cố định hoặc chia phần trăm doanh thu rồi đề nghị, tối đa 3 lượt. Họ chê thì sẽ ra giá lại. Tiền vào quỹ một lần, tối cuối tháng; dừng giữa chừng thì họ trả đủ tới hôm đó. Bán đêm hay đèn sáng khuya có thể làm khách khó ngủ.'],
  ['Điều khiển', 'Một ngày dài 1 phút ở ×1, 30 giây ở ×2, 15 giây ở ×3. Nút tua chạy thẳng tới mùng 1, có việc gấp thì tự dừng. Kéo để xem, chụm hai ngón để phóng to hoặc thu nhỏ xem cả toà, chạm vào người hoặc phòng để mở. Bấm Toà nhà để về góc nhìn cũ. Muốn ẩn hết nút để ngắm thì vào Cài đặt. Trên máy tính: phím cách dừng hoặc chạy, 1 và 2 đổi tốc độ, Esc quay lại.'],
];
export function HelpSheet() { const g = S.g!, [v, setV] = useState<'chung' | 'meo'>('chung'); return <Sheet title="Cách chơi" foot={<button className="btn full" onClick={() => { for (const k in TIPS) delete g.flags['tip_' + k]; g.flags.hd = 0; for (const k of ['slot', 'build']) delete g.flags['mo_' + k]; setOpt({ tips: true }); closeAll(); }}>Xem lại toàn bộ hướng dẫn</button>}><Seg label="Mục" v={v} on={setV} o={[['chung', 'Cách chơi'], ['meo', 'Từng tính năng']]} /><div>{(v === 'chung' ? HELP : Object.values(TIPS)).map(([n, t]) => <details key={v + n} name="cachchoi"><summary>{n}</summary><p>{t}</p></details>)}</div></Sheet>; }
