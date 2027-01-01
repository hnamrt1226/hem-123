export type Attr = 'dry' | 'cool' | 'quiet' | 'light' | 'net' | 'kitchen' | 'wc' | 'store' | 'safe' | 'green' | 'social' | 'clean' | 'park' | 'desk';
export type Attrs = Record<Attr, number>;
export type Term = 0 | 6 | 12;
export interface Person { id: string; n: string; from?: string; look: number; job: string; shift: string; trait: string; habit: string; goal: string; off: number; age: 'kid' | 'young' | 'adult' | 'old' }
export interface HH {
  id: string; name: string; mem: string[]; type: string; taste: string; hobby: string; tags: string[]; line: string; secret: string; cast?: string;
  inc: number; want: number; ok: number; max: number; pub: [number, number]; buf: number; payday: number; pay: 'auto' | 'remind' | 'payday' | 'partial';
  bikes: number; pet: string; petName?: string; /** thú theo đúng người này */ petCh?: string; /** thú của người dọn về ở chung */ pet2?: { k: string; n: string; ch: string }[]; st: 'app' | 'in' | 'out'; since: number; sat: number; /** điểm hài lòng lúc đầu tháng */ s0?: number; why: string[]; low: number; late: number; onTime: number; gp: number;
  /** đang mất việc, giữ mức cũ để khi có việc thì trở lại */ mat?: { d: number; inc: number; ok: number; max: number }; own: string[]; mods: { a: number; until: number; why: string }[]; memo: { d: number; t: string }[]; rel: Record<string, number>; seen: string[];
}
export interface Neg { tpl?: string; round: number; price: number; dep: number; term: Term; prepay: number; gift: string[]; move: string; say: string; /** vì sao khách trả lời vậy */ vi?: string; /** p: giá mình vừa đòi, o: giá khách trả lần trước */ kq?: { p: number; o: number }; offer: number; slot?: string; dep2?: 0 | 1 | 2; term2?: Term; log: { me: boolean; t: string }[]; st: 'moi' | 'xem' | 'ban' | 'chot' | 'thoi' }
export interface Guest { h: string; unit: string; until: number; style: string; hag: number; urg: number; depMax: number; must: string; need: Record<string, number>; hate: string; term: Term; startIn: number; pin?: boolean; hold?: boolean; neg: Neg }
export interface Fin { t: number; w: number; b?: boolean; /** ngày lắp */ d?: number }
export interface Unit { /** gác lửng bậc 1 tới 5, không có thì bỏ trống */ gac?: number; id: string; f: number; c: number; w: number; h: number; k: string; st: 'home' | 'fac' | 'shop' | 'frame' | 'build' | 'leak'; fin: Record<string, Fin>; vac: number; next: number; q: number; paid?: boolean; hist: { d: number; t: string }[] }
export interface RoomCon { id: string; u: string; h: string; rent: number; dep: number; term: Term; start: number; end: number | null; st: 'active' | 'ended'; leave: null | { day: number; early: boolean; why: string; refund: boolean; /** chủ trọ mời: a dọn ngay, b cuối tháng, c hết hợp đồng */ moi?: 'a' | 'b' | 'c' }; asked?: boolean; /** ngày dọn vào phòng đang ở, có khi đổi phòng giữa chừng */ vao?: number; nextRent?: { rent: number; day: number }; /** hạn đóng dời thêm mấy ngày */ hen?: number; cut?: { pct: number; until: number } }
export interface Vendor { id: string; n: string; look: number; cap: number; reg: number; hag: number; h?: string }
export interface StallCon { id: string; spot: string; model: string; v: Vendor; from: number; to: number; days: number; small: boolean; mode: 'fix' | 'pct'; fee: number; pct: number; start: number; end: number; st: 'active' | 'ended'; /** bắt đầu tính tiền từ ngày này */ ng?: number; /** tiền đã dồn, tối cuối tháng mới vào quỹ */ cho?: number; /** ván cũ trả theo ngày: ngày nhận cuối và số đã nhận */ pd?: number; pa?: number; rev: number; profit: number; lossM: number; blocked: number; boom: { a: number; until: number }[]; hist: { m: string; rev: number; profit: number; fee: number }[] }
export interface SignCon { id: string; spot: string; partner: string; price: number; start: number; end: number; off: number; payer: 'ho' | 'minh'; excl: boolean; lit: boolean; st: 'active' | 'ended'; /** bắt đầu tính tiền từ ngày này */ ng?: number; /** tiền đã dồn, tối cuối tháng mới vào quỹ */ cho?: number; /** cấp biển lúc ký */ lv?: number; /** đã dời chỗ, che bớt */ ne?: number; /** nghiêng, rách chữ */ rach?: boolean }
export interface Offer { id: string; kind: 'stall' | 'sign'; until: number; model: string; v?: Vendor; spot: string; price: number; pct: number; from: number; to: number; months: number; excl?: boolean; lit?: boolean; payer?: 'ho' | 'minh'; off?: number; tet?: boolean; note: string; tries: number; back?: { mode: 'fix' | 'pct'; price: number; pct: number; months: number } }
export type InvKind = 'thue' | 'dien' | 'san' | 'bien' | 'khac';
export interface Invoice { key: string; con: string; who: string; at: string; ym: string; kind: InvKind; label: string; amt: number; paid: number; ready: number; due: number; st: 'open' | 'paid' | 'bad'; reminded?: number; defer?: boolean; put?: boolean; pays: { id: string; d: number; a: number }[]; day: number }
export interface Tx { id: string; d: number; k: string; a: number; e: number; at: string; note: string; ref?: string }
export interface Job { id: string; kind: 'unit' | 'slot' | 'sys' | 'roof' | 'floor' | 'split' | 'leak' | 'merge'; units: string[]; k: string; n: string; v?: any; cost: number; days: number; left: number; crew: Crew; began: number | null }
export type Crew = 'thuong' | 'nhanh' | 'kiem';
export interface Msg { id: string; d: number; kind: string; title: string; ref: string; until: number; data?: any; done: boolean; read: boolean; urgent?: boolean; res?: string; eff?: { t: string; k: 1 | 0 | -1; cu?: boolean }[]; big?: boolean }
export interface ArcRun { id: string; scene: string; next: number; roles: Record<string, string>; start: number; path: string[]; log?: Step[]; msg?: string }
/** Một hồi đã qua: s hồi, c lựa chọn, r kết quả */
export interface Step { s: string; c: string; r: string }
export interface Alum { h: string; n: string; look: number; job: string; unit: string; from: number; to: number; how: string; tags: string[]; cast?: string }
export interface Vow { id: string; h: string; what: string; by: number; st: 'open' | 'kept' | 'broken' }
export interface Market { dan: number; cap: number; ghep: number; mb: number; dat: number; foot: number; job: number; riv: number }
export interface Bld { cols: number; floors: number; units: Unit[]; sys: Record<string, { d: number }>; dec: string[]; roof: { id: string; c: number }[] }
export interface Policy { dep: 0 | 1 | 2; term: Term; pet: boolean; late: 'mem' | 'vua' | 'chat'; maint: boolean; /** thu điện nước giá cao, lời gấp đôi */ dienCao?: boolean; /** phí gửi xe một chiếc mỗi tháng */ xe?: number; /** phí một lượt gửi của khách ngoài */ xeLuot?: number }
/** Một cặp người. Các con số là ẩn, giao diện chỉ hiện tên quan hệ đã lộ. [0] là phía a, [1] là phía b nên có thể lệch nhau. */
export interface Pair { a: string; b: string; fr: number; k: number; l: [number, number]; t: number; f: number; p: [number, number]; x: [number, number]; s: [number, number]; tinh: '' | 'timhieu' | 'yeu' | 'chung' | 'cuoi'; gh: number; tg: string[]; n: number; d0: number; st: number; seen: boolean; mem: { d: number; t: string }[]; cs?: string; dt?: number; dy?: number; dc?: number; ex?: number; hc?: number; cuoi?: number }
export interface Soc { p: Record<string, Pair>; ym: string; hap: number; big: number; last: number; now?: { t: number; who: [string, string]; tx: [string, string]; em: string }; q: { id: string; a: string; b: string; d: number }[]; /** cặp đôi chờ căn hộ gộp xong */ wait: { h: string; u: string; rent: number; d: number }[] }
/** Một món đang hỏng. u là phòng hoặc 'chung', k là mã trong bảng, hen là ngày thợ tới, them là phần tiền tăng vì tự sửa hụt */
export interface Hong { id: string; k: string; u: string; d: number; hen?: number; them?: number; bac?: number }
export interface Game {
  /** người làm thuê: ngày nhận việc, tháng đã trả lương, số việc và tiền thu trong tháng */ nv?: Partial<Record<'quanly' | 'tho' | 'don', { d: number; m: string; n: number; a: number }>>;
  hong?: Hong[];
  /** khách đang chờ phòng hợp để đổi */ cho?: { h: string; why: string; d: number }[];
  /** thân với chủ tiệm nào: điểm, ngày hỏi thăm, mua, nhờ gần nhất */ ban?: Record<string, { p: number; hoi: number; mua: number; nho: number }>;
  soc?: Soc; /** khu phố của nhà trọ này, trống là hẻm cũ */ khu?: string; /** giờ cuối đã tính khi khu này chạy ngầm */ gioN?: number; /** các khu trọ khác, chạy ngầm; chỉ khu đang mở có danh sách này */ lo?: Game[]; /** ai có mặt trong từng tấm ảnh kỷ niệm */ anh?: Record<string, { d: number; tang: number; who: { id: string; n: string; look: number; job: string; age: string }[] }>; /** ngày mua từng khu */ muaNgay?: Record<string, number>;
  me?: { n: string; nu: boolean }; v: number; id: string; name: string; seed: number; ctx: string; tick: number; nid: number; bn: string;
  /** cash gồm cả tiền cọc đã nhận; esc chỉ ghi nhớ phần cọc còn phải trả; cx: bản lưu đã tính theo cách này */
  cash: number; esc: number; cash0: number; esc0: number; cx?: 1; b: Bld; pol: Policy;
  people: Record<string, Person>; hhs: Record<string, HH>; con: RoomCon[]; stalls: StallCon[]; signs: SignCon[]; ext: { id: string; n: string; mode: number; own: boolean; since: number; last: number }[];
  inv: Invoice[]; led: Tx[]; books: Record<string, Record<string, number>>; pl: Record<string, Record<string, number>>;
  jobs: Job[]; guests: Guest[]; offers: Offer[]; batch: number; recent: string[]; castSeen: Record<string, number>; lastCast: number;
  rep: number; foot: number; mk: Market; mk0: Market; town: string[]; truth: Record<string, boolean>; flags: Record<string, number>;
  /** những chuyện kéo theo gần đây, để khỏi lặp */ kq?: string[];
  mods: { attr: Attr; a: number; until: number }[]; mon: { label: string; a: number; until: number }[];
  msgs: Msg[]; chat: { d: number; m: number; who: string; look: number; t: string; h?: string }[];
  arcs: ArcRun[]; done: Record<string, { end: string; d: number; name: string; log?: Step[] }>; ev: Record<string, number>; evN: Record<string, number>; follow: { id: string; d: number; h?: string }[]; lastStory: number; lastBig: number; vig: Record<string, number>; hhEv: Record<string, number>;
  scene: { id: string; t: number; who: string[] } | null; alumni: Alum[]; vows: Vow[]; loan: { left: number; per: number } | null; bank?: { amt: number; left: number; per: number; miss: number } | null; goals: Record<string, number>;
  /** sảnh dịch vụ: tiền và lượt hôm nay, tháng này của từng máy */ dv?: Record<string, { d: number; a: number; n: number; m: string; ma: number; mn: number }>;
  yearly: { y: number; in: number; out: number; come: number; go: number; story: string[]; units: number }[]; ys: { come: number; go: number; story: string[]; in: number; out: number };
  stats: { signed: number; left: number; forfeit: number; defer: number };
}
