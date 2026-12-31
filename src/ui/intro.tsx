import { fill } from '../core/me';
import { useEffect, useState } from 'react';
import { AIM, INTRO } from '../content/intro';
import { BAY, HAN, introArt, you } from '../render/intro';
import { portrait } from '../render/people';
import { FaceN, I, Pix } from './bits';
import { back, closeAll, persist, S } from './store';
const Who = ({ n }: { n: string }) => (n === 'Dì May' ? <FaceN n={n} look={87} /> : <span className="por"><Pix c={portrait(n === 'Bạn' ? you(S.g?.me?.nu) : n === 'Hân' ? HAN() : BAY())} /></span>);
/** Truyện mở đầu: tự mở một lần cho mỗi ván, xem lại được ở mục Cốt truyện */
export function Intro() {
  const [i, setI] = useState(0), [f, setF] = useState(0), g = S.g!, P = INTRO[i], L = P.l.filter(([, t]) => g.me || !/\{tro\}|\} đặt/.test(t)), end = i === INTRO.length - 1;
  useEffect(() => { if (!S.opt.motion) return; const t = setInterval(() => setF((x) => 1 - x), 600); return () => clearInterval(t); }, []);
  const done = () => { S.g!.flags.mo = 1; void persist(); if (S.stack.length > 1) back(); else closeAll(); };
  return <div className="intro" role="dialog" aria-modal="true" aria-label="Truyện mở đầu"><div className="iw">
    <div className="ih"><span aria-label={`Trang ${i + 1} trên ${INTRO.length}`}>{INTRO.map((p, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</span>{!end && <button className="sk" onClick={done}>Bỏ qua</button>}</div>
    <Pix c={introArt(end ? 'nguoi' : P.art, f, g.me?.nu)} label={P.n} />
    <div className="it" key={i}><h2>{P.n}</h2>{L.map(([n, t], k) => n ? <div key={k} className={n === 'Bạn' ? 'say me' : 'say'}>{n !== 'Bạn' && <Who n={n} />}<div className="bub"><b>{n === 'Bạn' ? g.me?.n ?? n : n}</b>{fill(g, t)}</div>{n === 'Bạn' && <Who n={n} />}</div> : <p key={k}>{fill(g, t)}</p>)}{end && <div className="aim">{AIM.map((a) => <p key={a}><I k="play" s={12} />{fill(g, a)}</p>)}</div>}</div>
    <div className="if">{i > 0 && <button className="btn" onClick={() => setI(i - 1)}>Lùi</button>}<button className="btn main" onClick={() => (end ? done() : setI(i + 1))}>{end ? 'Nhận chìa khoá' : 'Tiếp'}</button></div></div></div>;
}
