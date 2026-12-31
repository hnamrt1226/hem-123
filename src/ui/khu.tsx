import { useState } from 'react';
import { album, datDuoc } from '../core/album';
import { muaThem, sangKhu } from '../core/engine';
import { GOALSET } from '../core/goals';
import { CONG, goc, KHU, KHUM, moDat, moiKhu, tenKhu, tomTat } from '../core/khu';
import { fmt, short } from '../core/money';
import { fmtDay } from '../core/cal';
import { anhNho } from '../render/anh';
import { Pix, Seg, Sheet } from './bits';
import { startGame } from './panels';
import { bill, bump, clock, persist, S } from './store';

const Hinh = ({ id, tang }: { id: string; tang: number }) => <Pix c={anhNho({ key: 'khu', khu: id, tang, who: [] })} z={1} label={id === 'hem' ? 'Hẻm cũ' : KHUM[id].n} />;
/** Các khu trọ đang có và những nơi mua được */
export function KhuSheet() {
  const g = S.g!, [ask, setAsk] = useState(''), [e, setE] = useState(''), [tab, setTab] = useState<'co' | 'ban'>('co'), co = moiKhu(g), con = KHU.filter((k) => !co.some((x) => x.khu === k.id));
  const qua = (id: string) => { const v = clock.last, x = sangKhu(g, id); if (x === g) return; S.bill = null; startGame(x, S.slot); clock.set(0); clock.last = v; bump(); };
  const mua = (id: string) => { const r = muaThem(g, id); if (r) { setE(r); return; } setAsk(''); setE(''); bill(`Mua ${KHUM[id].n.toLowerCase()}`, [['Nhận được', KHUM[id].co]], fmt(KHUM[id].gia), false); void persist(); bump(); };
  return <Sheet title="Các khu trọ" sub={`Ví chung có ${fmt(g.cash)}`}>
    <Seg label="Mục" v={tab} on={setTab} o={[['co', `Đang có (${co.length})`], ['ban', `Rao bán (${con.length})`]]} />
    {tab === 'co' && co.map((x) => { const t = tomTat(x), id = x.khu ?? 'hem'; return <div key={id} className={`khu ${x === g ? 'on' : ''}`}><Hinh id={id} tang={x.b.floors} /><div><b>{tenKhu(x)}</b><small>{t.tang} tầng, {t.o}/{t.phong} phòng có người</small><small>Tháng rồi {t.thang < 0 ? 'lỗ' : 'lời'} {short(Math.abs(t.thang))}</small>{x === g ? <span className="tag">Đang ở đây</span> : <button className="btn" onClick={() => qua(id)}>Qua coi</button>}</div></div>; })}
    {tab === 'co' && co.length > 1 && <p className="sm">Khu bạn không mở có người trông coi: thu tiền, cho thuê, sửa đồ hư. Công {short(CONG)} một khu mỗi tháng. Muốn xây hay nâng cấp thì bạn qua tận nơi.</p>}
    {tab === 'ban' && <>{!moDat(g) && <p className="sm">Xây đủ 10 tầng ở một khu thì mua được.</p>}{con.map((k) => <div key={k.id} className="khu"><Hinh id={k.id} tang={k.id === 'tro' ? 2 : 1} /><div><b>{k.n}</b><strong>{short(k.gia)}</strong><small>{k.co}</small></div><details><summary>Ở đây có gì</summary><p className="sm"><b>Khách:</b> {k.khach}.<br /><b>Buôn bán:</b> {k.lam}.<br /><b>Hay có:</b> {k.chuyen}.</p></details>
      {ask === k.id ? <div className="btns"><button className="btn main" onClick={() => mua(k.id)}>Trả {short(k.gia)}</button><button className="btn" onClick={() => setAsk('')}>Thôi</button></div> : <button className="btn full" disabled={!moDat(g) || g.cash < k.gia} onClick={() => setAsk(k.id)}>{!moDat(g) ? 'Cần xây đủ 10 tầng' : g.cash < k.gia ? `Còn thiếu ${short(k.gia - g.cash)}` : 'Mua khu này'}</button>}</div>)}</>}{e && <p className="err">{e}</p>}
  </Sheet>;
}
/** Album ảnh và thành tựu */
export function KyNiem() {
  const g = S.g!, [v, setV] = useState<'anh' | 'tuu'>('anh'), [n, setN] = useState(12), L = album(g), G = goc(g);
  return <><Seg label="Kỷ niệm" v={v} on={setV} o={[['anh', `Album (${L.length})`], ['tuu', `Thành tựu ${datDuoc(g)}/${GOALSET.length}`]]} />
    {v === 'anh' ? <>{!L.length && <p>Chưa có tấm nào. Khi nhà trọ có chuyện đáng nhớ, ảnh sẽ tự nằm ở đây.</p>}<div className="album">{L.slice(0, n).map((a) => <figure key={a.khu + a.key}><Pix c={anhNho(a)} z={1} label={a.t} /><figcaption><b>{a.t}</b><small>{fmtDay(a.d, true)}{moiKhu(g).length > 1 && a.k !== 'khu' ? `, ${a.khu === 'hem' ? 'hẻm cũ' : KHUM[a.khu].n.toLowerCase()}` : ''}</small><small>{a.s}</small>{a.who.length > 0 && <small>Trong ảnh: {a.who.map((w) => w.n).join(', ')}</small>}</figcaption></figure>)}</div>{L.length > n && <button className="btn full" onClick={() => setN(n + 12)}>Xem thêm {Math.min(12, L.length - n)} tấm</button>}</>
      : GOALSET.map((q) => <div key={q.id} className="row"><span className="g"><b>{q.n}</b><small>{q.d}</small></span>{G.goals[q.id] ? <span className="tag">{fmtDay(G.goals[q.id], true)}</span> : null}</div>)}</>;
}
