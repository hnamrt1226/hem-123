import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { HH, Msg, Person, Unit } from '../core/types';
import { lookOf, portrait } from '../render/people';
import { slotIcon } from '../render/room';
import { mk, spr } from '../render/px';
import { draw, dynPic, parsePic } from '../render/minh';
import { NPC } from '../content/people';
import { EVM, type View } from '../core/story';
import { back, bump, clock, closeAll, S, useV } from './store';
import { datAm } from './am';
export function Pix({ c, z = 1, label = '' }: { c: HTMLCanvasElement | null; z?: number; label?: string }) { const r = useRef<HTMLCanvasElement>(null); useEffect(() => { const e = r.current; if (!e || !c) return; e.width = c.width; e.height = c.height; e.getContext('2d')!.drawImage(c, 0, 0); }, [c]); return <canvas ref={r} className="px" style={c && z !== 1 ? { width: c.width * z, height: c.height * z } : undefined} role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={!label} />; }
export const Face = ({ p, mood }: { p?: Person; mood?: number }) => <span className="por">{p && <Pix c={portrait(lookOf(p.id, p.look, { name: p.n, age: p.age, job: p.job }), mood === undefined ? '' : mood < 35 ? 'e7' : mood > 75 ? 'e5' : '')} />}</span>;
export const FaceN = ({ n, look }: { n: string; look: number }) => <span className="por"><Pix c={portrait(lookOf(n, look, { name: n }))} /></span>;
export const FaceH = ({ h, mood }: { h: HH; mood?: boolean }) => <Face p={S.g!.people[h.mem[0]]} mood={mood ? h.sat : undefined} />;
/** Đủ mặt mọi người trong phòng */
export const Faces = ({ h, mood }: { h: HH; mood?: boolean }) => <span className="fam" data-n={h.mem.length}>{h.mem.map((i) => <Face key={i} p={S.g!.people[i]} mood={mood ? h.sat : undefined} />)}</span>;
export const SlotIco = ({ u, s, t }: { u: Unit; s: string; t: number }) => <span className="ico"><Pix c={slotIcon(u, s, t)} /></span>;
export const Ico = ({ k }: { k: string }) => { const c = spr(k); return <span className="ico">{c && <Pix c={c} z={Math.min(1.6, 52 / Math.max(c.width, c.height))} />}</span>; };
/** Hình minh hoạ hai khung cho một chuyện. Vai A, B là khách thật, vai khác là người trong hẻm. */
export function Minh({ m, v }: { m: Msg; v: View }) {
  const g = S.g!, [f, setF] = useState(0), [cs] = useState(() => {
    const talk = v.lines.filter((l) => l.look >= 0).filter((l, i, L) => L.findIndex((x) => x.n === l.n) === i), who = m.data as Record<string, string> | undefined, p = (id?: string) => { const q = id ? g.people[id] : undefined; return q && lookOf(q.id, q.look, { name: q.n, age: q.age, job: q.job }); };
    const look = (r: string) => { if (NPC[r]) return lookOf(NPC[r].n, NPC[r].look, { name: NPC[r].n }); const h = r === 'A' || r === 'B' || r === 'X' ? p(r === 'A' ? who?.a : who?.b) ?? p(g.hhs[v.r?.[r] ?? '']?.mem[0]) ?? (r === 'A' ? p(g.hhs[m.ref]?.mem[who?.b ? 1 : 0]) : undefined) : undefined, l = talk[r === 'B' ? 1 : 0]; return h ?? (l ? lookOf(l.n, l.look, { name: l.n }) : lookOf('khach', 14)); };
    const P = parsePic(v.pic || dynPic(m.kind, EVM[m.ref]?.cat ?? '', talk.length)); return [0, 1].map((k) => { const [c, x] = mk(64, 64); draw(x, P, look, k); return c; }); });
  useEffect(() => { if (!S.opt.motion) return; const i = setInterval(() => setF((x) => 1 - x), 480); return () => clearInterval(i); }, []);
  return <div className="minh"><Pix c={cs[f]} z={2} label="Hình minh hoạ" /></div>;
}
export const Lv = ({ t, nx }: { t: number; nx?: boolean }) => <span className="lv" aria-label={`Cấp ${t} trên 5`}>{[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= t ? 'on' : nx && i === t + 1 ? 'nx' : ''} />)}</span>;
const P: Record<string, string> = { khoa: 'M3 7h10v7H3zM5 7V5a3 3 0 016 0v2', x: 'M3 3l10 10M13 3L3 13', back: 'M10 3L5 8l5 5', pause: 'M5 3v10M11 3v10', play: 'M5 3l8 5-8 5z', tua: 'M2 3l6 5-6 5zM8 3l5 5-5 5M14 3v10', nha: 'M2 14V7l6-5 6 5v7zM6 14v-4h4v4', nguoi: 'M8 8a3 3 0 100-6 3 3 0 000 6zM2 14c1-4 11-4 12 0', loa: 'M2 6h3l4-3v10l-4-3H2zM11 6c1.3 1 1.3 3 0 4M13 4c2.5 2 2.5 6 0 8', loatat: 'M2 6h3l4-3v10l-4-3H2zM11 6l4 4M15 6l-4 4', khu: 'M1 4l4-2 5 2 5-2v10l-5 2-5-2-4 2zM5 2v10M10 4v10', xay: 'M2 14h12M3 14V9h4v5M7 9V4h6v10', tien: 'M2 4h12v8H2zM8 6v4', tin: 'M2 3h12v8H8l-4 3v-3H2z', fit: 'M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4', eye: 'M1 8c3-5 11-5 14 0-3 5-11 5-14 0zM8 10a2 2 0 100-4 2 2 0 000 4', gear: 'M8 5.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.5 1.5M11.5 11.5L13 13M13 3l-1.5 1.5M4.5 11.5L3 13', up: 'M3 10l5-5 5 5', down: 'M3 6l5 5 5-5' };
export const I = ({ k, s = 20 }: { k: string; s?: number }) => <svg width={s} height={s} viewBox="0 0 16 16" fill={k === 'play' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={P[k]} /></svg>;
/** Nút loa nhỏ: chạm để tắt hoặc bật toàn bộ tiếng */
export const Loa = () => <button className="btn sq loa" aria-label={S.opt.tat ? 'Bật tiếng' : 'Tắt tiếng'} aria-pressed={S.opt.tat} onClick={() => { datAm({ tat: !S.opt.tat }); bump(); }}><I k={S.opt.tat ? 'loatat' : 'loa'} /></button>;
export function Sheet({ title, sub, children, foot, nho, nua, tin, moc }: { /** cả bảng lẫn thanh nút dưới không quá nửa màn hình */ nua?: boolean; /** khung cỡ cố định cho chuyện cần quyết */ tin?: boolean; /** đổi thì cuộn lại đầu */ moc?: unknown; title: ReactNode; sub?: ReactNode; children: ReactNode; foot?: ReactNode; nho?: boolean }) {
  useV(); const r = useRef<HTMLElement>(null), deep = S.stack.length > 1;
  useEffect(() => { const e = r.current!, f = () => { if (!S.scene) return; const side = matchMedia('(min-width:900px),(max-height:480px) and (orientation:landscape)').matches; S.scene.padR = side ? e.offsetWidth : 0; S.scene.padB = side ? S.scene.nav : e.offsetHeight + S.scene.nav; }; f(); const o = new ResizeObserver(f); o.observe(e); e.querySelector<HTMLElement>('.bd')?.focus({ preventScroll: true }); return () => { o.disconnect(); if (S.scene) { S.scene.padR = 0; S.scene.padB = S.scene.nav; } }; }, []);
  useEffect(() => { r.current?.querySelector('.bd')?.scrollTo(0, 0); }, [moc]);
  return <section className={nho ? 'sheet nho' : nua ? 'sheet nua' : tin ? 'sheet quyet' : 'sheet'} ref={r} role="dialog" aria-label={typeof title === 'string' ? title : 'Bảng'}><div className="hd">{deep && <button onClick={back} aria-label="Quay lại"><I k="back" /></button>}<div><h2>{title}</h2>{sub && <p>{sub}</p>}</div><button onClick={() => closeAll()} aria-label="Đóng"><I k="x" /></button></div><div className="bd" tabIndex={-1}>{children}</div>{foot && <div className="ft">{foot}</div>}</section>;
}
/** Việc đang thi công: còn bao nhiêu ngày */
export const Cong = ({ j }: { j: { n: string; left: number; days: number } }) => <div className="sec"><div className="row slim"><span className="g"><b>{j.n}</b></span><span className="r">còn {Math.max(1, j.left)} ngày</span></div><div className="bar"><i style={{ width: `${Math.round((1 - j.left / Math.max(1, j.days)) * 100)}%` }} /></div></div>;
export function Seg<T extends string | number>({ v, o, on, label }: { v: T; o: readonly (readonly [T, string])[]; on: (x: T) => void; label: string }) { return <div className="seg" role="group" aria-label={label}>{o.map(([k, n]) => <button key={k} aria-pressed={k === v} onClick={() => on(k)}>{n}</button>)}</div>; }
export const Lab = ({ n, children }: { n: string; children: ReactNode }) => <div className="lab"><span>{n}</span>{children}</div>;
export function Step({ v, on, d = 1e5, f, min = 0 }: { v: number; on: (x: number) => void; d?: number; f: (x: number) => string; min?: number }) { return <div className="step"><button className="btn sq" aria-label="Giảm" onClick={() => on(Math.max(min, v - d))}>−</button><output>{f(v)}</output><button className="btn sq" aria-label="Tăng" onClick={() => on(v + d)}>+</button></div>; }
export { clock };
