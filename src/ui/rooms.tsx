import { useEffect, useRef, useState } from 'react';
import { cachSua, doiO, gu, kieu, nang, nghi, song, type Cach } from '../core/song';
import { famName, kindLine, natOf } from '../core/fam';
import type { Crew, Game, Guest, HH, Unit } from '../core/types';
import { CHAINS, SLOT, SYSM, TPL, FAC, HOBBY, slotsOf } from '../content/house';
import { SHIFT } from '../content/people';
import { conOf, finName, homes, interest, interestName, jobOn, market, posTags, rentNow, U, vacant } from '../core/home';
import { buildOpt, buySlot, CREW, facGain, fixLeak, LEAK, mergedFin, mergeOpt, mergeWith, mkUnit, slotBlock, slotCost, slotGain, splitOpt, unitOpts, upFin, type Opt } from '../core/estate';
import { giaHet, giaHong, hongO, moHong, suaHet } from '../core/hong';
import { HONGM } from '../content/hong';
import { fmt, short, today } from '../core/money';
import { signPlan, appraise, MUSTN, negotiate, slotName, type NegAct } from '../core/guest';
import { cancelJob } from '../core/estate';
import { drawUnit, slotIcon } from '../render/room';
import { lookOf } from '../render/people';
import { fmtDay } from '../core/cal';
import { bill, back, bump, closeAll, open, persist, pop, S } from './store';
import { Face, FaceH, Faces, I, Ico, Lab, Lv, Pix, Seg, Sheet, SlotIco, Step } from './bits';
const act = (f: () => void) => { f(); bump(); void persist(); };
export const kindName = (u: Unit) => (u.st === 'home' ? TPL[u.k].n : u.st === 'leak' ? 'Phòng đang dột' : u.st === 'fac' ? FAC[u.k].n : u.st === 'shop' ? 'Mặt bằng buôn bán' : u.st === 'build' ? 'Đang thi công' : 'Khung trống');
export const termN = (t: number) => (t ? `${t} tháng` : 'Không hợp đồng');
export function CrewPick({ v, on, cost, days }: { v: Crew; on: (c: Crew) => void; cost: number; days: number }) { return <Lab n="Đội thợ"><Seg label="Đội thợ" v={v} on={on} o={(['thuong', 'nhanh', 'kiem'] as const).map((k) => [k, k === 'thuong' ? 'Chú Sáu' : k === 'nhanh' ? 'Nhanh' : 'Tiết kiệm'] as const)} /><span className="sm" style={{ fontWeight: 400 }}>{CREW[v].note} {fmt(cost * CREW[v].c)}, {Math.max(1, Math.round(days * CREW[v].d))} ngày.</span></Lab>; }

/** Kiểu người, thích gì, ghét gì */
export function Gu({ h }: { h: HH }) { const q = gu(S.g!, h); return <div className="gu"><b>{kieu(h)}</b><p><em className="good">Thích</em> {q.thich.join(', ')}</p>{q.ghet.length > 0 && <p><em className="bad">Ghét</em> {q.ghet.join(', ')}</p>}</div>; }
/** Mở đúng chỗ để sửa một điều khách chê */
export const diSua = (c: Cach, u: string, h?: string) => (c.slot ? open({ t: 'slot', id: u, s: c.slot }) : c.sys ? open({ t: 'build', s: CHAINS.find((x) => x.ids.includes(c.sys!))?.g ?? 'gia', id: c.sys }) : c.di === 'gia' && h ? open({ t: 'gia', id: h }) : c.di === 'tien' ? open({ t: 'money' }) : open({ t: 'room', id: u }));
/** Điều kiện ở của phòng, kèm người đang ở thấy sao và món cần làm */
export function DieuKien({ u, h }: { u: Unit; h?: HH }) {
  const g = S.g!, L = song(g, u).sort((a, b) => a.lv - b.lv);
  return <div className="sec"><h3>Phòng này ở ra sao</h3><div className="dk">{L.map((q) => { const c = q.lv < 0 && (!h || nang(g, h, q.id) > 0) ? cachSua(g, u, 'd_' + q.id)[0] : undefined, t = <><small>{q.n}</small><b>{q.v}</b><small>{h && nang(g, h, q.id) !== 1 || q.lv ? [q.t, h ? nghi(g, h, q) : ''].filter(Boolean).join(', ') : q.t || 'ổn'}</small></>, k = q.lv < 0 ? 'te' : q.lv > 0 ? 'tot' : ''; return c ? <button key={q.id} className={k} aria-label={`${q.n}: ${q.v}. Mở ${c.t}`} onClick={() => diSua(c, u.id)}>{t}</button> : <div key={q.id} className={k}>{t}</div>; })}</div></div>;
}
export function RoomSheet({ id }: { id: string }) {
  const g = S.g!, u = U(g, id); useEffect(() => { if (S.scene) { S.scene.sel = id; S.scene.room(id); } }, [id]); if (!u) return null; const c = conOf(g, id), h = c && g.hhs[c.h], j = jobOn(g, id), br = hongO(g, id), gs = g.guests.filter((x) => x.unit === id && x.neg.st !== 'thoi'), mw = mergeWith(g, u), tags = posTags(g, u).filter((t) => !/mái|Nước|Hành lang|sân/i.test(t.n)).slice(0, 4), m = u.st === 'home' ? market(g, u) : 0;
  return <Sheet title={`Phòng ${u.id}`} sub={u.st === 'home' ? `${kindName(u)}, ${finName(u).toLowerCase()}` : kindName(u)} foot={u.st === 'home' && !j ? <><button className="btn main" onClick={() => open({ t: 'up', id })}>Nâng cấp</button>{h ? <button className="btn" onClick={() => open({ t: 'hh', id: h.id })}>Xem cư dân</button> : gs.length > 0 && <button className="btn go" onClick={() => open({ t: 'guest', id: gs[0].h })}>Gặp khách</button>}</> : undefined}>
    {j && <div className="sec"><p><b>{j.n}</b></p><div className="bar"><i style={{ width: `${(1 - j.left / j.days) * 100}%` }} /></div><p className="sm">{j.began === null ? 'Đang chờ đội thợ rảnh.' : `Còn ${j.left} ngày.`}</p><button className="btn bad" onClick={() => { const b = cancelJob(g, j.id); pop(`+${short(b)}`); void persist(); }}>Huỷ thi công</button></div>}
    {u.st === 'home' && <dl className="facts"><div><dt>Người thuê</dt><dd>{h ? famName(g, h) : 'Đang trống'}</dd></div><div><dt>Giá thuê hiện tại</dt><dd>{c ? fmt(rentNow(g, c)) : 'Chốt với khách'}</dd></div><div><dt>Quanh đây khoảng</dt><dd>{fmt(m)}</dd></div>{c && <div><dt>Hợp đồng</dt><dd>{c.end ? `tới ${fmtDay(c.end, true)}` : 'Không ký'}</dd></div>}</dl>}
    {u.st === 'leak' && !j && <div className="sec"><p>Mái dột, chưa cho thuê được. Sửa mất {LEAK.days} ngày, làm luôn nền gạch và sơn mới.</p><button className="btn main" disabled={g.cash < LEAK.cost} onClick={() => act(() => { if (fixLeak(g, u)) pop(`−${short(LEAK.cost)}`); })}>Sửa dột, {fmt(LEAK.cost)}</button>{g.cash < LEAK.cost && <p className="err">Chưa đủ tiền.</p>}</div>}
    {br.length > 0 && <div className="sec"><h3>Đang hỏng</h3>{br.map((q) => <button key={q.id} className="row slim" onClick={() => { const m = moHong(g, q.id); if (m) open({ t: 'msg', id: m.id }); }}><Ico k="cole" /><span className="g"><b>{HONGM[q.k].n}</b><small>{q.hen !== undefined ? `Thợ tới ${fmtDay(q.hen)}` : `Sửa ${short(giaHong(g, q))}`}</small></span><I k="play" s={14} /></button>)}{br.length > 1 && <button className="btn main" disabled={g.cash < giaHet(g, id)} onClick={() => act(() => suaHet(g, id))}>Sửa hết, {fmt(giaHet(g, id))}</button>}</div>}
    {u.st === 'home' && !j && <DieuKien u={u} h={h ?? undefined} />}
    {tags.length > 0 && <div className="tags" aria-label="Đặc điểm vị trí">{tags.map((t) => <span key={t.id} className={`tag ${t.good ? '' : 'no'}`}>{t.n}</span>)}</div>}
    {u.st === 'home' && !c && !j && <div className="sec"><h3>Khách hỏi thuê</h3>{gs.length ? gs.map((x) => <GuestRow key={x.h} x={x} />) : <p className="sm">Chưa có ai hỏi. Người để ý phòng này: {interestName(interest(g, u)).toLowerCase()}. Nâng cấp phòng và giữ tiếng lành thì khách tới nhanh hơn.</p>}</div>}
    {mw.map((v) => <button key={v.id} className="btn full" onClick={() => open({ t: 'work', id, x: { o: mergeOpt(g, u, v), fin: mergedFin(u, v) } })}>Gộp thành căn hộ (với phòng {v.id})</button>)}
    {u.k === 'canho' && !c && !j && u.st === 'home' && <button className="btn full" onClick={() => open({ t: 'work', id, x: { o: splitOpt(u) } })}>Tách thành hai phòng thường</button>}
    {unitOpts(g, u).length > 0 && <button className="btn full" onClick={() => open({ t: 'use', id })}>{u.st === 'frame' ? 'Làm phòng ở đây' : 'Đổi công dụng'}</button>}
    {u.hist.length > 0 && <details><summary>Ai từng ở đây</summary>{u.hist.slice(-6).reverse().map((x, i) => <p key={i} className="sm">{fmtDay(x.d, true)}: {x.t}</p>)}</details>}
  </Sheet>;
}
const GuestRow = ({ x }: { x: Guest }) => { const g = S.g!, h = g.hhs[x.h], p = g.people[h.mem[0]]; return <button className="row" onClick={() => open({ t: 'guest', id: x.h })}><Faces h={h} /><span className="g"><b>{famName(g, h)}</b><small><span className="tag n">{kieu(h)}</span>{natOf(g, h) && <span className="tag">{natOf(g, h)}</span>} {h.mem.length > 1 ? kindLine(h) : p.job}{h.pet ? `, có ${h.pet}` : ''}</small><small>“{h.line}”</small></span><I k="play" s={14} /></button>; };

/** lưới 7 hoặc 9 hạng mục */
export function UpSheet({ id }: { id: string }) {
  const g = S.g!, u = U(g, id); if (!u) return null; const L = slotsOf(u.k);
  return <Sheet nho title={`Nâng cấp ${u.id}`} sub="Số xanh: giá thuê thêm mỗi tháng"><div className={L.length > 8 ? 'o5' : 'o4'}>{L.map((s) => { const t = u.fin[s.id]?.t ?? 0, n = t < 5 ? slotGain(g, u, s.id, t + 1) : 0; return <button key={s.id} onClick={() => open({ t: 'slot', id, s: s.id })} aria-label={`${s.n}, cấp ${t}`}><SlotIco u={u} s={s.id} t={Math.max(t, s.min)} /><i>{t}</i><span>{TEN[s.id] ?? s.n}</span><b className="good">{t === 5 ? 'Tối đa' : n > 0 ? `+${short(n)}` : ''}</b></button>; })}</div></Sheet>;
}
const TEN: Record<string, string> = { reno: 'Cải tạo', bed: 'Giường', desk: 'Bàn ghế', ward: 'Tủ đồ', cool: 'Làm mát', decor: 'Trang trí', wc: 'Vệ sinh', living: 'Khách', kit: 'Bếp' };
export function SlotSheet({ id, s }: { id: string; s: string }) {
  const g = S.g!, u = U(g, id)!, x = SLOT[s], cur = u.fin[s]?.t ?? 0, [t, setT] = useState(Math.min(5, cur + 1)), T = x.t[t - 1], no = cur >= 5 ? 'Đã ở cấp cao nhất' : t <= cur ? 'Đang dùng' : slotBlock(g, u, s, t), cost = t > cur ? slotCost(u, s, t) : 0, gain = t > cur ? Math.max(0, slotGain(g, u, s, t)) : 0, h = ((c) => c && g.hhs[c.h])(conOf(g, id)), doi = t > cur ? doiO(g, u, upFin(u, s, t)) : [];
  useEffect(() => { if (!S.scene) return; S.scene.sel = id; S.scene.preview = t > cur ? { u: id, fin: upFin(u, s, t) } : null; S.scene.room(id); return () => { if (S.scene) S.scene.preview = null; }; }, [t, s, cur]);
  const buy = () => { if (buySlot(g, u, s, t)) { pop(`−${short(cost)}`); void persist(); back(); } };
  return <Sheet nho title={x.n} sub={`Phòng ${id}, đang cấp ${cur}`} foot={<button className="btn main full" disabled={!!no || g.cash < cost} onClick={buy}>{no || (g.cash < cost ? `Thiếu ${short(cost - g.cash)}` : `Nâng cấp ${t}, ${fmt(cost)}`)}</button>}>
    <div className="o5 cap" role="group" aria-label="Cấp muốn nâng">{x.t.map((q, k) => <button key={k} aria-pressed={t === k + 1} aria-label={`Cấp ${k + 1}: ${q.n}`} onClick={() => setT(k + 1)}><SlotIco u={u} s={s} t={k + 1} /><i className={k < cur ? 'had' : ''}>{k < cur ? '✓' : k + 1}</i></button>)}</div>
    <p className="sm hq"><b>{T.n}.</b> {doi.map(({ a, b }) => <b key={a.id} className={b.lv >= a.lv ? 'good' : 'bad'}>{a.v} → {b.v}{h ? `, khách ${nghi(g, h, b)}` : ''}. </b>)}{gain > 0 ? <>Giá thuê <b className="good">+{short(gain)}/tháng</b>, lấy lại vốn {Math.ceil(cost / gain)} tháng.</> : `${T.d}.`}</p>
  </Sheet>;
}
/** gộp, tách, xây lại: xem trước rồi mới trả tiền */
export function WorkSheet({ id, x }: { id: string; x: { o: Opt; fin?: Unit['fin'] } }) {
  const g = S.g!, o = x.o, [crew, setCrew] = useState<Crew>('thuong'), cost = o.cost * CREW[crew].c, pv = useRef<HTMLCanvasElement | null>(null); if (!pv.current) { const k = o.kind === 'merge' ? 'canho' : o.kind === 'split' ? 'tro' : o.k, n = mkUnit(g, o.f, o.c, TPL[k] ? k : 'tro'); if (o.kind === 'fac') { n.st = 'fac'; n.k = o.k; } if (o.kind === 'shop') n.st = 'shop'; if (x.fin) n.fin = x.fin; if (o.kind === 'split') { const src = U(g, id)!; for (const s of slotsOf('tro')) if (src.fin[s.id]) n.fin[s.id] = src.fin[s.id]; } pv.current = drawUnit(null, n); }
  return <Sheet title={o.n} sub={`Phòng ${o.ids.join(' và ')}`} foot={<button className="btn main full" disabled={!!o.no || g.cash < cost} onClick={() => { if (buildOpt(g, o, crew)) { pop(`−${short(cost)}`); void persist(); closeAll(); S.scene?.floor(o.f); } }}>{o.no || (g.cash < cost ? `Thiếu ${short(cost - g.cash)}` : `Xác nhận, ${fmt(cost)}`)}</button>}>
    <div className="ba" style={{ gridTemplateColumns: '1fr' }}><figure><Pix c={pv.current} label="Hình xem trước" /><figcaption>Sau khi làm xong</figcaption></figure></div>
    {o.kind === 'merge' && <p>Phá vách giữa, chia lại thành phòng ngủ, phòng khách, bếp và nhà tắm rộng hơn. Mỗi hạng mục giữ cấp cao hơn của hai phòng.</p>}{o.kind === 'split' && <p>Xây lại vách, cửa và nhà vệ sinh riêng. Phòng bên trái giữ các cấp đang có, phòng bên phải về cấp cơ bản.</p>}{o.kind === 'fac' && <p>{FAC[o.k].d} Ô này sẽ không cho thuê nữa.</p>}
    <dl className="facts"><div><dt>Chi phí</dt><dd>{fmt(cost)}</dd></div>{!!o.back && <div><dt>Đã trừ đồ thu hồi</dt><dd className="good">−{fmt(o.back)}</dd></div>}<div><dt>Thời gian</dt><dd>{Math.max(1, Math.round(o.days * CREW[crew].d))} ngày</dd></div></dl><CrewPick v={crew} on={setCrew} cost={o.cost} days={o.days} />
  </Sheet>;
}
export function UseSheet({ id }: { id: string }) { const g = S.g!, u = U(g, id)!, L = unitOpts(g, u); return <Sheet title="Đổi công dụng" sub={`Ô ${id}`}>{L.map((o) => <button key={o.k + o.kind} className="row" disabled={!!o.no} onClick={() => open({ t: 'work', id, x: { o } })}><Ico k={o.kind === 'fac' ? FAC[o.k].lay[0][0].replace('shelf', 'books').replace('desk1', 'laptop').replace('bed1', 'cushion') : o.kind === 'shop' ? 'coffee' : 'bedi'} /><span className="g"><b>{o.n}</b><small>{o.no ?? (o.kind === 'fac' ? `Cả nhà thêm khoảng +${short(Math.max(0, facGain(g, o.k)))}/tháng` : o.kind === 'shop' ? 'Chờ tiệm tới thuê.' : TPL.tro.d)}</small></span><span className="r">{short(o.cost)}</span></button>)}</Sheet>; }

/* ---------- KHÁCH VÀ THƯƠNG LƯỢNG ---------- */
/** Khách với phòng: đạt hay chưa từng món khách cần */
const Fits = ({ x, u }: { x: Guest; u: Unit }) => <ul className="fits">{Object.entries(x.need).map(([k, t]) => { const ok = (u.fin[k]?.t ?? 0) >= t; return <li key={k} className={ok ? 'ok' : ''}><b>{ok ? '✓' : '✗'}</b>{SLOT[k].n} cấp {t}{!ok && <small>phòng đang cấp {u.fin[k]?.t ?? 0}</small>}</li>; })}{x.must && <li className="warn"><b>!</b>{MUSTN[x.must]}</li>}</ul>;
const Hero = ({ h, t }: { h: HH; t: string }) => <div className="hero"><Faces h={h} /><div className="bub">{t}</div></div>;
export function GuestSheet({ id }: { id: string }) {
  const g = S.g!, x = g.guests.find((q) => q.h === id); if (!x) return <Sheet title="Khách đã đi"><p>Khách này tìm được chỗ khác rồi.</p></Sheet>; const h = g.hhs[id], u = U(g, x.unit)!, n = x.neg, go = () => { const s = S.scene; closeAll(); const end = () => { negotiate(g, x, { a: 'xem' }); open({ t: 'nego', id }, true); void persist(); }; if (s && S.opt.motion && !S.opt.boDan) s.startTour(id, h.mem.map((i) => g.people[i]).map((q) => lookOf(q.id, q.look, { name: q.n, age: q.age, job: q.job, fit: 'out' })), u.id, end); else end(); };
  if (n.st !== 'moi') return <NegoSheet id={id} />;
  return <Sheet title={famName(g, h)} sub={`${kieu(h)}, ${kindLine(h)}` + (natOf(g, h) ? `, từ ${natOf(g, h)}` : '')} foot={<><button className="btn main" onClick={go}>Dẫn đi xem phòng {u.id}</button><button className="btn no" onClick={() => act(() => { negotiate(g, x, { a: 'tuchoi' }); back(); })}>Từ chối</button></>}>
    <Hero h={h} t={h.line} />
    <div className="deal"><small>Túi tiền khoảng</small><strong>{short(h.pub[0])} đến {short(h.pub[1])}</strong><small>một tháng</small></div>
    <div className="trio"><div><small>Muốn ở</small><b>{x.term ? `${x.term} tháng` : 'Chưa chắc'}</b></div><div><small>Số người</small><b>{h.mem.length}{h.pet ? ` và ${h.pet}` : ''}</b></div><div><small>Xe</small><b>{h.bikes || 'Không'}</b></div></div>
    <h3>Khách cần ở phòng {u.id}</h3><Fits x={x} u={u} /><Gu h={h} /></Sheet>;
}
const Terms = ({ x }: { x: Guest }) => { const g = S.g!, n = x.neg; return <div className="terms"><Lab n="Tiền cọc"><Seg label="Tiền cọc" v={n.dep as 0 | 1 | 2} on={(d) => d !== n.dep && act(() => negotiate(g, x, { a: 'coc', dep: d }))} o={[[0, 'Không'], [1, '1 tháng'], [2, '2 tháng']]} /></Lab>{n.dep > x.depMax && <p className="err">Khách chỉ đủ tiền cọc {x.depMax ? `${x.depMax} tháng` : 'bằng không'}.</p>}<Lab n="Hợp đồng"><Seg label="Hợp đồng" v={n.term} on={(t) => t !== n.term && act(() => negotiate(g, x, { a: 'term', term: t }))} o={[[0, 'Không ký'], [6, '6 tháng'], [12, '12 tháng']]} /></Lab></div>; };
/** Tiền vào ra lúc ký, tính sẵn trước khi chốt */
function Cash({ g, x, p }: { g: Game; x: Guest; p?: number }) { const q = signPlan(g, x, p); return <div className="sumup"><b>{p === undefined ? 'Nếu chốt bây giờ' : 'Nếu khách chịu giá này'}</b><div><span>Tiền phòng kỳ đầu{q.prepay > 1 ? `, trả ${q.prepay} tháng` : ''}</span><em className="good">+{fmt(q.first)}</em></div>{q.gifts.map((z) => <div key={z.n}><span>Bạn làm {z.n}</span><em className="bad">−{fmt(z.c)}</em></div>)}<div><span>Cọc giữ riêng, sau này trả lại</span><em>{q.hold ? fmt(q.hold) : 'Không'}</em></div><div className="t"><span>Tiền xài được</span><em className={q.net < 0 ? 'bad' : 'good'}>{q.net < 0 ? '−' : '+'}{fmt(Math.abs(q.net))}</em></div></div>; }
/** Thương lượng: một con số ở giữa. Để nguyên là chốt theo giá khách, chỉnh lên là trả giá lại. */
export function NegoSheet({ id }: { id: string }) {
  const g = S.g!, x = g.guests.find((q) => q.h === id), n = x?.neg, [mode, setM] = useState(''), [p, setP] = useState(n?.offer ?? 0), of = n?.offer ?? 0, len = n?.log.length ?? 0; useEffect(() => { setP(of); setM(''); }, [of, len]); if (!x || !n) return <Sheet title="Khách đã đi"><p>Khách này tìm được chỗ khác rồi.</p></Sheet>;
  const h = g.hhs[id], u = U(g, x.unit)!, look = appraise(g, x, u), name = famName(g, h), m = market(g, u), left = 3 - n.round, gone = n.st === 'thoi', done = n.st === 'chot', same = p === of;
  const say = (a: NegAct) => { const c = g.cash, q = signPlan(g, x), ok = negotiate(g, x, a); void persist(); if (ok) { closeAll(); const d = g.cash - c; S.scene?.room(u.id); bill(`${name} nhận phòng ${u.id}`, [['Giá thuê', `${fmt(q.rent)}/tháng`], [q.prepay > 1 ? `Tiền phòng ${q.prepay} kỳ đầu` : 'Tiền phòng kỳ đầu', `+${fmt(q.first)}`, 1], ...q.gifts.map((z) => [`Chi ${z.n}`, `−${fmt(z.c)}`, -1] as [string, string, -1]), ['Cọc giữ riêng', q.hold ? fmt(q.hold) : 'Không cọc'], ['Hợp đồng', q.term ? `${q.term} tháng` : 'Không ký']], fmt(Math.abs(d)), d >= 0); } else bump(); };
  const others = vacant(g).filter((v) => v.id !== u.id && TPL[v.k].cap >= h.mem.length).slice(0, 4), gifts = slotsOf(u.k).map((s) => `${s.id}:${(u.fin[s.id]?.t ?? 0) + 1}`).filter((k) => +k.split(':')[1] <= 4 && !n.gift.some((z) => z.split(':')[0] === k.split(':')[0])), costOf = (k: string) => slotCost(u, k.split(':')[0], +k.split(':')[1]);
  const need = { do: n.slot ? `Bạn làm ${slotName(n.slot)}, chi ${short(costOf(n.slot))} khi ký` : '', dai: 'Khách xin ký 12 tháng', truoc: 'Khách trả trước 3 tháng', coc: `Khách xin cọc ${(n.dep2 ?? x.depMax) ? `${n.dep2 ?? x.depMax} tháng` : 'bằng không'}`, ngan: n.term2 ? `Khách xin ký ${n.term2} tháng thôi` : 'Khách xin khỏi ký hợp đồng', nghi: 'Khách muốn về nghĩ thêm', khac: 'Khách muốn coi phòng khác' }[n.move] ?? '';
  const pl = signPlan(g, x), broke = pl.net < 0 && g.cash + pl.net < 0;
  const main = gone ? n.move === 'sua' ? <button className="btn main" onClick={() => say({ a: 'hen' })}>Hẹn sửa xong mời qua lại</button> : <button className="btn" onClick={() => closeAll()}>Đóng</button> : n.st === 'moi' ? <button className="btn main" onClick={() => say({ a: 'xem' })}>Mời khách vô xem phòng {u.id}</button>
    : <>{!same ? <button className="btn main" onClick={() => say({ a: 'gia', price: p })}>Đòi {fmt(p)}</button> : n.move === 'khac' ? others.length > 0 && <button className="btn go" onClick={() => setM('khac')}>Chọn phòng khác</button> : <button className="btn go" disabled={n.move !== 'nghi' && broke} onClick={() => say({ a: 'dongy' })}>{n.move === 'nghi' ? 'Cho khách về nghĩ' : broke ? 'Chưa đủ tiền làm đồ đã hứa' : `Chốt ${fmt(of)}`}</button>}<button className="btn no" onClick={() => say({ a: 'tuchoi' })}>Từ chối</button></>;
  return <Sheet title={name} sub={`Phòng ${u.id}, ${kieu(h).toLowerCase()}`} foot={main}>
    {n.log.slice(-3, -1).map((l, i) => <p key={len + i} className={`old ${l.me ? 'me' : ''}`}>{l.me ? 'Bạn: ' : ''}{l.t}</p>)}{len > 0 && !n.log[len - 1].me ? <Hero h={h} t={n.log[len - 1].t} /> : len > 0 && <p className="old me">Bạn: {n.log[len - 1].t}</p>}
    {!gone && n.st !== 'moi' && <><div className={`deal ${same ? '' : 'up'}`}><small>{!same ? 'Giá bạn đề xuất' : done ? 'Giá hợp đồng' : 'Khách đang chấp nhận'}</small><div className="step"><button className="btn sq" aria-label="Bớt 50 ngàn" disabled={p <= 3e5} onClick={() => setP(p - 5e4)}>−</button><strong>{fmt(p)}</strong><button className="btn sq" aria-label="Thêm 50 ngàn" onClick={() => setP(p + 5e4)}>+</button></div>{!same && <small className={p > m * 1.15 ? 'bad' : ''}>{p > of ? 'Cao' : 'Thấp'} hơn giá khách {short(Math.abs(p - of))}{p > m * 1.15 ? ', cao so với quanh đây' : ''}</small>}{same && need && <span className="tag n">{need}</span>}
      <div className="under"><span>Quanh đây {short(m)}</span><span>Khách có {short(h.pub[0])} đến {short(h.pub[1])}</span><span className="turns" aria-label={`Còn ${left} lượt trả giá`}>{left > 0 ? 'Còn trả giá' : 'Hết lượt trả giá'} {[1, 2, 3].map((k) => <i key={k} className={k <= left ? 'on' : ''} />)}</span></div></div>
      <div className="btns">{same ? [1e5, 2e5, 3e5].map((d) => <button key={d} className="btn" onClick={() => setP(p + d)}>+{short(d)}</button>) : <button className="btn" onClick={() => setP(of)}>Về giá khách trả</button>}</div>
      {(look.likes.length > 0 || look.dislikes.length > 0) && <ul className="fits">{look.likes.slice(0, 2).map((t) => <li key={t} className="ok"><b>✓</b>{t}</li>)}{look.dislikes.slice(0, 2).map((t) => <li key={t}><b>✗</b>{t}</li>)}</ul>}
      <Cash g={g} x={x} p={same ? undefined : p} />
      <Terms x={x} /><p className="sm">{n.round ? 'Đổi cọc hay hợp đồng lúc này cũng tốn một lượt.' : 'Đổi cọc hay hợp đồng thì khách tính lại giá.'} Khách ở đủ hạn thì trả lại cọc.</p>
      {mode === 'tang' ? <div className="ch">{gifts.map((k) => <button key={k} className="btn" disabled={g.cash < costOf(k)} onClick={() => say({ a: 'tang', slot: k })}><span>{SLOT[k.split(':')[0]].n} lên cấp {k.split(':')[1]}</span><small>trả {short(costOf(k))} khi khách ký</small></button>)}<button className="btn" onClick={() => setM('')}>Thôi</button></div> : mode === 'khac' ? <div className="ch">{others.map((v) => <button key={v.id} className="btn" onClick={() => say({ a: 'khac', unit: v.id })}><span>Phòng {v.id}</span><small>{TPL[v.k].n}, quanh đây {short(market(g, v))}</small></button>)}<button className="btn" onClick={() => setM('')}>Thôi</button></div>
        : <div className="btns"><button className="btn" onClick={() => setM('tang')}>Hứa nâng cấp</button>{others.length > 0 && <button className="btn" onClick={() => setM('khac')}>Mời phòng khác</button>}</div>}</>}
  </Sheet>;
}
export { fmtDay, homes, HOBBY, SYSM, today }; export type { Game };
