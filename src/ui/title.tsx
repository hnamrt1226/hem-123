import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Game } from '../core/types';
import { fmtDay } from '../core/cal';
import { newGame } from '../core/engine';
import { short } from '../core/money';
import { erase, importText, load, readSnap, slots, slotText, snap, snaps, type Slot, type Snap } from '../core/save';
import { mk } from '../render/px';
import { you } from '../render/intro';
import { person } from '../render/people';
import { clean, HOUSES, MAXH, MAXN, NAMES } from '../core/me';
import { I, Loa, Pix, Sheet } from './bits';
import { startGame } from './panels';
import { back, persist, S } from './store';
const ago = (at: number) => { const m = Math.max(0, Math.round((Date.now() - at) / 60000)); return m < 1 ? 'vừa xong' : m < 60 ? `${m} phút trước` : m < 1440 ? `${Math.floor(m / 60)} giờ trước` : `${Math.floor(m / 1440)} ngày trước`; };
const WHY = { auto: 'Tự động', tay: 'Bạn lưu', truoc: 'Trước khi quay lại bản cũ' }, about = (s: { day: number; cash: number; units: number }) => `${fmtDay(s.day, true)}, ${short(s.cash)}, ${s.units} phòng`, msg = (e: unknown) => (e as Error)?.message || 'Có lỗi, thử lại nhé.';
/** Chữ pixel: vẽ nhỏ, cắt răng cưa, viền dày rồi phóng to */
let logo: HTMLCanvasElement | null = null;
function drawLogo() {
  if (logo) return logo; const W = 132, H = 46, [a, x] = mk(W, H); x.font = '700 30px "Be Vietnam Pro"'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText('HẺM 123', W / 2, 38, W - 10); const d = x.getImageData(0, 0, W, H).data, on = (i: number, j: number) => i >= 0 && j >= 0 && i < W && j < H && d[(j * W + i) * 4 + 3] > 110;
  const [c, y] = mk(W, H), dot = (i: number, j: number, k: string) => { y.fillStyle = k; y.fillRect(i, j, 1, 1); }; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (on(i, j)) { for (let p = -2; p <= 2; p++) for (let q = -2; q <= 4; q++) if (Math.abs(p) + Math.abs(q > 2 ? q - 2 : q) < 4) dot(i + p, j + q, '#32263c'); }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (on(i, j)) dot(i, j, !on(i, j - 1) ? '#fffbe8' : j < 27 ? '#ffd35c' : '#ff9d3f'); return (logo = c);
}
const FileIn = ({ onGame, onErr }: { onGame: (g: Game) => void; onErr: (s: string) => void }) => { const f = useRef<HTMLInputElement>(null); return <><button className="btn full" onClick={() => f.current?.click()}>Mở từ tệp</button><input ref={f} type="file" accept=".json,application/json" hidden onChange={(e) => { const q = e.target.files?.[0]; e.target.value = ''; if (q) void q.text().then((t) => onGame(importText(t))).catch((z) => onErr(msg(z))); }} /></>; };
/** Sao lưu của một ô: dùng chung cho màn đầu game và trong lúc chơi */
function Backups({ n }: { n: number }) {
  const [L, setL] = useState<Snap[] | null>(null), [e, setE] = useState(''), [ok, setOk] = useState(''), [sure, setSure] = useState(''), live = !!S.g, re = () => snaps(n).then(setL).catch(() => { setL([]); setE('Trình duyệt này không cho lưu.'); }); useEffect(() => { void re(); }, [n]);
  const run = (f: () => Promise<void>) => { setE(''); setOk(''); void f().catch((z) => setE(msg(z))); };
  const swap = async (g: Game) => { if (live) await persist(); await snap(n, 'truoc'); startGame(g, n); };
  return <><div className="btns"><button className="btn main" onClick={() => run(async () => { if (live) await persist(); if (!(await snap(n, 'tay'))) throw Error('Chưa sao lưu được. Hãy tải về máy.'); await re(); setOk('Đã sao lưu.'); })}>Sao lưu ngay</button><button className="btn" onClick={() => run(async () => { if (live) await persist(); const t = await slotText(n), a = document.createElement('a'), d = new Date(); a.href = URL.createObjectURL(new Blob([t], { type: 'application/json' })); a.download = `hem-123-o${n}-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); setOk('Đã tải tệp về máy.'); })}>Tải về máy</button></div>
    {ok && <p className="good" role="status">{ok}</p>}{e && <p className="err" role="alert">{e}</p>}
    <div><h3>Quay lại bản cũ</h3>{!L ? <p className="sm">Đang đọc…</p> : !L.length ? <p className="sm">Chưa có bản nào.</p> : L.map((s) => <div key={s.key} className="row"><span className="g"><b>{fmtDay(s.day, true)}</b><small>{short(s.cash)}, {s.units} phòng</small><small>{WHY[s.why]}, {ago(s.at)}</small></span><button className={`btn ${sure === s.key ? 'main' : ''}`} onClick={() => (sure === s.key ? run(async () => swap(await readSnap(s.key))) : setSure(s.key))}>{sure === s.key ? 'Chắc chắn' : 'Quay lại'}</button></div>)}</div>
    {live && <FileIn onGame={(g) => run(() => swap(g))} onErr={setE} />}<p className="sm">Quay lại bản cũ thì ván hiện tại vẫn được giữ một bản ở đây.</p></>;
}
export const SaveSheet = () => <Sheet title="Lưu và sao lưu" sub="Game tự lưu khi bạn chơi"><Backups n={S.slot} />{S.err && <p className="err">{S.err}</p>}</Sheet>;
const Box = ({ t, x, back, children }: { t: string; x: () => void; back?: () => void; children: ReactNode }) => <div className="scrim"><section className="modal" role="dialog" aria-modal="true" aria-label={t}><div className="mt">{back && <button aria-label="Quay lại" onClick={back}><I k="back" /></button>}<h2>{t}</h2><button aria-label="Đóng" onClick={x}><I k="x" /></button></div>{children}</section></div>;
export interface Who { n: string; nu: boolean; tro: string }
const one = (L: string[], not = '') => { const A = L.filter((x) => x !== not); return A[Math.floor(Math.random() * A.length)]; };
/** Chọn nam nữ, đặt tên mình và tên nhà trọ. Có sẵn gợi ý nên bấm Bắt đầu luôn cũng được. */
function WhoForm({ from, ok, onOk }: { from?: Who; ok: string; onOk: (w: Who) => void }) {
  const [nu, setNu] = useState(from?.nu ?? false), [n, setN] = useState(() => from?.n ?? one(NAMES.nam)), [mine, setMine] = useState(!!from), [tro, setT] = useState(() => from?.tro ?? HOUSES[0]), [f, setF] = useState(0), kind = nu ? 'nu' : 'nam', name = clean(n, MAXN), house = clean(tro, MAXH);
  useEffect(() => { if (!S.opt.motion) return; const t = setInterval(() => setF((x) => 1 - x), 500); return () => clearInterval(t); }, []);
  const sex = (x: boolean) => { if (x === nu) return; setNu(x); if (!mine) setN(one(NAMES[x ? 'nu' : 'nam'])); };
  return <form className="who" onSubmit={(e) => { e.preventDefault(); if (name && house) onOk({ n: name, nu, tro: house }); }}>
    <div className="sexes" role="group" aria-label="Nhân vật">{([[false, 'Nam'], [true, 'Nữ']] as const).map(([x, t]) => <button type="button" key={t} aria-pressed={nu === x} onClick={() => sex(x)}><Pix c={person(you(x), nu === x ? 'vay' : 'dung', nu === x ? f : 0, -1, false, nu === x ? 'e5' : '')} label="" /><b>{t}</b></button>)}</div>
    <label className="lab"><span>Tên của bạn</span><span className="nin"><input onFocus={(e) => e.target.select()} value={n} maxLength={MAXN} autoComplete="off" spellCheck={false} enterKeyHint="next" onChange={(e) => { setN(e.target.value); setMine(true); }} /><button type="button" className="btn" aria-label="Gợi ý tên khác" onClick={() => setN(one(NAMES[kind], n))}>Gợi ý</button></span></label>
    <label className="lab"><span>Tên nhà trọ</span><span className="nin"><input onFocus={(e) => e.target.select()} value={tro} maxLength={MAXH} autoComplete="off" spellCheck={false} enterKeyHint="done" onChange={(e) => setT(e.target.value)} /><button type="button" className="btn" aria-label="Gợi ý tên nhà trọ khác" onClick={() => setT(one(HOUSES, tro))}>Gợi ý</button></span></label>
    <div className="plaque" aria-hidden="true">{(house || '…').toUpperCase()}</div>{(!name || !house) && <p className="err" role="alert">{!name ? 'Bạn chưa có tên.' : 'Nhà trọ chưa có tên.'}</p>}
    <button className="btn main full" disabled={!name || !house}>{ok}</button></form>;
}
export const MeSheet = () => { const g = S.g!; return <Sheet title="Tên và nhân vật" sub="Đổi lúc nào cũng được"><WhoForm from={{ n: g.me?.n ?? '', nu: g.me?.nu ?? false, tro: g.name }} ok="Lưu" onOk={(w) => { g.me = { n: w.n, nu: w.nu }; g.name = w.tro; void persist(); back(); }} /></Sheet>; };
/** Màn đầu game */
export function Title() {
  const [L, setL] = useState<(Slot | null)[] | null>(null), [view, setV] = useState<'' | 'van' | number | `moi${number}`>(''), [del, setD] = useState(0), [e, setE] = useState(''), re = () => slots().then(setL).catch(() => setL([null, null, null])); useEffect(() => { void re(); }, []);
  const make = (n: number, w: Who) => startGame(newGame({ seed: (Math.random() * 2 ** 32) >>> 0, name: w.tro, me: { n: w.n, nu: w.nu } }), n), last = L?.filter((s): s is Slot => !!s).sort((a, b) => b.at - a.at)[0], fresh = (n: number) => { setE(''); setV(`moi${n}`); }, free = L ? L.findIndex((s) => !s) + 1 : 0;
  const go = (n: number) => { setE(''); void load(n).then((r) => { if (r) startGame(r.g, n); else throw Error('Ván này không đọc được. Bấm Sao lưu để quay lại bản cũ.'); }).catch((z) => { setE(msg(z)); setV('van'); }); };
  const start = () => { if (free) fresh(free); else { setE('Đủ 3 ván rồi. Xoá bớt một ván để chơi mới.'); setV('van'); } }, close = () => { setV(''); setE(''); setD(0); };
  return <main className="title"><div className="home-loa"><Loa /></div>{S.opt.motion && [6, 24, 43, 61, 78, 95].map((l, i) => <i key={l} className="petal" style={{ left: `${l + 12}%`, animationDuration: `${9 + (i % 3) * 3}s`, animationDelay: `${-i * 2.3}s` }} />)}<div className="tin"><h1 className="logo"><Pix c={drawLogo()} label="HẺM 123" /></h1>
    {L && <nav className="menu" aria-label="Màn đầu game">{last ? <><button className="gb big wide" onClick={() => go(last.n)}>Chơi tiếp<small>{last.name}</small><small>{about(last)}</small></button><button className="gb" onClick={start}>Chơi mới</button><button className="gb" onClick={() => { setE(''); setV('van'); }}>Ván đã lưu</button></> : <><button className="gb big wide" onClick={() => fresh(1)}>Chơi ngay</button><button className="gb wide" onClick={() => setV('van')}>Mở bản sao lưu</button></>}</nav>}</div>
    {view === 'van' && L && <Box t="Ván đã lưu" x={close}>{e && <p className="err" role="alert">{e}</p>}{L.map((s, i) => s ? <div key={i} className="scard"><div><b>{s.name}</b><small className="sm">{about(s)}</small><small className="sm">Lưu {ago(s.at)}</small></div><div className="btns"><button className="btn main" onClick={() => go(i + 1)}>Chơi</button><button className="btn" onClick={() => { setD(0); setV(i + 1); }}>Sao lưu</button><button className="btn bad" onClick={() => { if (del === i + 1) { setD(0); setE(''); void erase(i + 1).then(re); } else setD(i + 1); }}>{del === i + 1 ? 'Xoá thật' : 'Xoá'}</button></div>{del === i + 1 && <p className="err">Xoá luôn cả các bản sao lưu của ván này, không lấy lại được.</p>}</div> : <div key={i} className="scard none"><button className="btn full" onClick={() => fresh(i + 1)}>Ô {i + 1} trống, chơi mới</button></div>)}
      <FileIn onGame={(g) => { if (free) startGame(g, free); else setE('Đủ 3 ván rồi. Xoá bớt một ván rồi mở tệp lại.'); }} onErr={setE} /><p className="sm">Tệp là bản bạn đã bấm Tải về máy, ở máy này hoặc máy khác.</p></Box>}
    {typeof view === 'string' && view.startsWith('moi') && <Box t="Ván mới" x={close}><WhoForm ok="Bắt đầu" onOk={(w) => make(+view.slice(3), w)} /></Box>}
    {typeof view === 'number' && <Box t={`Sao lưu ván ${view}`} x={close} back={() => { setV('van'); void re(); }}><Backups n={view} /></Box>}</main>;
}
