import { expect, it } from 'vitest';
import { newGame, runDays } from '../src/core/engine';
import { appraise, canBep, negotiate, newGuest } from '../src/core/guest';
import { bust, conH, ganh, homes, living, market, mood, U } from '../src/core/home';
import { song, nhiet, nhietTroi } from '../src/core/song';
import { banRon } from '../src/render/agents';
import { tickDay, tickMin } from '../src/core/cal';
import { HONGM } from '../src/content/hong';
it('máy giặt phục vụ 4 người và 40 người cho mức hài lòng khác nhau', () => {
  const g = newGame({ seed: 5 }), h = living(g)[0], c = conH(g, h.id)!, u = U(g, c.u)!; g.b.sys.maygiat = { d: 0 } as never; bust(); const it = mood(g, h, c).s, lv = song(g, u).find((x) => x.id === 'giat')!; expect(lv.lv).toBeGreaterThanOrEqual(0);
  const k = living(g)[1]; while (k.mem.length < 38) k.mem.push(k.mem[0]); bust(); const q = song(g, u).find((x) => x.id === 'giat')!; expect(q.lv).toBe(-1); expect(q.fix).toBeTruthy(); expect(mood(g, h, c).s).toBeLessThan(it); expect(ganh(g, 14)).toBeLessThan(.5);
});
it('tầng trệt không than thang máy, không có xe thì không bị trừ vì bãi đầy, máy lạnh thì trưa vẫn mát', () => {
  const g = newGame({ seed: 5 }), h = living(g)[0], c = conH(g, h.id)!, u = U(g, c.u)!; g.b.floors = 10; bust(); expect(u.f).toBe(0); expect(song(g, u).some((x) => x.id === 'leo')).toBe(false); h.bikes = 0; living(g)[1].bikes = 40; bust(); expect(mood(g, h, c).parts.some((p) => p[0].includes('d_xe'))).toBe(false); while (nhietTroi(g) < 34) g.tick += 144 * 10; bust(); u.fin.cool = { t: 1, w: 0 }; const quat = nhiet(g, u); u.fin.cool = { t: 3, w: 0 }; expect(nhiet(g, u)).toBeLessThanOrEqual(28); expect(nhiet(g, u)).toBeLessThan(quat);
});
it('khách xem phòng tầng cao chưa có thang máy thì trả thấp hơn và ghi rõ lý do', () => {
  const g = newGame({ seed: 5 }), u = homes(g).find((q) => q.id === '103')!, x = newGuest(g, u, 'cao'); x.must = ''; x.need = {}; const a = appraise(g, x, u); u.f = 8; g.b.floors = 10; bust(); const b = appraise(g, x, u); expect(b.value).toBeLessThan(a.value); expect(b.dislikes.some((d) => /thang máy/.test(d.t) && d.a > 0)).toBe(true);
});
it('cọc càng ít thì khách càng dễ chịu giá cao', () => {
  const ky = [0, 0, 0]; for (let s = 1; s <= 120; s++) for (const dep of [0, 1, 2] as const) { const g = newGame({ seed: s }), x = g.guests[0]; x.depMax = 2; negotiate(g, x, { a: 'xem' }); x.neg.dep = dep; if (negotiate(g, x, { a: 'gia', price: market(g, U(g, x.unit)!) * 1.02 })) ky[dep]++; } expect(ky[0]).toBeGreaterThan(ky[1]); expect(ky[1]).toBeGreaterThan(ky[2]);
});
it('khách trả giá hay từ chối đều có lý do, giá khách trả không tụt dần', () => {
  for (let s = 1; s <= 150; s++) { const g = newGame({ seed: s }), x = g.guests[s % 3]; negotiate(g, x, { a: 'xem' }); let cu = 0; for (let k = 0; k < 4 && x.neg.st === 'ban'; k++) { const m = market(g, U(g, x.unit)!); if (negotiate(g, x, { a: 'gia', price: m * (1.3 - k * .05) })) break; if ((x.neg.st as string) === 'thoi') { expect(x.neg.vi).toBeTruthy(); break; } if (x.neg.move === 'giam') { expect(x.neg.offer).toBeGreaterThanOrEqual(cu); cu = x.neg.offer; } } }
});
it('người mê nấu ăn thì nhu cầu đầu tiên liên quan tới bếp, không phải bàn ghế với giường', () => {
  let n = 0; for (let i = 0; i < 400; i++) { const g = newGame({ seed: 7 }), u = homes(g)[2], x = newGuest(g, u, 'bep' + i), h = g.hhs[x.h]; if (h.hobby !== 'bep') continue; n++; expect(canBep(g, h, u)).toBe(0); u.k = 'canho'; expect(canBep(g, h, u)).toBeUndefined(); const y = newGuest(g, u, 'bep' + i); if (g.hhs[y.h].hobby === 'bep') expect(Object.keys(y.need)[0]).toBe('kit'); } expect(n).toBeGreaterThan(5);
});
it('chưa xây gì thì không có tiền tiện ích và không hỏng món chưa có', () => {
  for (const s of [3, 8]) { const g = newGame({ seed: s }); let hong = 0; const CO: Record<string, string> = { c_maygiat: 'maygiat', c_phoi: 'sanphoi', c_bom: 'bomtang', c_denhl: 'hanhlang', c_thangmay: 'thangmay1', c_wifi: 'router', c_router: 'router', c_camhu: 'camera', c_bonro: 'bonnuoc', c_maixe: 'baixe1' }; runDays(g, 240, (q) => { for (const x of q.hong ?? []) { hong++; if (CO[x.k]) expect(q.b.sys[CO[x.k]], x.k).toBeTruthy(); } }); expect(hong).toBeGreaterThan(0); expect(g.led.filter((l) => /giặt|sạc|massage|thang máy|máy nước|gắp thú/i.test(l.note) && l.a > 0)).toEqual([]); expect(HONGM.c_phoi).toBeTruthy(); }
});
it('mỗi lúc một người chỉ ở một nơi: ngủ, đi làm hoặc rảnh', () => {
  const g = newGame({ seed: 5 }), p = g.people[living(g)[0].mem[0]]; const C = { ngu: 0, lam: 0, '': 0 }; for (let t = g.tick; t < g.tick + 144 * 14; t++) { C[banRon(p, 77, tickDay(t), tickMin(t) / 60)]++; } expect(C.ngu).toBeGreaterThan(300); expect(C.lam + C['']).toBeGreaterThan(300);
});
