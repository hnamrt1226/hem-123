import { useState } from 'react';
import { tickMin } from '../core/cal';
import { fmt, short, today } from '../core/money';
import { banCua, botSua, cho, hoiTham, loiIch, mucThan, muaUngHo, nhoViec, QUEN, TEN, THAN, tiemCua, tiemMo, vuongNho } from '../core/tiem';
import { FaceN, Sheet } from './bits';
import { keu } from './am';
import { bump, persist, pop, S } from './store';
/** Ghé tiệm trong hẻm. Giá ghi trước khi bấm, kết quả ghi sau khi bấm. */
export function TiemSheet({ id }: { id: string }) {
  const g = S.g!, t = tiemCua(g, id), [kq, setK] = useState(''); if (!t) return null; const b = banCua(g, id), m = mucThan(b.p), mo = tiemMo(t, today(g), tickMin(g.tick) / 60), L = loiIch(t), gio = `Mở ${t.from} giờ tới ${t.to} giờ`, dH = cho(g, id, 'hoi'), dM = cho(g, id, 'mua'), v = vuongNho(g, id);
  const lam = (r: string, tien = 0) => { if (!r) return; setK(r); if (tien) pop(`−${short(tien)}`); else keu('vao'); void persist(); bump(); };
  return <Sheet title={t.b.charAt(0) + t.b.slice(1).toLowerCase()} sub={`${t.n}. ${gio}`}>
    {mo ? <div className="say"><FaceN n={t.n} look={t.look} /><div>{t.say[m]}</div></div> : <p>{tickMin(g.tick) / 60 >= t.from && tickMin(g.tick) / 60 < t.to ? 'Hôm nay tiệm nghỉ, mai ghé lại.' : `Tiệm đang đóng cửa. ${gio}.`}</p>}
    <div className="sec"><p><b>{TEN[m]}</b> <span className="sm">{b.p}/100 điểm{m < 2 ? `, tới ${m ? THAN : QUEN} là ${TEN[m + 1].toLowerCase()}` : ''}</span></p><div className="bar"><i style={{ width: `${b.p}%` }} /></div></div>
    {kq && <p className="good" role="status">{kq}</p>}
    <div className="ch"><button className="btn main" disabled={!mo || dH > 0} onClick={() => lam(hoiTham(g, id))}><span>Hỏi thăm</span><small>{dH ? `Còn ${dH} ngày nữa` : 'Không tốn tiền'}</small></button><button className="btn" disabled={!mo || dM > 0 || g.cash < t.gia} onClick={() => lam(muaUngHo(g, id), t.gia)}><span>{t.mon}</span><small>{dM ? `Còn ${dM} ngày nữa` : fmt(t.gia)}</small></button></div>
    <div className="sec"><h3>{m ? 'Quen rồi nên' : 'Quen mặt thì'}</h3><p>{L.d}.</p>{t.k === 'sua' ? <p className="sm">{botSua(g) < 1 ? `Đang bớt ${Math.round((1 - botSua(g)) * 100)}% tiền sửa đồ.` : 'Chưa được bớt.'}</p> : <button className="btn full" disabled={!!v || !mo} onClick={() => lam(nhoViec(g, id))}>{L.t}{v ? `: ${v.toLowerCase()}` : ''}</button>}{t.k !== 'sua' && <p className="sm">Quen mặt nhờ được 60 ngày một lần, thân thiết thì 30 ngày.</p>}</div>
  </Sheet>;
}
