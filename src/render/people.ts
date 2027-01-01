/** Một bộ khung cho mọi người: ghép lớp của bộ asset, xoay tay, gập chân. Mỗi thế 2 khung, dùng lại cho cả game. */
import { hash } from '../core/rng';
import { BOY, GIRL } from '../content/people';
import { mk, round, R, spr, type Cv, type Cx } from './px';
export interface Kit { map: Map<string, any>; atlas: HTMLImageElement; manifest: any }
let kit!: Kit; export const setKit = (k: Kit) => { kit = k; cache.clear(); }; export const kitReady = () => !!kit; export const getKit = () => kit;
export type Look = Record<'skin' | 'hair' | 'face' | 'top' | 'bottom' | 'shoes' | 'hat' | 'detail' | 'extra' | 'hand', string> & { kid?: boolean; tall?: number };
export type Fit = 'home' | 'work' | 'sleep' | 'out' | 'rain';
const FACE_JOB: [RegExp, Partial<Look>][] = [[/văn phòng|kế toán|lưu trữ|phiên dịch|lập trình/, { top: 't1', extra: 'a1', bottom: 'b0c6' }], [/điều dưỡng|y$/, { top: 't1c5', extra: 'a1', detail: 'd2' }], [/bảo vệ/, { top: 't7c3', hat: 'm1' }], [/giao|tài xế|xe/, { top: 't4', hat: 'm2' }], [/bếp|bánh|pha chế|quán|mắm/, { extra: 'a2' }], [/thợ|công nhân|hồ|kho|kiểm định/, { top: 't7' }], [/ảnh/, { extra: 'a4' }], [/sinh viên|học|thực tập|nghiên cứu/, { extra: 'a0' }], [/siêu thị|bán/, { top: 't7c0' }], [/nhạc|đàn|hát|chương trình|lồng tiếng/, { hat: 'm4' }], [/hoa/, { hat: 'm5' }]];
const FIXED: Record<string, Partial<Look>> = { 'Dì May': { hair: 'h8c3', top: 't6c4', bottom: 'b3c6', skin: 's1', detail: 'd6', extra: '', hat: '' }, 'Cô Hạnh': { hat: 'm0', extra: 'a2', top: 't6c1', hair: 'h2c0' }, 'Phong shipper': { hat: 'm2', top: 't4c0', hand: 'p3' }, 'Chú Sáu thợ': { hat: 'm1', top: 't7c2', detail: 'd4', hair: 'h7c3' }, 'Ông Ba tổ trưởng': { hair: 'h7c3', detail: 'd0', top: 't1c5', extra: 'a1' }, 'Bà Tư tạp hoá': { hair: 'h8c3', top: 't6c0', extra: 'a2' }, 'Nhàn bán trà': { hat: 'm7', extra: 'a2', top: 't0c1' }, 'Mẫn điện nước': { hat: 'm1', top: 't7c3' }, 'Chị Lài cà phê': { hair: 'h1c1', extra: 'a2', top: 't0c4' }, 'Anh Tín quảng cáo': { extra: 'a6', top: 't1c5', detail: 'd1', hair: 'h10c0' } };
const GIRLH = [1, 2, 3, 4, 8, 9, 11, 5];
/** Ngoại hình cố định theo mã người, không random lại khi vẽ */
export function lookOf(id: string, look: number, o: { name?: string; age?: string; job?: string; fit?: Fit } = {}): Look {
  const h = (k: string, n: number) => hash('nh', id, look, k) % n, old = o.age ? o.age === 'old' : look >= 84, kid = o.age === 'kid', col = h('tc', 8);
  let hair = [0, 7, 10, 6, 5, 11, 1, 2, 3, 4, 8, 9][h('hr', 12)]; const dye = old ? 3 : [0, 0, 0, 1, 1, 2, 4, 5][h('dy', 8)]; if (old && [3, 4, 9].includes(hair)) hair = 8; const nm = o.name ?? '', w = nm.split(' ').pop()!, boy = /^(Chú|Ông|Anh|Thầy) /.test(nm) || BOY.has(w), girl = /^(Cô|Bà|Chị|Má|Út) /.test(nm) || GIRL.has(w); if (boy && !GIRLH.every((q) => q !== hair)) hair = [0, 7, 10, 6][h('hb', 4)]; if (girl && !GIRLH.includes(hair)) hair = old ? 8 : GIRLH[h('hg', GIRLH.length)];
  const L: Look = { skin: 's' + [0, 1, 1, 2, 2, 3, 3, 4][h('sk', 8)], hair: `h${hair}c${dye}`, face: 'e' + [0, 0, 1, 5, 0, 11][h('fc', 6)], top: `t${old ? [6, 1, 5][h('tp', 3)] : [0, 1, 2, 3, 4, 5][h('tp', 6)]}c${col}`, bottom: `b${old ? 3 : [0, 0, 1, 2, 3][h('bt', 5)]}c${[6, 6, 3, 1, 5, 7][h('bc', 6)]}`, shoes: `q${old ? 1 : h('sh', 2)}c${h('sc', 8)}`, hat: h('ht', 9) === 0 ? 'm' + [1, 3, 5, 6, 7][h('hk', 5)] : '', detail: h('dt', 3) === 0 ? 'd' + [0, 0, 1, 4, 5, 6][h('dk', 6)] : '', extra: '', hand: '', kid, tall: kid ? 0 : h('tl', 3) };
  if (o.fit === 'home') { L.top = `t${old ? [6, 0, 5][h('ho', 3)] : [0, 0, 2, 3, 5][h('ho', 5)]}c${col}`; L.bottom = `b${hair === 2 || hair === 9 ? 2 : 1}c${h('hb', 8)}`; L.shoes = `q1c${h('sc', 8)}`; L.hat = ''; }
  if (o.fit === 'sleep') { L.top = `t${[5, 3, 6][h('sl', 3)]}c${[3, 4, 5][h('sm', 3)]}`; L.bottom = 'b3c5'; L.hat = ''; L.detail = ''; }
  if (o.fit === 'work' && o.job) for (const [r, x] of FACE_JOB) if (r.test(o.job)) { Object.assign(L, x); if (L.top.length < 3) L.top += 'c' + col; if (L.hat && L.hat !== 'm5' && [3, 4, 8, 9].includes(hair)) L.hair = `h6c${dye}`; break; }
  if (o.fit === 'out') { L.extra = 'a' + [0, 3, 4, 5, 7][h('ex', 5)]; } if (o.name && FIXED[o.name]) Object.assign(L, FIXED[o.name]); return L;
}
/** tên|chân|tay T,P khung 1|khung 2|mặt|đồ@x,y|nhún (chân: s đứng, i ngồi, b quay lưng, k quỳ) */
const PT = `dung|s|0,0|0,0|||1
vay|s|0,150|0,120|e5||0
ngoi|i|0,0|0,0|||0
lam|i|-35,-35|-35,-20|e11||0
dt|s|0,-60|0,-60|e1|phone@12,24|0
dtngoi|i|0,-60|0,-60|e1|phone@12,28|0
an|i|-30,-70|-30,-110|e1|bowln@11,33|0
uong|s|0,-60|0,-130|e1||0
doc|i|-40,-40|-40,-40|e2|bookh@11,33|0
ngugat|i|0,0|0,0|e6||1
nau|b|60,60|40,75|||0
rua|b|40,40|55,55|||0
quet|s|-30,50|-50,30||broom@25,18|0
phoi|b|150,150|130,160|||0
nhay|s|150,60|60,150|e5||2
hat|s|0,-120|60,-120|e3||1
dan|i|-30,-50|-30,-20|e1|guitarh@5,33|0
game|i|-40,-40|-30,-50|e5|gamepad@13,34|0
ta|s|170,170|100,100|e4||1
noi|s|0,50|30,0|e5||0
cuoi|s|20,20|30,30|e1||2
hoanho|s|160,160|140,140|e5||3
tuoi|s|0,60|0,70|e1|watercan@28,27|0
be|s|-60,-60|-60,-60||boxes@4,24|0
chup|s|-70,-70|-70,-70||cam|0
buon|s|0,0|0,0|e7||0
o|s|0,-150|0,-150||umbrella@8,-14|0
yoga|i|90,90|160,160|e6||0
vuot|i|0,-40|0,-60|e1||0
ban|s|-30,40|-50,-40|e1||0
sua|k|-50,-50|-30,-70|||0
duoi|s|60,60|100,100|e2||1
cau|s|0,120|0,40|e5||2
ve|b|0,110|0,70|||0
soi|b|0,130|0,150|||0
ngam|b|0,0|0,0|||0
boi|k|90,60|60,90|e1||2
ngoiban|i|-30,40|-50,-40|e5||0`;
interface Pose { leg: string; a: [number, number][]; face: string; prop: string; px: number; py: number; bob: number } export const POSE: Record<string, Pose> = {};
for (const l of PT.split('\n')) { const [n, leg, a, b, face, pr, bob] = l.split('|'), [k, at] = (pr || '').split('@'), [px, py] = (at || '0,0').split(',').map(Number); POSE[n] = { leg, a: [a, b].map((s) => s.split(',').map(Number) as [number, number]), face, prop: at ? k : '', px, py, bob: +bob }; }
export const PW = 72, PH = 72, AX = 36, AY = 64; const OX = 20, OY = 18; let cache = new Map<string, Cv>();
const sub = (x: Cx, slot: string, key: string, f: number, cx: number, cy: number, cw: number, ch: number, dx = 0, dy = 0) => { if (!key) return; const a = kit.map.get(`actor/${slot}/${key}_${f}`) ?? kit.map.get(`actor/${slot}/${key}`); if (!a) return; x.drawImage(kit.atlas, a.rect[0] + cx, a.rect[1] + cy, cw, ch, OX + cx + dx, OY + cy + dy, cw, ch); };
/** Xoay xong mép bị nhoè như bóng mờ: điểm nào mờ thì bỏ hẳn, còn lại tô đặc */
function net(c: Cv, q: Cx) { const m = q.getImageData(0, 0, c.width, c.height), D = m.data; for (let i = 3; i < D.length; i += 4) D[i] = D[i] < 120 ? 0 : 255; q.putImageData(m, 0, 0); }
export function drawLook(x: Cx, L: Look, pose = 'dung', f = 0, walk = -1, blink = false, face = '') {
  const P = POSE[pose] ?? POSE.dung, sit = P.leg === 'i' || P.leg === 'k', back = P.leg === 'b', wf = walk >= 0 ? walk : 0, [aL, aR] = walk >= 0 ? (L.hand || pose === 'be' ? P.a[0] : ([[0, 0], [12, -12], [0, 0], [-12, 12]][wf] as [number, number])) : P.a[f], drop = (L.kid ? 7 : 2 - (L.tall ?? 1)) + (sit ? (P.leg === 'k' ? 6 : 5) : 0) - (P.bob && f ? P.bob : 0), up = P.bob >= 2 && f && !sit ? -P.bob : 0;
  if (!back) { sub(x, 'back', L.hair, 0, 0, 0, 32, 48, 0, drop); }
  // chân: khi ngồi chỉ còn ống chân, khi thấp thì thân che bớt
  const top = sit ? 38 : 33; for (const [s, k] of [['skin', L.skin], ['bottom', L.bottom], ['shoes', L.shoes]]) if (s === 'skin' && top < 36) { sub(x, s, k, wf, 9, top, 14, 36 - top, 0, up); sub(x, s, k, wf, 0, 36, 32, 12, 0, up); } /* hàng 33 tới 35 của lớp da có hai bàn tay buông, vẽ vào là thừa tay */ else sub(x, s, k, wf, 0, top, 32, 48 - top, 0, up);
  if (sit && P.leg === 'i') { sub(x, 'bottom', L.bottom, 0, 0, 33, 32, 6, 0, 4); }
  sub(x, 'skin', L.skin, 0, 0, 0, 32, 25, 0, drop); sub(x, 'skin', L.skin, 0, 9, 25, 14, 10, 0, drop); if (!back) sub(x, 'face', blink ? 'e6' : face || P.face || L.face, 0, 0, 0, 32, 48, 0, drop); sub(x, 'bottom', L.bottom, 0, 0, 33, 32, 5, 0, drop); sub(x, 'top', L.top, 0, 9, 0, 14, 48, 0, drop);
  if (!back) { sub(x, 'extra', L.extra, 0, 0, 0, 32, 48, 0, drop); sub(x, 'detail', L.detail, 0, 0, 0, 32, 48, 0, drop); sub(x, 'hair', L.hair, 0, 0, 0, 32, 48, 0, drop); } else sub(x, 'back', L.hair, 0, 0, 0, 32, 48, 0, drop); sub(x, 'hat', L.hat, 0, 0, 0, 32, 48, 0, drop);
  for (const r of [0, 1]) { const ang = r ? -aR : aL, X = r ? 21 : 6, px = OX + (r ? 23 : 9), py = OY + 26 + drop; const ve = (q: Cx) => { sub(q, 'skin', L.skin, 0, X, 26, 5, 10, 0, drop); sub(q, 'top', L.top, 0, X, 24, 5, 12, 0, drop); }; if (!ang) ve(x); else { const [c, q] = mk(PW, PH); q.translate(px, py); q.rotate((ang * Math.PI) / 180); q.translate(-px, -py); ve(q); net(c, q); x.drawImage(c, 0, 0); } }
  if (P.prop) { const c = spr(P.prop); if (c) x.drawImage(c, OX + P.px, OY + P.py + drop - (sit ? 5 : 0)); } if (L.hand && !P.prop && walk >= 0) sub(x, 'hand', L.hand, 0, 0, 0, 32, 48, 0, Math.max(0, drop - 2));
}
const lk = (L: Look) => `${L.skin}${L.hair}${L.top}${L.bottom}${L.shoes}${L.hat}${L.detail}${L.extra}${L.hand}${L.face}${L.kid ? 'k' : ''}${L.tall}`;
/** cỡ trẻ nhỏ so với người lớn */
export const BE = .74;
export function person(L: Look, pose = 'dung', f = 0, walk = -1, blink = false, face = ''): Cv { const id = `${lk(L)}|${pose}|${f}|${walk}|${blink ? 1 : 0}|${face}`; let c = cache.get(id); if (!c) { if (cache.size > 2600) cache = new Map(); const [cv, x] = mk(PW, PH); if (L.kid) { /* trẻ nhỏ: cả người thu lại, chân vẫn chạm sàn */ const [b, y] = mk(PW, PH); drawLook(y, L, pose, f, walk, blink, face); x.imageSmoothingEnabled = false; x.drawImage(b, Math.round(AX * (1 - BE)), Math.round(AY * (1 - BE)), Math.round(PW * BE), Math.round(PH * BE)); } else drawLook(x, L, pose, f, walk, blink, face); cache.set(id, (c = cv)); } return c; }
/** Nằm: xoay cả người, đắp chăn theo màu giường */
export function lying(L: Look, f: number, blanket: string): Cv { const id = `${lk(L)}|nam|${f}|${blanket}`; let c = cache.get(id); if (!c) { const [cv, x] = mk(60, 34), src = person({ ...L, hat: '', extra: '', hand: '', kid: false, tall: 2 }, 'dung', 0, -1, true); x.save(); x.translate(0, 34); x.rotate(-Math.PI / 2); x.drawImage(src, 18, 14, 36, 44, 2, 0, 36, 44); x.restore(); round(x, 21, 10 - f, 38, 20 + f, blanket); R(x, 24, 13 - f, 4, 14, 'L'); for (let i = 32; i < 56; i += 7) R(x, i, 15 + (i % 3), 2, 2, 'W'); if (L.kid) { const [b, y] = mk(60, 34); y.imageSmoothingEnabled = false; y.drawImage(cv, 8, 9, 45, 25); cache.set(id, (c = b)); } else cache.set(id, (c = cv)); } return c; }
/** chân dung cho bảng và tin nhắn */
export function portrait(L: Look, face = ''): Cv { const id = lk(L) + '|p' + face; let c = cache.get(id); if (!c) { const [cv, x] = mk(32, 32); x.drawImage(person({ ...L, kid: false, tall: 2, hand: '' }, 'dung', 0, -1, false, face), OX, OY - 1, 32, 32, 0, 0, 32, 32); cache.set(id, (c = cv)); } return c; }
/** việc:thế:nhãn */
export const ACT: Record<string, { p: string; n: string }> = Object.fromEntries(`giat:rua:giặt đồ|tapta:ta:tập tạ|docsach:doc:đọc sách|choigame:game:chơi game|hat:hat:hát karaoke|tamchuyen:noi:tám chuyện|xemphim:ngoi:xem phim|hocbai:lam:học bài|gophim:lam:gõ máy tính|timdo:soi:tìm đồ|nhanhang:be:nhận hàng|vuotve:vuot:vuốt ve thú cưng|xaonau:nau:nấu ăn|bida:cau:chơi bida|bongban:cau:đánh bóng bàn|yoga:yoga:tập yoga|ngu:nam:ngủ|chupanh:chup:chụp ảnh|danhdan:dan:đánh đàn|livestream:vay:livestream|mayva:lam:may vá|choido:hoanho:chơi đồ chơi|vetranh:ve:vẽ tranh|muanuoc:soi:chọn đồ ở máy bán hàng|gapthu:soi:gắp thú|uongcafe:uong:uống cà phê|ankem:uong:ăn kem|massage:ngugat:nằm ghế massage|ngamca:ngam:ngắm cá|soiguong:soi:soi gương|docbao:ngam:đọc bảng tin|ngoichoi:ngoi:ngồi chơi|nam:ngugat:nằm võng|danhco:ngoiban:đánh cờ|honggio:duoi:hóng gió|tuoicay:tuoi:tưới cây|ngamcay:ngam:ngắm cây|dattxe:dung:dắt xe|dibo:dung:đi dạo|bomxe:sua:bơm xe|chomeoan:sua:cho mèo ăn|phoido:phoi:phơi đồ|ngamhoanghon:ngam:ngắm hoàng hôn|nuong:nau:nướng đồ ăn|caulong:cau:đánh cầu lông|boi:boi:bơi|ngamsao:ngam:ngắm sao|choithucung:cuoi:chơi với thú cưng|an:an:ăn cơm|dt:dtngoi:bấm điện thoại|goidien:dt:gọi điện về nhà|quet:quet:quét nhà|gapdo:soi:gấp đồ vào tủ|xemtv:ngoi:xem tivi|cuaso:ngam:nhìn ra cửa sổ|wc:nam:ở trong nhà vệ sinh|trangdiem:soi:trang điểm|nghi:ngoi:nghỉ một chút|duoi:duoi:vươn vai|cat:ban:chuẩn bị món|muc:nau:múc đồ ăn|quay:nau:quay nước mía|chien:nau:chiên đồ|tron:ban:trộn đồ|lac:cau:lắc ly|ban:ban:trông tiệm|ngoilam:lam:làm móng|sua:sua:sửa xe|buon:buon:đứng buồn|cuoi:cuoi:cười|hoanho:hoanho:reo hò|be:be:bê đồ|vay:vay:vẫy tay|nhay:nhay:nhảy|noi:noi:nói chuyện`.split('|').map((s) => { const [k, p, n] = s.split(':'); return [k, { p, n }]; }));
