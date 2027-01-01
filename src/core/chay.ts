/** Kiểm tra phòng cháy: nhà từ hai tầng mà chưa có bình chữa cháy thì có ngày công an tới, lập biên bản và phạt. */
import type { Game, Msg } from './types';
import { CHAINS } from '../content/house';
import { rnd } from './rng';
import { fmt, post, today } from './money';
import { clamp } from './rng';
import { living, rank } from './home';
import { info, msg } from './life';
import { buildSys, sysBlock, sysCost } from './estate';

const IDS = CHAINS.find((c) => c.ids[0] === 'pccc')!.ids;
export const chayLv = (g: Game) => rank(g, IDS);
/** Mấy ngày đầu chưa ai tới, và giữa hai lần kiểm tra phải cách xa nhau */
export const HAN = 45, CACH = 90;
/** Phần trăm bị kiểm tra mỗi tháng khi chưa có bình */
export const chayPc = (g: Game) => (g.b.floors < 2 || chayLv(g) ? 0 : 10 + g.b.floors * 2);
/** Nhà càng cao phạt càng nặng, bị lần sau nặng hơn lần trước */
export const phatChay = (g: Game) => Math.round(((1e6 + g.b.floors * 5e5) * Math.min(2, 1 + (g.flags.phatchay ?? 0) * .5)) / 1e5) * 1e5;
export function chayNgay(g: Game) {
  const d = today(g); if (g.khu || d - g.flags.start < HAN || d - (g.flags.kiemchay ?? -999) < CACH || g.msgs.some((m) => !m.done && m.kind === 'chay')) return; const pc = chayPc(g), lv = chayLv(g), r = rnd(g.seed, 'pccc', d);
  if (pc) { if (r < pc / 3000) kiemTra(g); } else if (lv && r < .0012) { g.flags.kiemchay = d; g.rep = clamp(g.rep + 1); info(g, 'Kiểm tra phòng cháy: đạt', 'Công an phường đi một vòng, xem bình chữa cháy còn hạn, gật đầu rồi về. Uy tín +1.'); }
}
export function kiemTra(g: Game): Msg { const d = today(g); g.flags.kiemchay = d; return msg(g, { kind: 'chay', title: 'Công an kiểm tra phòng cháy', data: { phat: phatChay(g) }, until: d + 5, urgent: true }); }
export function hoiChay(g: Game, m: Msg) {
  const phat = m.data.phat as number, gia = sysCost(g, 'pccc'), lap = !sysBlock(g, 'pccc'), nop = () => { post(g, 'phat', -phat, 'Phạt thiếu bình chữa cháy', { at: 'nha' }); g.flags.phatchay = (g.flags.phatchay ?? 0) + 1; };
  return { lines: [{ n: 'Công an phường', look: 41, t: 'Nhà trọ mà không có bình chữa cháy. Tui phải lập biên bản.' }, { n: '', look: -1, t: `Tiền phạt ${fmt(phat)}. Chưa lắp thì lần sau phạt nặng hơn.` }], ch: [
    ...(lap ? [{ t: 'Nộp phạt, lắp bình luôn', cost: phat + gia, ok: g.cash >= phat + gia, why: 'Chưa đủ tiền', run: () => { nop(); buildSys(g, 'pccc'); for (const h of living(g)) h.mods.push({ a: 2, until: today(g) + 60, why: 'nhà có bình chữa cháy' }); return 'Mỗi tầng một bình đỏ, có bảng lối thoát. Anh công an chụp hình lại, khen làm lẹ.'; } }] : []),
    { t: 'Chỉ nộp phạt', cost: phat, run: () => { nop(); g.rep = clamp(g.rep - 2); return 'Biên bản dán ngay bảng tin, ai đi ngang cũng đọc.'; } }] };
}
