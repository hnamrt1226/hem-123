import { useSyncExternalStore } from 'react';
import type { Game } from '../core/types';
import { Clock } from '../core/clock';
import { tick } from '../core/engine';
import { save, snap } from '../core/save';
import { tickDay, ym } from '../core/cal';
import type { Scene } from '../render/scene';
export type Sheet = { t: string; id?: string; s?: string; x?: any };
export const S = { g: null as Game | null, slot: 1, run: 0, scene: null as Scene | null, stack: [] as Sheet[], tab: 'nha', pop: '', popN: 0, note: '', seen: new Set<string>(), lost: false, err: '', opt: { gfx: 2, motion: !matchMedia('(prefers-reduced-motion: reduce)').matches, stop: true } };
try { Object.assign(S.opt, JSON.parse(localStorage.getItem('hem123.opt') ?? '{}')); } catch { /* bỏ qua */ }
let v = 0; const L = new Set<() => void>(); export const bump = () => { v++; for (const f of L) f(); };
export const useV = () => useSyncExternalStore((f) => { L.add(f); return () => L.delete(f); }, () => v);
let cashWas = 0; export const clock = new Clock(() => { if (S.g) tick(S.g); });
export const track = () => { const g = S.g!; if (g.cash !== cashWas) { const d = g.cash - cashWas; cashWas = g.cash; return d; } return 0; };
export const resetTrack = () => { cashWas = S.g?.cash ?? 0; };
export const pop = (s: string) => { S.pop = s; S.popN++; bump(); };
export function open(s: Sheet, reset = false) { if (!S.stack.length) clock.hold('sheet'); if (reset) S.stack = [s]; else S.stack.push(s); bump(); }
export function back() { S.stack.pop(); if (S.scene) S.scene.preview = null; if (!S.stack.length) closeAll(true); bump(); }
export function closeAll(done = false) { if (S.stack.length || done) clock.release('sheet'); S.stack = []; S.tab = 'nha'; if (S.scene) { S.scene.sel = ''; S.scene.preview = null; } bump(); }
let cur: Promise<void> | null = null, again = false, snapped = '';
/** Lưu ván. Gọi dồn thì lưu thêm một lần sau cùng, không bỏ sót. Qua tháng mới thì tự sao lưu. */
export function persist(): Promise<void> {
  if (!S.g || S.lost) return Promise.resolve(); if (cur) { again = true; return cur; }
  cur = (async () => { do { again = false; const g = S.g; if (!g) break; const n = S.slot, r = await save(n, g), e = r === 'full' ? 'Máy hết chỗ lưu. Hãy tải bản lưu về máy.' : r === 'err' ? 'Chưa lưu được. Hãy tải bản lưu về máy.' : ''; if (e !== S.err) { S.err = e; bump(); } const m = ym(tickDay(g.tick)), id = `${n}|${S.run}|`; if (!e && snapped !== id + m) { const first = !snapped.startsWith(id); snapped = id + m; await snap(n, 'auto', m, first); } } while (again); })().finally(() => { cur = null; });
  return cur;
}
export const setOpt = (o: Partial<typeof S.opt>) => { Object.assign(S.opt, o); try { localStorage.setItem('hem123.opt', JSON.stringify(S.opt)); } catch { /* chế độ riêng tư */ } if (S.scene) { S.scene.gfx = S.opt.gfx as 0 | 1 | 2; S.scene.motion = S.opt.motion; S.scene.resize(); } bump(); };
