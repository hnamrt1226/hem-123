import { appendFileSync } from 'node:fs';
import { expect } from 'vitest';
import { avgSat, newGame, runDays } from '../src/core/engine';
import { missing, negotiate } from '../src/core/guest';
import { conOf, homes, living, market, residents, U, vacant } from '../src/core/home';
import { collectReady, reconcile, today } from '../src/core/money';
import { buyUp, upgrades, acceptSign, acceptStall, buildFloor, buildSys, buySlot, fixLeak, floorQuote, slotCost, slotBlock, slotGain, sysBlock } from '../src/core/estate';
import { decide, view, ARC } from '../src/core/story';
import { SLOTS, SYS } from '../src/content/house';
import { suaHet } from '../src/core/hong';
import { EXT, extCost, takeExt } from '../src/core/life';
import { rint, rnd } from '../src/core/rng';
import type { Game } from '../src/core/types';
export type Plan = 'hien' | 'xay' | 'lieu' | 'cao';
/** Ba kiểu chơi: hiền (giữ người, xây chậm), xây (dồn tiền lên tầng), liều (chọn ngẫu nhiên, giá cao, không cọc) */
export function play(seed: number, plan: Plan, years: number, log = false) {
  const g = newGame({ seed }), marks: Record<number, string> = {}, seen = { min: 1e12, vacDays: 0, homeDays: 0 }; g.pol.dep = plan === 'lieu' ? 0 : 1; g.pol.term = plan === 'lieu' ? 0 : 6;
  runDays(g, Math.round(365.25 * years), (g) => {
    const d = today(g), day = d - g.flags.start; collectReady(g); seen.min = Math.min(seen.min, g.cash); seen.vacDays += vacant(g).length; seen.homeDays += homes(g).length;
    for (const m of [...g.msgs]) if (!m.done) { const v = view(g, m); if (!v) continue; const ok = v.ch.map((c, i) => (c.ok ? i : -1)).filter((i) => i >= 0); if (ok.length) decide(g, m.id, plan === 'hien' ? ok[0] : ok[rint(ok.length, seed, plan, m.id)]); }
    for (const x of [...g.guests]) { if (!g.guests.includes(x) || conOf(g, x.unit)) continue; if (x.neg.st === 'moi') negotiate(g, x, { a: 'xem' }); for (let k = 0; k < 4 && g.guests.includes(x) && (x.neg.st === 'ban' || x.neg.st === 'chot'); k++) negotiate(g, x, plan === 'cao' && k < 2 ? { a: 'gia', price: Math.max(x.neg.offer, market(g, U(g, x.unit)!)) * 1.18 } : plan === 'cao' && x.neg.offer < market(g, U(g, x.unit)!) * 1.1 ? { a: 'tuchoi' } : plan === 'lieu' && k < 2 ? { a: 'giu' } : { a: 'dongy' }); }
    const leak = g.b.units.find((u) => u.st === 'leak'); if (leak) fixLeak(g, leak);
    const res = plan === 'hien' ? 11e6 : plan === 'xay' ? 9e6 : 5e6;
    for (const u of homes(g)) if (g.cash > res) suaHet(g, u.id);
    for (const o of [...g.offers]) if (o.kind === 'stall') acceptStall(g, o, 'fix', o.price, false); else acceptSign(g, o, { price: o.price, lit: !!o.lit, off: 22 });
    const danh = floorQuote(g, 'coban'), cat = plan !== 'lieu' && day > 100 && !danh.no && vacant(g).length === 0 && g.cash > danh.cost * .3; // đang để dành xây tầng thì chưa mua đồ
    if (day % 6 === 0 && plan !== 'lieu' && !cat) { let best: { u: string; s: string; t: number; v: number } | null = null; for (const u of homes(g)) for (const s of SLOTS) { const t = (u.fin[s.id]?.t ?? 0) + 1; if (slotBlock(g, u, s.id, t)) continue; const c = slotCost(u, s.id, t); if (g.cash < c + res * 2 || t > (plan === 'hien' ? 4 : 3)) continue; const v = slotGain(g, u, s.id, t) / c * (conOf(g, u.id) ? .5 : 1); if (!best || v > best.v) best = { u: u.id, s: s.id, t, v }; } if (best && best.v > .008) buySlot(g, U(g, best.u)!, best.s, best.t); }
    if (day % 5 === 0) { const s = SYS.find((s) => !sysBlock(g, s.id) && g.cash > s.cost + res * 2 && ['thoatnuoc', 'mang2', 'thangmay1', 'thangmay2', 'pccc', 'baixe1', 'baixe2', 'bientap'].includes(s.id)); if (s) buildSys(g, s.id); }
    if (day % 5 === 2 && plan === 'xay' && !cat) { const x = upgrades(g).find((x) => g.cash > x.cost + res * 2 && (x.month ? x.cost / x.month < 45 : g.b.floors > 4)); if (x) buyUp(g, x); }
    if (day % 30 === 3 && plan !== 'lieu' && g.b.floors >= 4) for (let i = 0; i < EXT.length; i++) { const e = g.ext.find((x) => x.id === String(i)); if (!e && g.cash > EXT[i].up + res * 4) { takeExt(g, i, false); break; } if (e && !e.own && g.b.floors >= 8 && g.cash > extCost(g, i) + res * 4) { takeExt(g, i, true); break; } }
    const q = floorQuote(g, rnd(seed, 'fl', g.b.floors) < .3 ? 'canho' : 'coban'), full = vacant(g).length <= homes(g).length * .15; if (!q.no && full && g.cash > q.cost + res * (plan === 'hien' ? 1.6 : 1)) buildFloor(g, rnd(seed, 'fl', g.b.floors) < .3 ? 'canho' : 'coban');
    for (const y of [1, 2, 3, 5, 10]) if (day === Math.floor(y * 365)) { marks[y] = `năm ${y}: ${(g.cash / 1e6).toFixed(0)}tr, ${g.b.floors} tầng, ${living(g).length}/${homes(g).length} phòng, ${residents(g)} người, vui ${avgSat(g).toFixed(0)}, tiếng ${g.rep.toFixed(0)}, ký ${g.stats.signed} đi ${g.stats.left} mất cọc ${g.stats.forfeit} khất ${g.stats.defer}, chuyện ${Object.keys(g.done).length} (đại ${Object.keys(g.done).filter((x) => ARC[x]?.kind === 'dai').length})`; }
  });
  const r = { g, marks, occ: 1 - seen.vacDays / seen.homeDays, min: seen.min, big: Object.keys(g.done).filter((x) => ARC[x]?.kind === 'dai'), size: JSON.stringify(g).length };
  if (log && process.env.SIMLOG) appendFileSync(process.env.SIMLOG, `[${plan} · hạt ${seed}] lấp ${(r.occ * 100).toFixed(0)}% thấp nhất ${(r.min / 1e6).toFixed(1)}tr lưu ${(r.size / 1024).toFixed(0)}KB\n` + Object.values(marks).join('\n') + '\n' + r.big.join(',') + '\n\n');
  return r;
}
export function sane(g: Game) {
  expect(reconcile(g)).toEqual({ cash: 0, esc: 0 }); expect(Number.isFinite(g.cash)).toBe(true); expect(g.esc).toBe(g.con.filter((c) => c.st === 'active').reduce((s, c) => s + c.dep, 0));
  const act = g.con.filter((c) => c.st === 'active'); expect(new Set(act.map((c) => c.u)).size).toBe(act.length); expect(new Set(g.inv.map((v) => v.key)).size).toBe(g.inv.length); for (const c of act) expect(U(g, c.u)?.st).toBe('home'); void missing;
}
