import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { play } from './bot';
import { EVENTS, EVM } from '../src/core/story';
import { PICB, PICE, okProp, parsePic, mon } from '../src/render/minh';
import { POSE } from '../src/render/people';
import { NPC } from '../src/content/people';
import { soc, socialDay, known, links } from '../src/core/soc';
import { join } from '../src/core/don';
import { reconcile, today } from '../src/core/money';
import { living, U, conH, mood, satMonth } from '../src/core/home';
it('đủ 50 chuyện mới, 35 chuyện quan hệ, chuyện nào cũng có hình và hậu quả', () => {
  for (let i = 121; i <= 170; i++) expect(EVM['v' + i], 'v' + i).toBeTruthy();
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 19, 20]) expect(EVM['R' + String(n).padStart(2, '0')], 'R' + n).toBeTruthy(); for (let n = 1; n <= 15; n++) if (n !== 13) expect(EVM['H' + String(n).padStart(2, '0')], 'H' + n).toBeTruthy();
  for (const e of EVENTS) { for (const c of e.ch) { expect(c.fx, `${e.id} ${c.t}`).not.toBe(''); for (const a of c.alt ?? []) expect(a.fx, `${e.id} nhánh ${c.t}`).not.toBe(''); } if (!e.pic) continue;
    const P = parsePic(e.pic); expect(PICB, e.id).toContain(P.bg); for (const w of P.who) { expect(['A', 'B', 'X'].includes(w.r) || !!NPC[w.r], `${e.id} vai ${w.r}`).toBe(true); expect(e.pic, e.id).toContain(`${w.r}:${w.pose}`); expect(w.pose in POSE, w.pose).toBe(true); } for (const q of P.pr) expect(okProp(q.k), `${e.id} món ${q.k}`).toBe(true); for (const x of P.fx) expect(PICE, e.id).toContain(x); }
  expect(EVENTS.filter((e) => /^(v1|[RH]\d)/.test(e.id)).every((e) => e.pic)).toBe(true); void mon;
});
it('trước khi bấm chỉ thấy giá, không lộ hậu quả', () => { const s = readFileSync('src/core/story.ts', 'utf8'); expect(s).toContain("hint: price(cost)"); });
it('ba năm: quan hệ đúng luật, lưu rồi mở lại không đổi, dọn về chung đúng tiền cọc', () => {
  const g = play(7, 'hien', 3).g, P = Object.values(soc(g).p); expect(P.length).toBeGreaterThan(20);
  for (const x of P) { const a = g.people[x.a], b = g.people[x.b]; if (x.tinh) { expect(a.age).not.toBe('kid'); expect(b.age).not.toBe('kid'); expect(x.tg.includes('ruot')).toBe(x.tinh === 'cuoi' && x.tg.includes('ruot')); } } 
  expect(P.filter((x) => x.fr <= 2).length / P.length).toBeGreaterThan(.3);
  const h2 = JSON.parse(JSON.stringify(g)); socialDay(g); socialDay(h2); expect(JSON.stringify(h2.soc)).toBe(JSON.stringify(g.soc));
  for (const h of living(g)) for (const k of known(g, h)) expect(links(k.P, k.me).length).toBeGreaterThan(0); expect(reconcile(g)).toEqual({ cash: 0, esc: 0 });
  const S = living(g).filter((h) => h.mem.length === 1 && g.people[h.mem[0]].age !== 'kid' && !conH(g, h.id)!.leave); if (S.length > 1) { const u = U(g, conH(g, S[0].id)!.u)!; join(g, S[0], S[1], false, { u, rent: conH(g, S[0].id)!.rent }); expect(reconcile(g)).toEqual({ cash: 0, esc: 0 }); } void today;
}, 60000);

it('điểm hài lòng tháng này: các lý do cộng lại đúng bằng mức khách tiến tới', () => {
  const g = play(42, 'xay', 1).g; for (const h of living(g)) { const c = conH(g, h.id)!, M = mood(g, h, c), sum = 60.2 + M.parts.reduce((s, x) => s + x[1], 0); if (M.s > 0 && M.s < 100) expect(Math.abs(sum - M.s)).toBeLessThan(.01); const m = satMonth(g, h, c); expect(m.d).toBe(m.end - m.from); expect(m.up.every((x) => x[1] > 0) && m.down.every((x) => x[1] < 0)).toBe(true); }
}, 60000);
it('bản lưu cũ chưa có quan hệ vẫn mở được, đôi đang yêu không bị mất', () => {
  const g = play(7, 'hien', 1).g, L = living(g).filter((h) => g.people[h.mem[0]].age !== 'kid'); for (const h of L) { h.rel = {}; h.s0 = undefined; } g.soc = undefined; const [a, b] = L; a.rel[b.id] = b.rel[a.id] = 80; a.tags.push('yeu:' + b.id); b.tags.push('yeu:' + a.id);
  const h2 = JSON.parse(JSON.stringify(g)); expect(Object.values(soc(h2).p).some((p) => p.tinh === 'yeu' && [p.a, p.b].includes(a.mem[0]) && [p.a, p.b].includes(b.mem[0]))).toBe(true); const c = conH(h2, a.id)!; expect(Number.isFinite(satMonth(h2, h2.hhs[a.id], c).d)).toBe(true);
}, 60000);
