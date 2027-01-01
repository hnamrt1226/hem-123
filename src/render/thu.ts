/** Thú cưng trên màn hình. Chỉ để ngắm: không nhu cầu, không tiền, không đụng tới mô phỏng. Hình và nhịp khung lấy thẳng từ bộ pets. */
import CF from '../assets/pets/pets.json';
import type { Game } from '../core/types';
import { living, conH, U } from '../core/home';
import { tickDay } from '../core/cal';
import { raining } from '../core/weather';
import { dangNgap } from '../core/ngap';
import { LOAI, thuOf } from '../core/thu';
import { floorY, SHAFT, unitX, type Agent } from './agents';
import { planOf, RW } from './room';
import { spr, type Cx } from './px';
import { mon } from './minh';
const TO = import.meta.glob('../assets/pets/sheets/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const anh = new Map<string, HTMLImageElement>();
const hinh = (k: string) => { let i = anh.get(k); if (!i) { i = new Image(); i.src = TO[`../assets/pets/sheets/${k}.png`]; anh.set(k, i); } return i.complete && i.naturalWidth ? i : null; };
/** cao chừng một phần ba người, con nhỏ thì nhỏ hơn nữa */
const CO: Record<string, number> = { hamster: .48, duck: .5, rabbit: .56 }, coOf = (k: string) => CO[k] ?? .64;
const DUNG = 0, DI = 1, CHAY = 2, AN = 3, NGU = 4, VUI = 5, VDI = 15, VCHAY = 42, SAN = 64, VUILAU = (CF.frameMs[VUI] * 4 * 3) / 1000, CUASAN = SHAFT + 16;
type Viec = 'nghi' | 'di' | 'an' | 'ngu' | 'don' | 'vui' | 'choi' | 'cua';
export interface Thu { id: string; h: string; u: string; k: string; n: string; ch: string; x: number; y: number; dir: 1 | -1; /** đang ở phòng hay ở sân */ o: 'phong' | 'san'; viec: Viec; hang: number; ms: number; dich: number; v: number; het: number; roi: Viec; /** đi qua cửa: 0 mờ dần, 1 khuất trong cầu thang, 2 hiện ra */ cua: number; cho: number; fade: number; /** chủ đang đi làm */ xa: boolean; ve: number; ban: string; nhip: number; nghiChoi: number; tim: number; stt: number; no: number }
export class BayThu {
  list: Thu[] = []; t = 0; private sig = '';
  sync(g: Game) {
    const L = living(g).filter((h) => h.pet), sig = L.map((h) => h.id + conH(g, h.id)?.u + thuOf(h).map((c) => c.k + c.n + c.ch).join()).join('|'); if (sig === this.sig) return; this.sig = sig; const old = new Map(this.list.map((p) => [p.id, p])); this.list = [];
    for (const h of L) { const u = U(g, conH(g, h.id)?.u ?? ''); if (!u) continue; thuOf(h).forEach((c, i) => { const id = c.ch + '|' + c.k + '|' + c.n, o = old.get(id), X = unitX(u) + 20 + ((h.id.charCodeAt(h.id.length - 1) * 13 + i * 40) % 90);
      if (o) { o.stt = i; o.h = h.id; if (o.u !== u.id) { o.u = u.id; if (o.o === 'phong' || o.viec === 'cua') this.ve(o, X, floorY(u.f) - 3); } this.list.push(o); return; }
      const p: Thu = { id, h: h.id, u: u.id, k: LOAI[c.k] ?? '', n: c.n, ch: c.ch, x: X, y: 0, dir: 1, o: 'phong', viec: 'nghi', hang: DUNG, ms: 0, dich: X, v: VDI, het: 0, roi: 'nghi', cua: 0, cho: 0, fade: 1, xa: false, ve: 0, ban: '', nhip: 0, nghiChoi: 0, tim: 0, stt: i, no: 0 }; this.ve(p, X, floorY(u.f) - 3); this.list.push(p); }); }
  }
  private ve(p: Thu, x: number, y: number) { Object.assign(p, { o: 'phong', x, y, fade: 1, cua: 0, ban: '' }); this.lam(p, 'nghi', DUNG, 1 + Math.random() * 3); }
  /** đổi việc, đổi hàng hình thì khung chạy lại từ đầu */
  private lam(p: Thu, v: Viec, hang: number, lau: number) { p.viec = v; p.het = this.t + lau; this.doi(p, hang); }
  private doi(p: Thu, hang: number) { if (p.hang !== hang) { p.hang = hang; p.ms = 0; } }
  private toi(p: Thu, x: number, roi: Viec, chay = false) { p.viec = 'di'; p.dich = x; p.roi = roi; p.v = chay ? VCHAY : VDI; this.doi(p, chay ? CHAY : DI); }
  private buoc(p: Thu, x: number, dt: number) { const d = x - p.x; if (Math.abs(d) < 1) { p.x = x; return true; } p.dir = d > 0 ? 1 : -1; p.x += Math.sign(d) * Math.min(Math.abs(d), p.v * dt); return Math.abs(x - p.x) < 1; }
  update(g: Game, dt0: number, hour: number, ags: Agent[], thay: (x: number, y: number) => boolean = () => true) {
    if (!(dt0 > 0) || !this.list.length) return; this.t += dt0; const troi = raining(g, tickDay(g.tick), hour) || dangNgap(g), khuya = hour >= 22 || hour < 6, chu = new Map(ags.map((a) => [a.id, a])), R = Math.random;
    for (const p of this.list) {
      const u = U(g, p.u), a = chu.get(p.ch); if (!u) continue;
      const X = unitX(u), Y = floorY(u.f) - 3, pl = planOf(u), lo = X + 12, hi = X + pl.wc - 13, giuong = X + pl.bed + 62 + (p.stt % 3) * 15, kep = (x: number) => Math.max(lo, Math.min(hi, x)), nha = 'phòng ' + p.u;
      // chủ về tới phòng thì chạy ra đón. Xét mỗi khung để không lỡ lúc mở cửa
      if (a) { if (a.mode === 'ngoai') p.xa = true; else if (p.xa && a.ph >= 2 && (a.next ?? a).where === nha && Math.abs(a.y - floorY(u.f)) < 24) { p.xa = false; if (p.o === 'phong' && p.viec !== 'cua') { p.v = VCHAY; this.lam(p, 'don', CHAY, 5); } } }
      let dt = dt0; if (!thay(p.x, p.y)) { p.no += dt0; if (p.no < .25) continue; dt = p.no; p.no = 0; } p.ms += dt * 1000; if (p.tim > 0) p.tim -= dt;
      if (p.viec === 'cua') { // xuống hoặc lên bằng cầu thang: khuất sau cửa đúng quãng thời gian leo tầng rồi mới hiện ra
        if (p.cua === 0) { p.fade -= dt * 3; if (p.fade <= 0) { p.fade = 0; p.cua = 1; p.cho = .6 + u.f * .5; } } else if (p.cua === 1) { p.cho -= dt; if (p.cho <= 0) { p.cua = 2; if (p.o === 'phong') { p.o = 'san'; p.x = CUASAN; p.y = SAN + (p.stt % 2) * 4; p.ve = this.t + 22 + R() * 22; } else { p.o = 'phong'; p.x = lo; p.y = Y; } p.dir = 1; this.doi(p, DUNG); } } else { p.fade += dt * 3; if (p.fade >= 1) { p.fade = 1; p.cua = 0; this.lam(p, 'nghi', DUNG, .3); } } continue; }
      if (p.viec === 'don') { const d = a && a.mode !== 'ngoai' ? kep(a.x + (p.x < a.x ? -14 : 14)) : p.x; if (this.buoc(p, d, dt) || this.t > p.het) { if (a) p.dir = a.x >= p.x ? 1 : -1; p.tim = VUILAU; this.lam(p, 'vui', VUI, VUILAU); } continue; }
      if (p.viec === 'choi') { const b = this.list.find((q) => q.id === p.ban); if (!b || b.ban !== p.id || b.viec !== 'choi' || b.o !== 'san' || troi || this.t > p.het) { p.ban = ''; p.nghiChoi = this.t + 18; this.lam(p, 'nghi', DUNG, 1); continue; } this.choi(p, b, dt, g); continue; }
      if (p.viec === 'di') { const ngu = p.roi === 'ngu'; if (!this.buoc(p, p.dich, dt)) { if (p.o === 'san' && troi && p.roi !== 'cua') this.toi(p, CUASAN, 'cua', true); continue; } if (p.roi === 'cua') { p.viec = 'cua'; p.cua = 0; this.doi(p, DUNG); } else this.lam(p, p.roi, ngu ? NGU : p.roi === 'an' ? AN : DUNG, ngu ? 9 + R() * 9 : p.roi === 'an' ? 4.8 : 1.5 + R() * 4); continue; }
      const toiNgu = khuya || a?.mode === 'nam';
      if (p.o === 'san') { if (troi || khuya || this.t > p.ve) { if (p.viec !== 'vui' || troi) this.toi(p, CUASAN, 'cua', troi); continue; }
        const b = this.t > p.nghiChoi && p.viec === 'nghi' && this.list.find((q) => q !== p && q.o === 'san' && q.viec === 'nghi' && !q.ban && this.t > q.nghiChoi); if (b) { for (const [q, r] of [[p, b], [b, p]] as const) { q.ban = r.id; q.nhip = 0; q.ve = Math.max(q.ve, this.t + 14); q.v = VCHAY; this.lam(q, 'choi', DUNG, 12); } continue; }
        if (this.t > p.het) { const L = SHAFT + 24, W = g.b.cols * RW - 60; this.toi(p, Math.max(L, Math.min(L + W, p.x + (R() - .4) * 220)), 'nghi', R() < .4); } continue; }
      if (p.viec === 'ngu' && toiNgu) { p.het = this.t + 2; continue; } if (this.t <= p.het && !(toiNgu && p.viec === 'nghi')) continue;
      if (toiNgu) { this.toi(p, kep(giuong), 'ngu'); continue; }
      const r = R(), san = this.list.filter((q) => q.o === 'san' || (q.viec === 'cua' && q.o === 'phong')).length, bua = (hour >= 6 && hour < 8) || (hour >= 11 && hour < 13) || (hour >= 17 && hour < 19);
      if (p.k && !troi && san < 5 && hour < 21 && r < (san ? .34 : .14)) this.toi(p, lo, 'cua'); else if (r > (bua ? .78 : .93)) this.toi(p, kep(X + pl.desk + 30 - p.stt * 16), 'an'); else if (r > .7) this.toi(p, kep(giuong), 'ngu'); else this.toi(p, lo + R() * (hi - lo), 'nghi', R() < .15);
    }
  }
  /** Hai con ở sân: chạy lại gần, mừng nhau, rượt một vòng rồi mừng lần nữa */
  private choi(p: Thu, b: Thu, dt: number, g: Game) {
    const dau = p.id < b.id, L = SHAFT + 24, H = L + g.b.cols * RW - 60, gan = Math.abs(p.x - b.x) < 19;
    if (p.nhip === 0 || p.nhip === 2) { if (p.nhip === 0 ? gan : dau ? Math.abs(p.x - p.dich) < 2 : gan && Math.abs(b.x - b.dich) < 2) { p.nhip++; p.dir = b.x >= p.x ? 1 : -1; p.cho = VUILAU * (p.nhip === 1 ? 1 : .7); this.doi(p, VUI); return; } const x = p.nhip === 2 && dau ? p.dich : b.x + (p.x < b.x ? -16 : 16); this.doi(p, CHAY); this.buoc(p, x, dt); return; }
    p.cho -= dt; if (p.cho > 0) return; if (p.nhip === 1) { p.nhip = 2; if (dau) { const s = p.x > (L + H) / 2 ? -1 : 1; p.dich = Math.max(L, Math.min(H, p.x + s * (70 + Math.random() * 70))); } return; } p.ban = ''; b.ban = ''; for (const q of [p, b]) { q.nghiChoi = this.t + 18; this.lam(q, 'nghi', DUNG, 1 + Math.random() * 2); }
  }
  ve2(x: Cx, vis: (a: number, b: number, w: number, h: number) => boolean) {
    x.imageSmoothingEnabled = false; for (const p of this.list) {
      if (p.fade <= 0 || !vis(p.x - 14, p.y - 26, 28, 28)) continue; x.globalAlpha = p.fade; const X = Math.round(p.x), Y = Math.round(p.y);
      const c = p.k ? hinh(p.k) : spr('turtle'); if (c) { const s = coOf(p.k); x.save(); x.translate(X, Y); if (p.dir < 0) x.scale(-1, 1); if (!p.k) x.drawImage(c, -c.width / 2, -c.height); else { const F = CF.frame, f = Math.floor(p.ms / CF.frameMs[p.hang]) % CF.columns; x.drawImage(c, f * F, p.hang * F, F, F, -CF.anchor[0] * s, -CF.anchor[1] * s, F * s, F * s); } x.restore(); }
      const tim = p.tim > 0 && mon('tim'); if (tim) { const q = 1 - p.tim / VUILAU; x.globalAlpha = Math.min(1, (1 - q) * 2.5); x.drawImage(tim, X - tim.width / 4, Y - 23 - q * 9, tim.width / 2, tim.height / 2); } x.globalAlpha = 1;
    }
  }
}
