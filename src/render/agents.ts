/** Cư dân sinh hoạt: mỗi người chọn một việc hợp giờ, hợp đồ trong phòng, đi bộ tới đó rồi làm. Chỉ để ngắm, không đụng tới mô phỏng. */
import type { Game, HH, Person, Unit } from '../core/types';
import { SHIFT } from '../content/people';
import { DEC, FAC, HOBBY, ROOF } from '../content/house';
import { GIOMAI } from '../core/life';
import { conH, hasSys, living, U } from '../core/home';
import { tickDay } from '../core/cal';
import { raining } from '../core/weather';
import { hash } from '../core/rng';
import { ACT, lookOf, type Fit, type Look } from './people';
import { CAOGAC, GACX, PITCH, planOf, RW } from './room';
export const SHAFT = 56, unitX = (u: { c: number }) => SHAFT + u.c * RW, /** Tầng trệt là sảnh dịch vụ, dãy phòng bắt đầu từ trên sảnh */ floorY = (f: number) => -(f + 1) * PITCH;
/** Bếp chung là một phòng ở sát góc phải sảnh: rộng bao nhiêu, mép trái ở đâu */
export const BEPW = 132, bepX = (cols: number) => SHAFT + cols * RW + 2 - BEPW;
export interface Agent { id: string; h: string; u: string; p: Person; n: string; x: number; y: number; tx: number; act: string; lab: string; until: number; walk: number; dir: 1 | -1; mode: 'nha' | 'ngoai' | 'nam' | 'wc'; next: null | { x: number; y: number; act: string; mode: Agent['mode']; where: string; dur: number; /** việc ở trên gác */ gac?: boolean }; /** đang đứng trên gác, và leo được mấy phần */ tren?: boolean; leo?: number; fade: number; where: string; L: Look; fit: Fit; k: number; ph: 0 | 1 | 2 | 3; seed: number; blanket: string; /** thời gian dồn lại khi đứng ngoài khung nhìn */ no?: number }
const inR = (h: number, a: number, b: number) => (a < b ? h >= a && h < b : h >= a || h < b);
/** Giờ này người đó đang ngủ hay đang đi làm, đi học. Cứ theo ca làm nên lúc nào hỏi cũng ra một đáp án, không ai ở hai nơi */
export function banRon(p: Person, seed: number, D: number, h: number): '' | 'ngu' | 'lam' {
  const kid = p.age === 'kid', sh = SHIFT[p.shift] ?? SHIFT.d; if (p.shift === 'n' ? inR(h, 7, 14) : inR(h, kid ? 21 : 23, 6)) return 'ngu';
  return (D + 3) % 7 <= 4 && hash(seed, D) % 10 < 6 && p.shift !== 'f' && inR(h, sh.out, sh.back) ? 'lam' : '';
}
/** Chỗ không có mái, mưa thì không ai ngồi */
const TROI = ['sân', 'sân phơi', 'sân thượng'];
export class Agents {
  list: Agent[] = []; t = 0; /** chạy nhanh thì ở tiện ích ngắn lại, thấy người ra vào liên tục */ ngan = 1; private sig = '';
  sync(g: Game) {
    const L = living(g), sig = L.map((h) => h.id + h.mem.length + conH(g, h.id)?.u).join(); if (sig === this.sig) return; this.sig = sig; const old = new Map(this.list.map((a) => [a.id, a])); this.list = [];
    for (const h of L) { const c = conH(g, h.id)!, u = U(g, c.u); if (!u) continue; h.mem.forEach((m, k) => { const o = old.get(m); if (o && o.u === u.id) { this.list.push(o); return; } const p = g.people[m]; if (!p) return; const s = hash('ag', m), x = unitX(u) + 20 + (s % 90), y = floorY(u.f) - 9; this.list.push({ id: m, h: h.id, u: u.id, p, n: p.n, x, y, tx: x, act: 'nghi', lab: 'nghỉ một chút', until: this.t + (s % 5000) / 1000, walk: 0, dir: 1, mode: 'nha', next: null, fade: 1, where: 'phòng ' + u.id, L: this.look(p, 'home'), fit: 'home', k, ph: 3, seed: s, blanket: 'RBGPuYmC'[((hash('ph', u.id) & 0x7ffffff) >> 2) % 8] }); }); }
  }
  look(p: Person, fit: Fit) { return lookOf(p.id, p.look, { name: p.n, age: p.age, job: p.job, fit }); }
  private spot(g: Game, a: Agent, u: Unit, hour: number, h: HH): NonNullable<Agent['next']> {
    const X = unitX(u), y = floorY(u.f) - 9, p = planOf(u), t = (s: string) => u.fin[s]?.t ?? 0, r = () => Math.random(), cao = u.gac ? CAOGAC : 0, sh = SHIFT[a.p.shift] ?? SHIFT.d, kid = a.p.age === 'kid', D = tickDay(g.tick), ban = banRon(a.p, a.seed, D, hour), mua = raining(g, D, hour);
    const at = (x: number, act: string, dur = 9, dy = 0): NonNullable<Agent['next']> => ({ x: X + x, y: y + dy, act, mode: 'nha', where: 'phòng ' + u.id, dur });
    if (ban === 'ngu') return a.k > 1 ? { ...at((p.liv ?? p.bed + 40) + 34 + (a.k - 2) * 50, 'ngu', 4, 1), mode: 'nam' } : { ...at(p.bed + 28 + a.k * 5, 'ngu', 4, -3 - cao), mode: 'nam', gac: !!cao };
    if (ban === 'lam') return { x: SHAFT - 30, y: 100, act: 'dilam', mode: 'ngoai', where: kid || a.p.shift === 's' ? 'trường' : 'chỗ làm', dur: 4 };
    if (r() < .32 && hour > 6 && hour < 22) { const o: (() => NonNullable<Agent['next']>)[] = []; if (hasSys(g, 'maygiat')) o.push(() => ({ x: 262 + r() * 20, y: -10, act: 'giat', mode: 'nha', where: 'chỗ máy giặt', dur: 10 })); if (mua && hasSys(g, 'maygiat2')) o.push(o[o.length - 1], o[o.length - 1]); if (hasSys(g, 'bep1') && (inR(hour, 6, 8) || inR(hour, 10, 13) || inR(hour, 17, 21))) o.push(() => ({ x: bepX(g.b.cols) + 34 + r() * 66, y: -10, act: 'xaonau', mode: 'nha', where: 'bếp chung', dur: 10 })); if (hasSys(g, 'sanphoi') && !mua) o.push(() => ({ x: -150 + r() * 50, y: 18, act: 'phoido', mode: 'nha', where: 'sân phơi', dur: 10 })); o.push(() => ({ x: 120 + r() * 50, y: 58, act: 'nhanhang', mode: 'nha', where: 'khu nhận hàng', dur: 6 })); o.push(() => { const i = Math.floor(r() * 3); return { x: 402 + i * 18, y: -12, act: ['dtngoi', 'docsach', 'ngoichoi'][i], mode: 'nha', where: 'sảnh', dur: 9 }; }); for (const f of g.b.units) if (f.st === 'fac') o.push(() => { const l = FAC[f.k].lay, q = l[Math.floor(r() * l.length)]; return { x: unitX(f) + Math.min(170, q[1] * 1.5 + 18), y: floorY(f.f) - 7, act: FAC[f.k].act, mode: 'nha', where: FAC[f.k].n.toLowerCase(), dur: 12 }; }); for (const q of g.b.roof) if (!GIOMAI[q.id] && !mua) o.push(() => ({ x: SHAFT + q.c * RW + 30 + r() * (ROOF[q.id].w * RW - 60), y: floorY(g.b.floors) - 3, act: ROOF[q.id].act, mode: 'nha', where: 'sân thượng', dur: 13 })); const ds = g.b.dec.filter((d) => DEC[d]?.at !== 'sanh'); if (ds.length && !mua) o.push(() => { const i = Math.floor(r() * ds.length); return { x: decX(g, ds[i]) + 18, y: 46 + r() * 8, act: DEC[ds[i]].act, mode: 'nha', where: 'sân', dur: 10 }; }); if (!mua) o.push(() => ({ x: SHAFT + r() * g.b.cols * RW, y: 50 + r() * 8, act: ['noi', 'dt', 'honggio', 'uongcafe'][Math.floor(r() * 4)], mode: 'nha', where: 'sân', dur: 9 })); return o[Math.floor(r() * o.length)](); }
    const c: NonNullable<Agent['next']>[] = [], bed = p.bed + 24 + a.k * 14, desk = p.desk + 20; if (cao) c.push({ ...at(p.bed + 20 + a.k * 14, r() < .5 ? 'docsach' : 'dtngoi', 11, -cao), gac: true }, at(p.bed + 14 + a.k * 18, a.k ? 'noi' : 'ngoichoi', 11, 2), at(p.bed + 32, 'dtngoi', 9, 2)); c.push(cao ? { ...at(p.bed + 14 + a.k * 14, 'dt', 9, -cao), gac: true } : at(bed, 'dt', 10, -8), at(p.bed + 66, 'cuaso', 7), at(p.ward - 4, 'quet', 7)); if (r() < .3) c.push({ ...at(p.wc + 24, 'wc', 4), mode: 'wc' }); if (t('ward')) c.push(at(p.ward + 14, t('ward') > 3 ? 'soiguong' : 'gapdo', 6)); if (t('desk')) { c.push(at(desk, a.p.shift === 's' ? 'hocbai' : a.p.shift === 'f' || h.own.includes('pc') ? 'gophim' : 'docsach', 13, 4), at(desk, 'an', 8, 4)); } const hb = HOBBY[h.hobby]?.act; if (hb && ACT[hb]) c.push(at(desk - 22, hb, 12, 2), at(desk - 22, hb, 12, 2)); if (h.pet) c.push(at(p.wc - 40, 'vuotve', 8)); if (h.sat < 32) c.push(at(p.bed + 66, 'buon', 8)); else if (h.sat > 78) c.push(at(p.bed + 70, 'cuoi', 5));
    if (p.liv) { const lv = t('living'); c.push(at(p.liv + 14 + a.k * 17, lv >= 3 ? 'xemtv' : 'nghi', 13, -1), at(p.liv + 14 + a.k * 17, 'dt', 10, -1), at(p.liv + 20 + a.k * 20, 'noi', 8)); const cook = inR(hour, 10, 13) || inR(hour, 17, 20); for (let i = 0; i < (cook ? 3 : 1); i++) c.push(at(p.kit! + 34, 'xaonau', 10)); c.push(at(p.kit! + 50, 'giat', 5)); if (t('kit') >= 4) c.push(at(p.kit! + 18 + a.k * 22, 'an', 9, 5)); }
    return c[Math.floor(r() * c.length)];
  }
  /** Hai người không đứng chung một chỗ. Việc gắn với ghế, giường, bếp thì đổi việc khác, còn đứng thường thì nhích qua. */
  private free(g: Game, a: Agent, u: Unit, hour: number, h: HH): NonNullable<Agent['next']> {
    const ket = (n: NonNullable<Agent['next']>) => n.mode === 'nha' && this.list.some((b) => { if (b === a) return false; const q = b.next ?? b; return q.mode === 'nha' && Math.abs(q.x - n.x) < 17 && Math.abs(q.y - n.y) < 12; }) || (n.mode === 'wc' && this.list.some((b) => b !== a && b.u === a.u && (b.next ?? b).mode === 'wc'));
    let n = this.spot(g, a, u, hour, h); for (let i = 0; i < 7 && ket(n); i++) n = this.spot(g, a, u, hour, h); if (!ket(n)) return n;
    const X = unitX(u), W = u.w * RW; for (let i = 0; i < 9; i++) { const q = { x: X + 34 + ((a.seed + i * 19) % (W - 70)), y: floorY(u.f) - 6, act: i % 2 ? 'nghi' : 'noi', mode: 'nha' as const, where: 'phòng ' + u.id, dur: 6 }; if (!ket(q)) return q; } return n;
  }
  update(g: Game, dt0: number, hour: number, thay: (a: Agent) => boolean = () => true) {
    this.t += dt0; for (const a of this.list) { let dt = dt0; if (!thay(a)) { a.no = (a.no ?? 0) + dt0; if (a.no < .25) continue; dt = a.no; a.no = 0; } const u = U(g, a.u), h = g.hhs[a.h]; if (!u || !h) continue;
      const arrive = (n: NonNullable<Agent['next']>) => { a.act = n.act; a.mode = n.mode; a.where = n.where; a.lab = n.act === 'dilam' ? (n.where === 'trường' ? 'đi học' : 'đi làm') : ACT[n.act]?.n ?? 'nghỉ một chút'; a.until = this.t + n.dur * (.75 + Math.random() * .6) * (n.where.startsWith('phòng ') || n.mode !== 'nha' ? 1 : this.ngan); a.next = null; const f: Fit = n.mode === 'nam' ? 'sleep' : n.where.startsWith('phòng ' + a.u) ? 'home' : 'out'; if (f !== a.fit) { a.fit = f; a.L = this.look(a.p, f); } };
      // đi: 0 ra cửa, 1 mờ dần, 2 hiện ra ở nơi mới, 3 đi tới chỗ làm việc
      const step = (T: number) => { const dx = T - a.x; if (Math.abs(dx) < 1.5) { a.x = T; a.walk = 0; return true; } a.dir = dx > 0 ? 1 : -1; a.x += Math.sign(dx) * Math.min(Math.abs(dx), 30 * dt); a.walk += dt; return false; };
      // leo gác: đi tới chân thang, lên hoặc xuống từng bậc, mặt quay vào thang
      const len = (muon: boolean) => { if (!!a.tren === muon) return true; if (!u.gac) { a.tren = false; a.leo = undefined; return true; } const X = unitX(u), [d, t] = GACX; if (a.leo === undefined) { if (!step(X + (a.tren ? t : d))) return false; a.leo = 0; } a.leo += dt / 1.5; const q = Math.min(1, a.leo), k = muon ? q : 1 - q; a.x = X + d + (t - d) * k; a.y = floorY(u.f) - 9 - CAOGAC * k; a.dir = -1; a.walk += dt; if (q < 1) return false; a.tren = muon; a.leo = undefined; a.walk = 0; return true; };
      if (a.next) { const n = a.next, inRoom = n.where === 'phòng ' + a.u, door = unitX(u) + 8;
        if (a.ph === 0) { if (!len(false) || !step(a.tx)) continue;  a.ph = 1; a.fade = 1; }
        else if (a.ph === 1) { a.fade -= dt * 1.8; if (a.fade <= 0) { a.fade = 0; if (n.mode === 'ngoai') { a.fade = 1; arrive(n); } else { a.x = inRoom ? door : n.where === 'sân' ? SHAFT + 16 : Math.max(SHAFT + Math.floor((n.x - SHAFT) / RW) * RW + 8, n.x - 22); a.y = n.y; a.mode = 'nha'; a.ph = 2; const f: Fit = inRoom ? 'home' : 'out'; if (f !== a.fit) { a.fit = f; a.L = this.look(a.p, f); } } } }
        else if (a.ph === 2) { a.fade += dt * 1.8; if (a.fade >= 1) { a.fade = 1; a.ph = 3; } }
        else if (a.ph === 3) { if (!len(!!n.gac && inRoom)) continue; a.y += (n.y - a.y) * Math.min(1, dt * 3); if (step(n.x)) { a.y = n.y; arrive(n); } } continue; }
      if (!a.next && a.until > this.t) { const D = tickDay(g.tick), ban = banRon(a.p, a.seed, D, hour); if ((ban === 'ngu') !== (a.mode === 'nam') || (ban === 'lam') !== (a.mode === 'ngoai') || (TROI.includes(a.where) && raining(g, D, hour))) a.until = this.t - .01; }
      if (this.t > a.until) { const n = this.free(g, a, u, hour, h); if (n.act === a.act && Math.abs(n.x - a.x) < 4 && a.mode === n.mode) { a.until = this.t + n.dur; continue; } const room = 'phòng ' + a.u, same = a.where === n.where && a.mode !== 'ngoai'; a.next = n; a.walk = 0; a.ph = same ? 3 : a.mode === 'ngoai' ? 1 : 0; if (a.mode === 'ngoai') a.fade = .01; a.tx = a.where === room ? unitX(u) + 8 : a.where === 'sân' ? SHAFT + 16 : a.x - 20; if (a.mode === 'nam' || a.mode === 'wc') { a.mode = 'nha'; a.y = floorY(u.f) - 9 - (a.tren ? CAOGAC : 0); } } }
  }
}
export function decX(g: Game, id: string) { const L = g.b.dec.filter((d) => DEC[d]?.at === 'san'), W = SHAFT + g.b.cols * RW, i = L.indexOf(id); if (i < 0) return SHAFT + 30 + (hash(id) % (g.b.cols * RW - 90)); const free = [[-150, 130], [W + 16, 170]], n = 4; return i < n * 2 ? free[i % 2][0] + Math.floor(i / 2) * 42 : 90 + ((i - n * 2) * 74) % (W - 160); }
