/** Bộ đọc truyện dạng văn bản. Xem docs/VIET-TRUYEN.md để thêm tuyến mới mà không sửa code. */
export interface Choice { t: string; req: string; fx: string; next: string; res?: string; /** kết quả khác, w phần trăm */ alt?: { w: number; fx: string; res: string }[] }
export interface Line { who: string; t: string }
export interface Scene { id: string; days: number; lines: Line[]; ch: Choice[] }
export interface End { id: string; name: string; fx: string; text: string }
export type ArcKind = 'dai' | 'lon' | 'kt' | 'nho' | 'rieng';
export interface Arc { id: string; n: string; kind: ArcKind; cond: string; roles: Record<string, string>; truth: Record<string, number>; first: string; alt?: string; scenes: Record<string, Scene>; ends: Record<string, End> }
export interface Ev { id: string; n: string; cond: string; roles: Record<string, string>; lines: Line[]; ch: Choice[]; rar: number; once?: boolean; fu?: boolean; /** ro = rắc rối, lam = làm ăn, vui = đời sống, tinh = tình cảm */ cat: string; pic: string }
const line = (l: string): Line => { const m = /^([a-zA-Z_]+): (.*)$/.exec(l); return m ? { who: m[1], t: m[2] } : { who: '_', t: l }; };
const roles = (s = '') => Object.fromEntries(s.split(';').filter(Boolean).map((x) => { const i = x.indexOf(':'); return [x.slice(0, i), x.slice(i + 1)]; }));
export function parseArcs(txt: string): Arc[] {
  const out: Arc[] = []; let a!: Arc, sc: Scene | null = null, en: End | null = null;
  for (const l of txt.replace(/\r/g, '').split('\n')) {
    if (!l.trim()) continue;
    if (l[0] === '#') { const [id, n, kind, cond = '', r = '', tr = ''] = l.slice(2).split('|'); a = { id, n, kind: kind as ArcKind, cond, roles: roles(r), truth: Object.fromEntries(tr.split(';').filter(Boolean).map((x) => { const [k, p] = x.split('='); return [k, +p]; })), first: '', scenes: {}, ends: {} }; out.push(a); sc = en = null; }
    else if (l[0] === '@') { const [id, d] = l.slice(1).split('|'); sc = { id, days: +d, lines: [], ch: [] }; en = null; a.scenes[id] = sc; if (!a.first) a.first = id; if (id === 'alt') a.alt = id; }
    else if (l[0] === '=') { const [id, name, fx = ''] = l.slice(1).split('|'); en = { id, name, fx, text: '' }; sc = null; a.ends[id] = en; }
    else if (l[0] === '*' && sc) { const [t, req = '', fx = '', next = ''] = l.slice(1).split('|'); sc.ch.push({ t, req, fx, next }); }
    else if (en) en.text += (en.text ? ' ' : '') + l; else if (sc) sc.lines.push(line(l));
  }
  return out;
}
export function parseEvents(txt: string): Ev[] {
  const out: Ev[] = []; let e!: Ev, cat = '';
  for (const l of txt.replace(/\r/g, '').split('\n')) {
    if (!l.trim()) continue;
    if (l[0] === '%') cat = l.slice(1).trim(); else if (l[0] === '^') e.pic = l.slice(1);
    else if (l[0] === '#') { const [id, n, cond = '', r = ''] = l.slice(2).split('|'); e = { id, n, cond, roles: roles(r), lines: [], ch: [], rar: 0, cat, pic: '' }; out.push(e); }
    else if (l[0] === '~') { const [w, fx = '', res = ''] = l.slice(1).split('|'), c = e.ch[e.ch.length - 1]; (c.alt ??= []).push({ w: +w, fx, res }); }
    else if (l[0] === '*') { const [t, req = '', fx = '', res = ''] = l.slice(1).split('|'); e.ch.push({ t, req, fx, next: '', res }); }
    else e.lines.push(line(l));
  }
  return out;
}
export const nexts = (n: string) => n.split('/').filter(Boolean).map((x) => { const m = /^\[(.+?)\](.+)$/.exec(x); return m ? { c: m[1], to: m[2] } : { c: '', to: x }; });
