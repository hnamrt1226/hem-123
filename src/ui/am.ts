/** Âm thanh tự tạo bằng Web Audio: nhạc nền, tiếng động, tiếng xung quanh. Không dùng tệp nhạc nào. */
import type { Game } from '../core/types';
import { living } from '../core/home';
import { today } from '../core/money';
import { tickMin } from '../core/cal';
import { raining } from '../core/weather';
import { clock, S, setOpt } from './store';

let ac: AudioContext | null = null, tong: GainNode, nhac: GainNode, tieng: GainNode, mua: GainNode, on: AudioBuffer, hen = 0, buoc = 0, cau: number[] = [], nenAt = 0;
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12), R = Math.random;
/** Chỉnh mức theo Cài đặt. Bình phương để thanh kéo nghe đều tai. */
function chinh() { if (!ac) return; const t = ac.currentTime, o = S.opt; tong.gain.setTargetAtTime(o.tat ? 0 : 1, t, .03); nhac.gain.setTargetAtTime(o.nhac ** 2 * 2, t, .05); tieng.gain.setTargetAtTime(o.tieng ** 2 * 2.2, t, .03); }
export function datAm(o: { tat?: boolean; nhac?: number; tieng?: number }) { setOpt(o); mo(); chinh(); }
/** Trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên */
function mo() {
  if (ac) { if (ac.state !== 'running' && !document.hidden) void ac.resume(); return; } if (typeof AudioContext === 'undefined') return;
  try { ac = new AudioContext(); } catch { return; } const nen = ac.createDynamicsCompressor(); nen.connect(ac.destination); const G = (v: number, to: AudioNode) => { const g = ac!.createGain(); g.gain.value = v; g.connect(to); return g; }; tong = G(0, nen); nhac = G(0, tong); tieng = G(0, tong); mua = G(0, tieng);
  on = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const D = on.getChannelData(0); for (let i = 0; i < D.length; i++) D[i] = R() * 2 - 1;
  const q = ac.createBufferSource(), f = ac.createBiquadFilter(); q.buffer = on; q.loop = true; f.type = 'lowpass'; f.frequency.value = 1500; q.connect(f).connect(mua); q.start(); hen = ac.currentTime + .4; chinh(); setInterval(danNhac, 200);
}
/** Một nốt: tần số, bắt đầu sau s giây, dài d giây, to v */
function not(f: number, s: number, d: number, v: number, k: OscillatorType = 'square', to: AudioNode = tieng, f2 = f) { const t = ac!.currentTime + s, o = ac!.createOscillator(), g = ac!.createGain(); o.type = k; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.012, d / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(to); o.start(t); o.stop(t + d + .02); }
/** Một tiếng xào xạc hay gõ, lấy từ tiếng ồn đã lọc */
function xao(s: number, d: number, v: number, fr: number, k: BiquadFilterType = 'bandpass') { const t = ac!.currentTime + s, q = ac!.createBufferSource(), f = ac!.createBiquadFilter(), g = ac!.createGain(); q.buffer = on; f.type = k; f.frequency.value = fr; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); q.connect(f).connect(g).connect(tieng); q.start(t, R()); q.stop(t + d + .02); }
const KEU = {
  bam: () => not(620, 0, .05, .07, 'square', tieng, 480), tien: () => { not(988, 0, .08, .09); not(1319, .07, .22, .09); }, chi: () => { not(440, 0, .09, .07, 'triangle'); not(330, .08, .14, .07, 'triangle'); },
  go: () => { for (const s of [0, .16, .32]) { xao(s, .08, .5, 320); not(150, s, .09, .28, 'sine', tieng, 90); } }, tin: () => { not(784, 0, .12, .09, 'triangle'); not(1047, .11, .24, .09, 'triangle'); },
  vao: () => [60, 64, 67].forEach((m, i) => not(hz(m + 12), i * .1, .2, .09, 'triangle')), di: () => [67, 64, 57].forEach((m, i) => not(hz(m), i * .15, .26, .09, 'triangle')),
  xong: () => { for (const s of [0, .14, .28]) xao(s, .06, .4, 1800); [67, 72].forEach((m, i) => not(hz(m), .45 + i * .12, .25, .08)); }, moc: () => [72, 76, 79, 84].forEach((m, i) => not(hz(m), i * .11, i === 3 ? .5 : .16, .08)),
};
export type Tieng = keyof typeof KEU;
export function keu(k: Tieng) { if (ac?.state === 'running' && !S.opt.tat && S.opt.tieng > 0) KEU[k](); }

const gio = () => (S.g ? tickMin(S.g.tick) / 60 : 9);
/** Nhạc nền: hoà âm bốn ô nhịp, giai điệu ngũ cung lặp lại từng câu, ban đêm chậm và trầm hơn. Chơi một đoạn rồi nghỉ cho đỡ nhàm. */
function danNhac() {
  if (!ac || ac.state !== 'running') return; const h = gio(), dem = h < 6 || h >= 19, nhip = dem ? .36 : .27, HA = dem ? [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]] : [[48, 60, 64, 67], [45, 60, 64, 69], [41, 60, 65, 69], [43, 59, 62, 67]], THANG = dem ? [69, 72, 74, 76, 79] : [72, 74, 76, 79, 81, 84]; if (hen < ac.currentTime) hen = ac.currentTime + .1;
  while (hen < ac.currentTime + .5) {
    const s = hen - ac.currentTime, i = buoc % 8, o = Math.floor(buoc / 8) % 24, C = HA[o % 4]; if (!S.opt.tat && S.opt.nhac > 0 && o < 16) {
      if (buoc % 32 === 0) { let p = Math.floor(R() * THANG.length); cau = Array.from({ length: 16 }, (_, j) => { p = Math.max(0, Math.min(THANG.length - 1, p + Math.floor(R() * 3) - 1)); return j % 2 === 0 || R() < .3 ? (R() < .78 ? THANG[p] : 0) : 0; }); }
      if (i % 4 === 0) not(hz(C[0]), s, nhip * 3.4, .22, 'triangle', nhac); not(hz(C[1 + (i % 3)]), s, nhip * 1.6, .07, 'sine', nhac); const n = cau[buoc % 16]; if (n && o >= 2) not(hz(n), s, nhip * 2.2, dem ? .09 : .11, 'triangle', nhac);
    } hen += nhip; buoc++;
  }
}
/** Tiếng xung quanh: mưa, chim buổi sáng, dế ban đêm, xe chạy ngang. Chỉ có khi giờ game đang chạy. */
function xungQuanh(g: Game) {
  const h = gio(), chay = clock.running, m = raining(g, today(g), h); mua.gain.setTargetAtTime(chay && m ? .11 : 0, ac!.currentTime, .6); const t = performance.now(); if (!chay || S.opt.tat || !S.opt.tieng || t < nenAt) return; nenAt = t + 1500 + R() * 3000; if (m) return;
  if (h >= 5 && h < 10 && R() < .55) { const f = 2300 + R() * 900; for (let i = 0; i < 2 + R() * 3; i++) not(f, i * .12, .08, .025, 'sine', tieng, f * 1.25); } else if ((h >= 19 || h < 5) && R() < .7) for (let i = 0; i < 6; i++) not(4200, i * .07, .04, .012, 'sine');
  else if (h >= 6 && h < 22 && R() < .3) { xao(0, 1.4, .05, 260, 'lowpass'); not(95, 0, 1.3, .035, 'sawtooth', tieng, 60); }
}
let cu: { g: Game; cash: number; tin: number; moc: number; o: string[]; xong: number; bang: string } | null = null;
/** Gọi vài lần mỗi giây: so với lần trước để biết vừa xảy ra chuyện gì, mỗi lần chỉ kêu một tiếng */
export function nghe() {
  const g = S.g; if (!g) return; if (ac?.state === 'running') xungQuanh(g); const L = g.msgs.filter((m) => !m.done).length, x = { g, cash: g.cash, tin: L, moc: Object.keys(g.goals).length, o: living(g).map((h) => h.id), xong: g.jobs.length, bang: S.stack[S.stack.length - 1]?.t ?? '' }, c = cu; cu = x; if (!c || c.g !== g) return;
  const d = x.cash - c.cash, vao = x.o.some((i) => !c.o.includes(i)), di = c.o.some((i) => !x.o.includes(i)); const k: Tieng | '' = x.bang === 'rent' && c.bang !== 'rent' ? 'go' : x.moc > c.moc ? 'moc' : x.xong < c.xong ? 'xong' : vao ? 'vao' : di ? 'di' : x.tin > c.tin ? 'tin' : d >= 5e4 ? 'tien' : d <= -5e4 ? 'chi' : ''; if (k) keu(k);
}
/** Gắn một lần khi mở trang */
export function batDauAm() {
  addEventListener('pointerup', mo); addEventListener('keydown', mo); document.addEventListener('click', (e) => { mo(); if ((e.target as HTMLElement).closest?.('button')) keu('bam'); });
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) void ac.suspend(); else void ac.resume(); });
  if (import.meta.env.DEV) (window as never as { AM: unknown }).AM = { keu, KEU, ac: () => ac, muc: () => (ac ? [tong.gain.value, nhac.gain.value, tieng.gain.value] : []) , noi: () => tong };
}
