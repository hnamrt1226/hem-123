import type { Attr } from '../core/types';
import { PARTNER } from './bien';
type Fx = Partial<Record<Attr, number>>;
const fx = (s: string): Fx => Object.fromEntries(s.split(' ').filter(Boolean).map((t) => { const m = /^(\w+?)([+-]\d+)$/.exec(t)!; return [m[1], +m[2]]; }));
const rows = (s: string) => s.trim().split('\n').map((l) => l.split('|'));

/* ---------- CHỈ HAI LOẠI PHÒNG ---------- */
export interface Tpl { id: string; n: string; w: number; h: number; cap: number; cost: number; days: number; rent: number; fx: Fx; d: string }
export const TPLS: Tpl[] = [
  { id: 'tro', n: 'Phòng trọ thường', w: 1, h: 1, cap: 2, cost: 22e6, days: 14, rent: 2.2e6, fx: { kitchen: 8 }, d: 'Một ô, có nhà vệ sinh riêng.' },
  { id: 'canho', n: 'Căn hộ', w: 2, h: 1, cap: 4, cost: 38e6, days: 18, rent: 4.4e6, fx: { store: 10, quiet: 6, wc: 6, light: 4, social: 4 }, d: 'Hai ô gộp lại, phòng ngủ, phòng khách, bếp và nhà tắm riêng.' }];
export const TPL = Object.fromEntries(TPLS.map((t) => [t.id, t]));
const grow = (x: number) => { const c = Math.floor(x / 104); return c * 128 + Math.round((x - c * 104) * 1.21); };

/* ---------- PHÒNG TIỆN ÍCH (25) ---------- */
export interface Fac { id: string; n: string; cost: number; fx: Fx; act: string; lay: [string, number][]; like: string[]; fee: number; run: number; d: string; noise: number }
const F = `giat|Phòng giặt sấy|26000|clean+26|giat|washer@6 washer@26 dryer@46 rack@68|giatdo,gon|90|220|Giặt không phải canh trời.|6
gym|Phòng gym mini|34000|social+8|tapta|bench@6 treadmill@40 mirror@74|vuicheo,songao|120|180|Có người tập, có người soi gương.|5
docsach|Phòng đọc sách|18000|quiet+8 desk+8|docsach|shelf@4 shelf@28 sofa@54 lampf@90|yentinh,nguoilam,coxua|0|60|Nói nhỏ thôi.|0
game|Phòng chơi game|36000|social+12 net+6|choigame|pc@6 pc@34 arcade@66|vuicheo,nguoilam|110|260|Tay cầm luôn thiếu một cái.|5
karaoke|Phòng karaoke cách âm|38000|social+14|hat|sofa@6 tv@42 mic@68 speaker@84|vuicheo,nghesi|130|240|Cách âm được chín phần, phần còn lại là bolero.|4
sinhhoat|Phòng sinh hoạt chung|16000|social+16|tamchuyen|table@8 chairp@38 sofa@52 board@90|vuicheo,giutre|0|60|Họp xóm khỏi đứng.|3
phim|Phòng chiếu phim|40000|social+13|xemphim|sofa@4 sofa@42 screen@78|vuicheo,riengtu|100|200|Bắp rang tự mang.|3
hocnhom|Phòng học nhóm|17000|desk+14 social+4|hocbai|table@6 chairp@36 table@50 board@84|nguoilam,reben|0|70|Bảng trắng luôn còn bài của ai đó.|1
lamchung|Phòng làm việc chung|30000|desk+22 net+12|gophim|desk1@4 desk1@38 plant@76 coffee@88|nguoilam|140|180|Bàn dài, ổ cắm đủ.|1
giudo|Phòng giữ đồ|14000|store+24|timdo|shelf@4 boxes@28 shelf@54 boxes@78|nhieudo|60|30|Mỗi phòng một ngăn có khoá.|0
nhanhang|Phòng nhận hàng|15000|store+8 safe+8|nhanhang|locker@6 locker@34 boxes@66|nhieudo,nguoilam|40|40|Shipper khỏi gọi bảy cuộc.|1
thucung|Phòng chăm thú cưng|20000|clean+4 social+6|vuotve|cathouse@6 tubw@36 cattree@66|vuoncay|80|90|Tắm, sấy, cắt móng, năn nỉ.|3
bepchung|Phòng bếp chung|28000|kitchen+26 social+8|xaonau|kit2@4 table@40 fridge@70 kit0@84|bepnuc,vuicheo|40|200|Ai nấu dư thì để lại một chén.|3
bida|Phòng bida|32000|social+12|bida|pool@8 cues@60 sofa@70|vuicheo|120|80|Cơ thẳng hay cong tuỳ người thua.|4
bongban|Phòng bóng bàn|20000|social+10|bongban|pingpong@14 chairp@72 board@88|vuicheo|50|40|Tiếng lóc cóc nghe riết thành quen.|5
yoga|Phòng yoga|18000|quiet+4 social+4|yoga|mat@6 mat@38 mirror@72 plant@90|songao,gon|90|50|Thở vô. Thở ra. Đừng ngủ.|0
quanly|Phòng quản lý|24000|safe+16|gophim|desk1@6 shelf@42 locker@68|giutre|0|120|Tự đối soát tiền, tự gọi thợ, tự nhắc nợ.|0
khachtham|Phòng cho khách thăm|22000|social+6|ngu|bed1@6 sofa@44 wc@88|giutre,bepnuc|150|60|Ba má lên khỏi ngủ dưới sàn.|0
chuphinh|Studio chụp ảnh|32000|light+6 social+4|chupanh|cam@8 lampf@30 backdrop@50|songao|160|110|Phông giấy, đèn dịu.|1
tapnhac|Phòng tập nhạc cách âm|34000|social+6 quiet+4|danhdan|piano@4 guitar@44 drum@60 speaker@88|nghesi|130|100|Trống đập trong này, ngoài kia vẫn ngủ.|2
live|Phòng livestream|33000|net+10|livestream|ringl@8 rack@28 boxes@60 ringl@86|nhieudo,songao|170|140|Chốt đơn không vang cả hẻm.|2
maytinh|Phòng máy tính|38000|net+8 desk+8|gophim|pc@4 pc@30 pc@56 printer@84|nguoilam,reben|90|300|In bài lúc 1 giờ sáng được.|2
mayva|Phòng may vá|19000|store+4|mayva|sewing@6 sewing@36 rack@66|giatdo,coxua|70|70|Lên lai, vá túi, chuyện phiếm.|3
treem|Phòng vui chơi trẻ em|21000|safe+8 social+10|choido|slide@6 toy@46 toy@64 matk@80|giutre|50|60|Đồ chơi mềm, tiếng cười không mềm.|6
vetranh|Phòng sáng tạo, vẽ tranh|18000|social+8 light+4|vetranh|easel@6 easel@34 table@60 plant@90|songao,mongmo|60|50|Tường được phép dính màu.|0`;
export const FACS: Fac[] = rows(F).map(([id, n, cost, f, act, lay, like, fee, run, d, noise]) => ({ id, n, cost: +cost * 1000, fx: fx(f), act, lay: lay.split(' ').map((t) => { const [k, x] = t.split('@'); return [k, grow(+x)] as [string, number]; }), like: like.split(','), fee: +fee * 1000, run: +run * 1000, d, noise: +noise }));
export const FAC = Object.fromEntries(FACS.map((f) => [f.id, f]));

/* ---------- 7 HẠNG MỤC PHÒNG THƯỜNG, THÊM 2 CỦA CĂN HỘ ---------- */
export interface Tier { n: string; cost: number; fx: Fx; kw: number; run: number; v: number; d: string }
export interface Slot { id: string; n: string; days: number; big: boolean; apt: boolean; min: number; t: Tier[] }
/** Giá đặt theo thời gian hoàn vốn mỗi bậc: khoảng 9, 13, 18, 22, 27 tháng tiền thuê tăng thêm, đã trừ 30% món cũ thu lại.
 * id|tên|ngày|cần phòng trống|chỉ căn hộ|cấp thấp nhất|… mỗi cấp: tên~giá k~tăng giá thuê k (cộng dồn)~tác dụng~kW~mô tả */
const SL = `reno|Cải tạo phòng|4|1|0|1|Tường cũ, nền xi măng~0~0~~0~Vách mỏng, nghe rõ phòng bên|Sơn chống ẩm, nền gạch~3500~250~light+6 clean+7 dry+9 safe+4 quiet+2~0~Hết ẩm mốc, bớt ồn 3 dB|Tường gạch đặc, cửa kính~7400~600~light+14 clean+11 dry+12 cool+4 safe+7 quiet+8~0~Tường gạch dày, bớt ồn 8 dB, bớt nóng 1 độ|Vách cách âm, sàn gỗ~11500~1000~light+17 clean+15 dry+14 quiet+15 cool+5 safe+10~0~Bông cách âm trong vách, bớt ồn 14 dB|Cửa kính hai lớp, trần cách âm~17500~1500~light+27 clean+19 dry+16 quiet+21 cool+7 safe+15~0~Hai lớp kính, trần cách âm, bớt ồn 20 dB
bed|Giường ngủ|0|0|0|0|Nệm mỏng trải sàn~450~50~clean+2~0~Đủ để đặt lưng|Giường sắt~1450~150~clean+4 quiet+1 store+2~0~Nệm cơ bản, khỏi nằm đất|Giường gỗ~3800~350~clean+7 quiet+4 store+4~0~Chăn gối đầy đủ|Giường bọc nệm~6400~600~clean+9 quiet+7 wc+3 store+4~0~Đầu giường đẹp, ga tốt|Giường cao cấp~9700~900~clean+11 quiet+10 wc+5 store+6~0~Đèn ngủ, tủ đầu giường đồng bộ
desk|Bàn ghế|0|0|0|0|Bàn ghế nhựa~350~50~desk+8 social+1~0~Ăn cơm, học bài đều được|Bàn ghế gỗ~1400~150~desk+16~0~Chắc chân, không cập kênh|Bàn học có kệ sách~3000~300~desk+25 store+3~0~Đèn bàn, ghế tựa|Bàn làm việc rộng~5100~500~desk+33 store+5~0~Ghế xoay, có ngăn kéo|Bàn cao cấp~8000~750~desk+42 store+7~0~Ghế công thái học, kệ và đèn hiện đại
ward|Tủ đồ|0|0|0|0|Giá treo quần áo~300~50~store+7~0~Treo được mười bộ|Tủ vải~750~100~store+14~0~Kéo khoá là gọn|Tủ gỗ hai cánh~2800~250~store+23~0~Có ngăn riêng, có khoá|Tủ lớn có gương~5000~450~store+32 wc+3 light+2~0~Ngăn kéo và gương soi|Tủ âm tường~8000~700~store+42 wc+5 clean+3~0~Kịch trần, nhiều ngăn
cool|Làm mát|1|0|0|0|Quạt treo tường~400~50~cool+10~.05~Gió một góc|Quạt trần~800~100~cool+16~.08~Mát đều cả phòng|Máy lạnh cũ~5300~400~cool+27~1.2~Mát thiệt, hơi tốn điện|Máy lạnh Inverter~7900~700~cool+33 quiet+2~.75~Tiết kiệm điện, chạy êm|Điều hoà lọc không khí~10200~1000~cool+40 quiet+4 clean+6~.8~Mát, sạch, gần như không tiếng
decor|Cây xanh & trang trí|0|0|0|0|Một chậu cây nhỏ~250~50~green+6~0~Có chút màu xanh|Cây và tranh treo~700~100~green+12 social+2 light+1~0~Bức tường bớt trống|Rèm, thảm, cây xanh~1900~200~green+17 wc+5 social+3 light+3~0~Kín đáo và ấm chân|Kệ trang trí, đèn ấm~3700~350~green+25 wc+6 light+7 social+4~0~Nhiều cây, tối lên đẹp|Góc nhà hoàn chỉnh~6300~550~green+32 wc+8 light+11 social+6~0~Mọi thứ ăn khớp với nhau
wc|Nhà vệ sinh|2|0|0|1|Cơ bản~0~0~wc+8~0~Bồn cầu, vòi nước, xô và gáo|Sạch sẽ~3500~250~wc+17 clean+5~0~Gạch mới, vòi sen, kệ để đồ|Tiện nghi~6500~550~wc+27 clean+9~0~Lavabo, gương, đèn sáng|Hiện đại~10000~900~wc+37 clean+12~.5~Máy nước nóng, vách kính, tách khô ướt|Cao cấp~15600~1350~wc+48 clean+15 green+3~.6~Gương đèn, khăn, cây xanh; căn hộ có bồn tắm
living|Phòng khách|0|0|1|1|Bàn nhỏ, ghế nhựa~1000~100~social+6~0~Đủ chỗ tiếp một người bạn|Sofa đơn, bàn trà~4200~400~social+12 clean+2~0~Ngồi là không muốn đứng|Sofa dài, tivi~8900~850~social+19 clean+3 quiet+2~.1~Có kệ tivi, có chỗ nằm|Sofa góc, tivi lớn~15300~1450~social+26 clean+5 light+4 quiet+3~.2~Thảm và đèn phòng khách|Phòng khách cao cấp~24000~2200~social+34 clean+7 light+7 quiet+5~.3~Dàn giải trí, sofa lớn, tranh đẹp
kit|Nhà bếp|1|0|1|1|Bếp đơn~2000~200~kitchen+14~.3~Bồn rửa và kệ cơ bản|Bếp điện~3900~450~kitchen+24 clean+2 store+2~.5~Tủ nhỏ, kệ gia vị|Tủ bếp, tủ lạnh mini~8000~850~kitchen+34 clean+4 store+5~.7~Có bàn sơ chế|Bếp đôi, tủ lạnh lớn~15000~1450~kitchen+44 clean+7 store+7 social+3~1~Máy hút mùi và bàn ăn|Bếp cao cấp~24000~2200~kitchen+54 clean+10 store+10 social+5~1.3~Lò nướng, đảo bếp, bàn ăn đẹp`;
export const SLOTS: Slot[] = rows(SL).map(([id, n, days, big, apt, min, ...t]) => ({ id, n, days: +days, big: big === '1', apt: apt === '1', min: +min, t: t.map((x) => { const [nn, c, v, f, kw, d] = x.split('~'); return { n: nn, cost: +c * 1000, v: +v * 1000, fx: fx(f), kw: +kw, run: 0, d }; }) }));
export const SLOT = Object.fromEntries(SLOTS.map((x) => [x.id, x])); /** Căn hộ rộng gấp đôi nên mấy món làm theo diện tích tốn gấp rưỡi, tiền thuê tăng cũng gấp rưỡi */
export const RONG = 1.5, theoRong = (s: string, w: number) => (w > 1 && ['reno', 'cool', 'decor'].includes(s) ? RONG : 1);
export const slotsOf = (k: string) => SLOTS.filter((s) => !s.apt || k === 'canho');
/** 12 mức hoàn thiện của một căn */
export const FINISH = ['Xuống cấp', 'Ở tạm', 'Tạm ổn', 'Gọn gàng', 'Tươm tất', 'Dễ chịu', 'Ấm cúng', 'Chỉn chu', 'Đẹp', 'Rất đẹp', 'Cao cấp', 'Như trong tạp chí'];
export interface Item { id: string; n: string; g: string; cost: number; days: number; fx: Fx; run: number; life: number; kw: number; slot: string; spr: string; d: string }
const item = (r: string[]): Item => ({ id: r[0], n: r[1], g: r[2], cost: +r[3] * 1000, days: +r[4], fx: fx(r[5]), run: +r[6] * 1000, life: +r[7], kw: +r[8], slot: r[9], spr: r[10], d: r[11] });

/* ---------- HỆ THỐNG CHUNG CỦA TOÀ NHÀ ---------- */
export interface Sys extends Item { req?: string; minFl: number }
/** ... |chỗ|sprite|mô tả|yêu cầu|số tầng tối thiểu */
const S = `maiton|Mái tôn mới|Mái|6000|5|dry+8|0|60|0|maiche|r1|Rẻ, mưa nghe vui tai.||1
maicach|Mái cách nhiệt|Mái|10000|8|dry+12|0|120|0|maiche|r2|Tầng trên cùng hết hầm hập.||1
maixanh|Mái phủ cây|Mái|30000|12|dry+10 green+7|60|120|0|maiche|r3|Vừa mát vừa có chỗ cho ong.|maicach|3
dien2|Nâng tải điện 30 kW|Điện nước|9000|3||0|180|-18|dien|x|Đủ cho chừng chục máy lạnh.||1
dien3|Trạm điện 90 kW|Điện nước|42000|8||150|240|-78|dien|x|Cho toà nhà cao tầng.|dien2|4
bonnuoc|Bồn nước lớn|Điện nước|3200|2|clean+6|0|120|0|nuoc|tank1|Cúp nước nửa ngày vẫn tắm.||1
bomtang|Bơm tăng áp|Điện nước|5200|2|clean+9 wc+4|70|60|.8|nuoc|tank2|Tầng cao vòi vẫn mạnh.|bonnuoc|3
thoatnuoc|Cống thoát nước sân|Điện nước|4000|5|dry+6 safe+3|0|180|0|cong|x|Mưa lớn sân không thành hồ.||1
hungmua|Bể hứng nước mưa|Điện nước|4800|2|green+4|-60|120|0|mua|barrel|Tưới cây khỏi tốn nước máy.||1
router|Mạng chung|Internet|1200|0|net+12|220|48|0|net|x|Một cục phát, cả xóm chia.||1
mangtang|Bộ phát từng tầng|Internet|4600|1|net+22|320|60|0|net|x|Tầng nào cũng đầy vạch.|router|2
mangdoi|Hai đường truyền|Internet|6000|1|net+32|340|72|0|net|x|Đứt cáp biển thì còn cáp kia.|mangtang|3
thangbo|Cầu thang rộng có tay vịn|Lối đi|9000|6|safe+8|0|240|0|bo|x|Hai người tránh nhau không cần nghiêng.||2
thangmay1|Thang máy|Lối đi|80000|20|safe+3|650|120|3|lift|x|Từ tầng 3 trở lên bắt đầu thấy đáng tiền.||3
thangmay2|Thang máy nhanh, có gương|Lối đi|60000|12|safe+4 social+2|800|144|4|lift|x|Chạy gấp đôi, soi gương gấp ba.|thangmay1|5
hanhlang|Hành lang lát gạch, có đèn|Lối đi|4500|5|clean+6 safe+6 light+3|60|120|.2|hall|x|Khuya về không phải rọi điện thoại.||1
hanhcay|Hành lang chậu cây|Lối đi|12500|5|green+12 clean+4 safe+4|80|96|.2|hall|x|Mỗi cửa một chậu.||2
cong1|Cổng có khoá, đèn sân|An ninh|3800|2|safe+13|20|96|.1|cong2|x|Tối về không phải mò ổ khoá.||1
camera|Camera cổng và khu xe|An ninh|6400|1|safe+8|50|60|.1|cam|x|Có bảng báo đang ghi hình. Chỉ quay cổng và chỗ để xe.|cong1|1
pccc|Giấy phép phòng cháy, bình chữa cháy|An ninh|4000|6|safe+17|40|180|0|pccc|x|Có giấy phép treo tường, mỗi tầng một bình đỏ.||1
baixe1|Sân xi măng, kẻ vạch|Xe|4000|0|park+10|0|36|0|xe|x|Có vạch chia ô, mái bạt che một phần.||1
baixe2|Nhà xe mái tôn|Xe|12000|0|park+16|0|96|0|xe|x|Cột sắt, nền gạch, đèn tuýp.|baixe1|1
baixe3|Nhà xe hiện đại|Xe|28000|0|park+18|60|120|.3|xe|x|Che kín mưa, chia khu từng loại xe.|baixe2|1
sanrong|Mở rộng sân trước|Sân|28000|8|social+5 green+4|0|240|0|san|x|Thêm một ô cho hàng quán.||1
sansau|Mở sân sau|Sân|34000|10|green+9 clean+7 cool+4|0|240|0|sansau|x|Phòng cuối dãy có thêm gió.||1
ngang5|Mở rộng nhà lên 5 ô mỗi tầng|Khung nhà|85000|16||0|999|0|ngang|x|Mua phần đất bên cạnh, thêm một cột.||1
ngang6|Mở rộng nhà lên 6 ô mỗi tầng|Khung nhà|140000|20||0|999|0|ngang|x|Toà nhà rộng nhất hẻm.|ngang5|2
mong|Gia cố móng cho nhà cao|Khung nhà|55000|15|safe+4|0|999|0|mong|x|Cần trước khi xây tầng 5.||3
mong2|Cọc nhồi, khung bê tông|Khung nhà|160000|24|safe+6|0|999|0|mong|x|Cần trước khi xây tầng 8.|mong|6
mattien1|Mặt tiền vàng cửa xanh|Mặt tiền|7000|4|light+2|0|96|0|mat|x|Đúng màu hẻm cũ.||1
mattien2|Mặt tiền gạch đỏ|Mặt tiền|18000|7|light+2|0|180|0|mat|x|Ấm, lên hình đẹp.||2
mattien3|Mặt tiền kính và lam gỗ|Mặt tiền|52000|10|light+6 cool-2|60|180|0|mat|x|Khách cao cấp để ý.||4
odien|Ổ điện riêng cho quầy|Buôn bán|2200|1||0|120|0|quay1|x|Hàng ăn khỏi câu ké.||1
bonrua|Bồn rửa quầy|Buôn bán|2600|1|clean+2|20|96|0|quay2|x|Hàng ăn bán thêm được mười phần trăm.||1
gomrac|Khu gom rác có nắp|Buôn bán|3100|1|clean+9|60|96|0|rac|bin|Rác hàng ăn không còn đi lạc.||1
bat|Biển bạt vỉa hè|Quảng cáo|0|0||0|120|0|bien0|x|Có sẵn từ ngày đầu, hơi nhăn.||1
khungbien|Biển khung sắt|Quảng cáo|2400|2||0|120|0|bien1|x|Bảng phẳng, gió không rung.||1
hengio|Hẹn giờ đèn biển|Quảng cáo|900|1||0|72|0|bien2|x|Đúng 22 giờ là tắt.||1
chansang|Tấm chắn sáng|Quảng cáo|1500|1||0|72|0|bien3|x|Sáng ra đường, không vô phòng.||1
dungcu|Trạm dụng cụ bảo trì|Vận hành|3800|1||20|120|0|bt|x|Đồ hỏng chậm hơn, sửa rẻ hơn.||1
sotudong|Sổ tự đối soát|Vận hành|2500|0||60|96|0|so|x|Tiền đã xác nhận tự vào sổ.||1
mang4|Cáp quang, phát sóng đời mới|Internet|11000|2|net+14|180|96|0|net|x|Cả xóm coi phim cùng lúc.|mangdoi|4
nuoc3|Lọc nước cả nhà|Điện nước|8000|3|clean+7|120|96|0|nuoc|x|Uống thẳng từ vòi.|bomtang|4
nuoc4|Nước nóng năng lượng mặt trời|Điện nước|17000|5|wc+10|150|120|0|nuoc|x|Khỏi canh giờ tắm.|nuoc3|5
thoat2|Cống ngầm có hố ga|Điện nước|6000|5|dry+4 clean+3|0|180|0|cong|x|Hết mùi, hết muỗi.|thoatnuoc|2
thoat3|Bể chứa và bơm chống ngập|Điện nước|9500|7|dry+7|120|180|0|cong|x|Cả hẻm ngập, sân mình khô.|thoat2|3
cong2|Khoá thông minh, camera hành lang|An ninh|9000|2|safe+8|60|96|0|cong2|x|Quên chìa vẫn vô được. Hành lang chung có camera, phòng riêng thì không.|camera|2
baove|Chốt bảo vệ trực đêm|An ninh|16000|4|safe+8|0|96|0|baove|x|Có người ngồi chốt, tối đi một vòng.|cong2|3
cong3|An ninh cao cấp|An ninh|32000|6|safe+9|0|96|.2|cong2|x|Cổng thẻ, bãi xe có vé, camera và bảo vệ cùng trực.|baove|5
hall2|Hành lang ốp gỗ, chậu cây|Lối đi|6500|5|green+5 clean+4|60|120|0|hall|x|Mỗi cửa một chậu.|hanhlang|2
hall3|Hành lang kiểu khách sạn|Lối đi|14000|7|light+4 clean+5|120|120|0|hall|x|Có thảm, có đèn vàng.|hall2|3
mai2|Mái hai lớp, có quạt hút|Mái|11000|6|cool+3|60|120|0|maiche|x|Hơi nóng thoát hết lên trời.|maicach|2
mai3|Mái phủ cây|Mái|20000|9|green+6 cool+3|90|120|0|maiche|x|Vừa mát vừa có chỗ cho ong.|mai2|3
pccc2|Báo khói từng phòng|An ninh|6500|4|safe+8|60|120|0|pccc|x|Chiên cá hơi khói là nó la.|pccc|2
pccc3|Vòi phun nước tự động|An ninh|13000|7|safe+9|120|180|0|pccc|x|Mong không bao giờ ướt.|pccc2|3
thangmay3|Thang kính ngắm phố|Lối đi|100000|14|social+4 light+3|600|144|3|lift|x|Khách đi lên rồi đi xuống chỉ để ngắm.|thangmay2|6
dien4|Trạm điện có máy phát|Điện nước|78000|10|safe+4|200|240|-100|dien|x|Cả phường cúp, mình vẫn sáng.|dien3|4
baixe4|Nhà xe cao cấp hai tầng|Xe|55000|0|park+20|150|180|.5|xe|x|Có dốc lên tầng trên, bảng báo chỗ trống.|baixe3|3
sanrong2|Sân lát gạch, có bàn ghế|Sân|12000|4|social+4|0|180|0|san|x|Khách ngồi lại lâu hơn.|sanrong|1
sanrong3|Sân chợ đêm|Sân|26000|6|social+5|0|180|0|san|x|Tối thứ Bảy đông như hội.|sanrong2|1
so2|Mã QR trước từng phòng|Vận hành|4500|1||0|96|0|so|x|Quét một cái là xong.|sotudong|1
so3|Ứng dụng thu tiền|Vận hành|12000|2||0|96|0|so|x|Đỡ giấy, đỡ mực, đỡ cãi.|so2|1
ngang7|Mở rộng nhà lên 7 ô mỗi tầng|Khung nhà|220000|24||0|999|0|ngang|x|Hết đất để mua thêm rồi.|ngang6|3
mang5|Mạng riêng từng phòng, cột sóng|Internet|24000|3|net+10|260|96|0|net|x|Mỗi nhà một đường, khỏi chia ai.|mang4|6
nuoc5|Trạm nước thông minh|Điện nước|32000|6|wc+6 clean+4|180|120|0|nuoc|x|Nóng lạnh có liền, nước sạch như đóng chai.|nuoc4|6
thoat4|Trạm bơm đôi tự động|Điện nước|15000|7|dry+3 clean+2|150|180|0|cong|x|Một bơm nghỉ, một bơm trực.|thoat3|4
thoat5|Cửa chắn lũ, bể điều hoà|Điện nước|27000|9|dry+4 clean+3|180|180|0|cong|x|Cả hẻm qua đây trú mưa.|thoat4|5
hall4|Hành lang đá sáng, đèn hắt|Lối đi|27000|8|light+4 clean+4|140|120|0|hall|x|Sàn bóng soi được mặt.|hall3|4
hall5|Hành lang vườn treo, trần sao|Lối đi|48000|10|light+4 green+6|180|120|0|hall|x|Khuya về như đi dưới trời đầy sao.|hall4|6
mai4|Mái xanh có giàn hoa|Mái|36000|10|green+5 cool+2|110|120|0|maiche|x|Hoa rủ xuống tận cửa sổ.|mai3|4
mai5|Mái vườn phun sương, đèn dây|Mái|60000|12|green+6 cool+3|150|120|0|maiche|x|Trưa nắng vẫn có sương mát.|mai4|6
pccc4|Tủ vòi và trụ nước mỗi tầng|An ninh|23000|8|safe+6|140|180|0|pccc|x|Tầng nào cũng có vòi riêng.|pccc3|4
pccc5|Trung tâm báo cháy thông minh|An ninh|40000|10|safe+7|180|180|0|pccc|x|Màn hình chỉ đúng phòng nào có khói.|pccc4|6
sanphoi4|Nhà phơi có tủ sấy|Vận hành|24000|0|clean+4|0|72|0|quay|x|Bỏ vô ướt, lấy ra khô. Đủ cho 110 người.|sanphoi3|3
sanphoi5|Phòng giặt phơi cao cấp|Vận hành|42000|0|clean+5|0|72|0|quay|x|Áo thơm, ủi sẵn, treo ngay ngắn. Đủ cho 160 người.|sanphoi4|5
hang5|Trạm nhận hàng có robot|Vận hành|54000|0|store+4 safe+2|80|120|0|quay|x|Robot xếp hàng, máy bay nhỏ thả hàng trên nóc.|hang4|5
thangmay4|Thang toàn cảnh, viền đèn|Lối đi|130000|16|social+4 light+3|700|144|3|lift|x|Đứng trong thang thấy cả quận.|thangmay3|7
thangmay5|Thang kính vàng, gọi bằng điện thoại|Lối đi|180000|18|social+5 light+4|800|144|3|lift|x|Chưa bước tới cửa là thang đã đợi.|thangmay4|8
cafe4|Cà phê sàn gỗ, ghế sofa|Mái|140000|10|social+4|0|120|0|mai|x|Có góc riêng cho người làm việc.|cafe3|6
cafe5|Quầy bar trên trời|Mái|220000|12|social+5|0|120|0|mai|x|Hoàng hôn là hết ghế.|cafe4|8
rap4|Rạp màn LED, giường nằm|Mái|58000|8|social+4|0|120|0|mai|x|Nằm coi phim, có bắp rang.|rap3|6
rap5|Nhà hát ngoài trời|Mái|95000|10|social+5|0|120|0|mai|x|Màn nhung đỏ, ghế bành, đèn rọi.|rap4|7
hoboi4|Hồ vô cực thành kính|Mái|160000|13|social+5 cool+3|0|180|0|mai|x|Bơi tới mép là thấy cả phố.|hoboi3|8
hoboi5|Hồ nghỉ dưỡng, thác và bồn sủi|Mái|250000|15|social+6 cool+3|0|180|0|mai|x|Có cây dừa thật, mang từ Bến Tre.|hoboi4|9
maygiat|Máy giặt chung|Buôn bán|9500|0|clean+4|0|72|0|quay|x|Bỏ xu vô là quay. Đủ cho 14 người.||1
maygiat2|Dãy máy giặt sấy|Buôn bán|17000|0|clean+4|0|72|0|quay|x|Mưa vẫn có đồ khô mặc. Đủ cho 32 người.|maygiat|1
maygiat3|Tiệm giặt tự động, quét mã|Buôn bán|32000|0|clean+4|0|72|0|quay|x|Hẹn giờ trên điện thoại. Đủ cho 70 người.|maygiat2|1
dvnuoc|Máy bán nước|Buôn bán|1000|0|social+1|0|72|0|quay|x|Lon nước lạnh ngay dưới nhà.||1
dvnuoc2|Máy bán nước hai ngăn|Buôn bán|3000|0|social+1|0|72|0|quay|x|Thêm trà, sữa, nước suối.|dvnuoc|1
dvnuoc3|Tủ nước thông minh|Buôn bán|7000|0|social+1|0|72|0|quay|x|Chạm màn hình, chọn món, khỏi tiền lẻ.|dvnuoc2|1
dvmi|Máy bán mì|Buôn bán|1500|0|social+1|0|72|0|quay|x|Ly mì nóng lúc nửa đêm.||1
dvmi2|Máy mì có nước sôi|Buôn bán|4500|0|social+1|0|72|0|quay|x|Chế tại chỗ, thêm trứng.|dvmi|1
dvmi3|Quầy mì tự động|Buôn bán|10000|0|social+1|0|72|0|quay|x|Tám vị mì, có topping.|dvmi2|1
dvgap|Máy gắp thú|Buôn bán|2000|0|social+2|0|72|0|quay|x|Gắp hoài không dính, vẫn mê.||1
dvgap2|Máy gắp thú đèn màu|Buôn bán|6000|0|social+2|0|72|0|quay|x|Gấu to hơn, nhạc vui hơn.|dvgap|1
dvgap3|Đôi máy gắp thú neon|Buôn bán|14000|0|social+2|0|72|0|quay|x|Cả hẻm kéo tới gắp.|dvgap2|1
dvghe|Ghế massage|Buôn bán|3000|0|social+2|0|72|0|quay|x|Mười phút, quên luôn cái deadline.||1
dvghe2|Ghế massage da|Buôn bán|9000|0|social+2|0|72|0|quay|x|Ngả lưng, có bấm chân.|dvghe|1
dvghe3|Ghế massage không trọng lực|Buôn bán|20000|0|social+2|0|72|0|quay|x|Nằm như bay, ai cũng ngủ quên.|dvghe2|1
dvsac|Trụ sạc xe điện|Buôn bán|3000|0|park+2|0|72|0|quay|x|Một trụ, một chỗ đậu.||1
dvsac2|Trạm sạc ba chỗ|Buôn bán|9000|0|park+2|0|72|0|quay|x|Ba xe sạc cùng lúc, có bảng hiệu.|dvsac|1
dvsac3|Trạm sạc nhanh năm chỗ|Buôn bán|22000|0|park+2|0|72|0|quay|x|Mái che lớn, năm trụ sạc nhanh.|dvsac2|1
sanhdep|Sơn mới, lát gạch sáng|Sảnh|6000|2|social+2 light+1|20|240|0|quay|x|Bước vô là thấy sáng sủa.||1
sanhdep2|Sảnh gỗ ấm, đèn thả|Sảnh|18000|3|social+3 clean+2|40|240|0|quay|x|Có sofa, có tranh, có chỗ hẹn nhau.|sanhdep|1
sanhdep3|Sảnh khách sạn|Sảnh|45000|5|social+4 clean+3|80|240|0|quay|x|Khách tới tưởng vô nhầm chỗ.|sanhdep2|1
bep1|Bàn nấu chung, bếp ga mini|Sảnh|5000|0|kitchen+6|30|72|0|quay|x|Nấu gói mì, chiên cái trứng. Đủ cho 12 người.||1
bep2|Bếp chung có bồn rửa|Sảnh|11000|0|kitchen+6|50|96|0|quay|x|Nấu xong rửa luôn. Đủ cho 22 người.|bep1|1
bep3|Bếp chung có tủ lạnh, hút mùi|Sảnh|20000|0|kitchen+6 social+1|70|96|0|quay|x|Chiên cá không ám mùi. Đủ cho 34 người.|bep2|1
bep4|Bếp inox, lò nướng|Sảnh|34000|0|kitchen+8 social+1|100|120|0|quay|x|Nướng bánh được. Đủ cho 48 người.|bep3|1
bep5|Bếp đảo, hai bếp từ|Sảnh|55000|0|kitchen+8 social+2|130|120|0|quay|x|Bốn người nấu một lúc. Đủ cho 70 người.|bep4|1
hang1|Kệ nhận hàng trước sân|Vận hành|3000|0|store+2|0|72|0|quay|x|Hàng tới có chỗ để, khỏi chất giữa lối đi.||1
hang2|Kệ nhận hàng có mái che|Vận hành|7000|0|store+2|0|72|0|quay|x|Mưa xuống hàng vẫn khô.|hang1|1
hang3|Tủ nhận hàng có khoá|Vận hành|15000|0|store+2 safe+1|20|96|0|quay|x|Mỗi nhà một ngăn, tan làm ghé lấy.|hang2|2
hang4|Trạm nhận hàng tự động|Vận hành|30000|0|store+3 safe+2|50|120|0|quay|x|Quét mã là ngăn tự mở, nửa đêm cũng lấy được.|hang3|3
sanphoi|Dây phơi ngoài sân|Vận hành|2500|0|clean+3|0|72|0|quay|x|Hai cọc một dây. Đủ cho 16 người.||1
sanphoi2|Sân phơi có mái che|Vận hành|6000|0|clean+4|0|72|0|quay|x|Mưa khỏi chạy lấy đồ. Đủ cho 34 người.|sanphoi|1
sanphoi3|Sân phơi mái kính, có bàn ủi|Vận hành|13000|0|clean+4|0|72|0|quay|x|Áo thẳng thớm đi làm. Đủ cho 70 người.|sanphoi2|2
dienmt2|Hai hàng pin mặt trời|Mái|40000|6||0|240|-50|mai|x|Mái nhà thành đồng lúa xanh.|dienmt|1
dienmt3|Pin mặt trời có bộ trữ|Mái|58000|6|safe+2|0|240|-80|mai|x|Tối vẫn xài nắng ban ngày.|dienmt2|1
cafe2|Cà phê có đèn dây, thêm bàn|Mái|52000|6|social+3|0|120|0|mai|x|Tối cuối tuần phải đặt chỗ.|cafe|4
cafe3|Nhà kính cà phê|Mái|90000|9|social+4|0|120|0|mai|x|Mưa cũng ngồi được.|cafe2|5
rap2|Màn hình lớn, ghế nệm|Mái|18000|5|social+3|0|120|0|mai|x|Hết đau lưng khi coi phim dài.|rap|4
rap3|Rạp có máy chiếu rạp|Mái|34000|7|social+4|0|120|0|mai|x|Nghe tiếng mà tưởng có thật.|rap2|5
hoboi2|Hồ rộng, ghế nằm và dù|Mái|65000|9|social+3 cool+2|0|180|0|mai|x|Có phao hình vịt.|hoboi|6
hoboi3|Hồ có cầu trượt|Mái|100000|12|social+5|0|180|0|mai|x|Ông Ba trượt trước tiên.|hoboi2|7
bien3|Biển hộp đèn|Quảng cáo|7500|3||0|120|0|bien3|x|Tối vẫn đọc được chữ.|khungbien|1
bien4|Màn LED lớn|Quảng cáo|26000|5||0|120|0|bien4|x|Hình chạy, xe qua cũng ngó.|bien3|2
bien5|Màn hình cao cấp|Quảng cáo|68000|7||0|120|0|bien5|x|Hãng lớn mới thuê nổi.|bien4|4`;
export const SYS: Sys[] = rows(S).map((r) => ({ ...item(r), req: r[12] || undefined, minFl: +r[13] })); export const SYSM = Object.fromEntries(SYS.map((i) => [i.id, i]));

/* ---------- ĐỒ VUI: đẹp trước, có người dùng ---------- */
export interface Dec { id: string; n: string; cost: number; at: 'san' | 'sanh' | 'tuong'; act: string; fx: Fx; inc: number; d: string; ev?: string }
const D = `maycafe|Máy pha cà phê|8800|sanh|uongcafe|social+3|300|Đắng đúng gu người trực đêm.
tukem|Tủ kem|7200|sanh|ankem|social+3 cool+1|260|Con nít biết giờ mở khoá.
tuhang|Tủ nhận hàng|6500|sanh|nhanhang|store+4 safe+3|0|Mã sáu số, khỏi chạy bộ.
massage|Ghế massage|13500|sanh|massage|social+2|240|Mười phút, quên mình đang nợ deadline.
beca|Bể cá lớn|11000|sanh|ngamca|green+4 quiet+1|-40|Ngắm hoài chưa hết con số bốn.
tugiay|Tủ giày chung|1600|sanh|timdo|clean+4|0|Hết cảnh mang nhầm dép.
gianmu|Giá treo mũ bảo hiểm|700|sanh|timdo|park+3|0|Mười cái mũ, một cái không ai nhận.
bangtin|Bảng tin cư dân|600|sanh|docbao|social+4|0|Có người dán thơ.
guong|Gương lớn sảnh|1400|sanh|soiguong|light+2|0|Ai đi qua cũng liếc.
xichdu|Xích đu|3200|san|ngoichoi|social+4 green+1|0|Kêu két một tiếng mỗi nhịp.
vong|Võng|650|san|nam|social+2 cool+1|0|Nằm xuống là khó đứng dậy.
cotuong|Bàn cờ tướng|1200|san|danhco|social+5|0|Người coi nói nhiều hơn người đánh.
banda|Bàn đá|2400|san|tamchuyen|social+4|0|Mát lưng buổi trưa.
ghenhua|Bộ ghế nhựa đỏ|350|san|ngoichoi|social+3|0|Biểu tượng quốc gia.
odu|Ô che nắng|800|san|honggio|cool+2|0|Che được ba người đứng sát.
denday|Đèn dây trang trí|900|tuong|chupanh|social+2 light+3|-15|Tối lên lung linh.
neon|Đèn neon|2600|tuong|chupanh|light+3 quiet-1|-40|Chữ gì không ai đọc ra, nhưng đẹp.
chuong|Chuông gió|250|tuong|honggio|social+1|0|Có gió là biết.
hangrao|Hàng rào cây|1900|san|tuoicay|green+6|0|Lá xanh che bớt bụi.
hoagiay|Giàn hoa giấy|2800|tuong|chupanh|green+7 light+1|0|Hồng rực mùa nắng.
xoai|Cây xoài|2200|san|ngamcay|green+7 cool+2|0|Tháng Tư cả xóm ngước lên.
khe|Cây khế|1700|san|ngamcay|green+5|0|Chua, chấm muối ớt.
chuoi|Bụi chuối|600|san|ngamcay|green+4|0|Lá gói bánh dùng được.
koi|Hồ cá koi|18000|san|ngamca|green+8 quiet+2|-90|Mèo Cam ngồi canh mỗi chiều.
tuong|Tượng trang trí|4200|san|chupanh|light+1|0|Không ai chắc tượng con gì.
phunnuoc|Đài phun nước nhỏ|9800|san|ngamca|green+4 cool+2|-60|Tiếng nước dễ ngủ.
maihien|Mái hiên tự động|6800|san|honggio|dry+4 cool+2|-20|Mưa là tự bung.
congdien|Cổng điện|8400|tuong|dattxe|safe+6 park+3|-25|Hết xuống xe kéo cổng.
dencb|Đèn cảm biến|1100|tuong|dibo|safe+6|-10|Mèo đi ngang cũng sáng.
bomxe|Trạm bơm xe|1300|san|bomxe|park+4|0|Bơm miễn phí, bơm lâu mỏi tay.
nhameo|Nhà cho mèo hoang|900|san|chomeoan|social+4 clean+1|-20|Ba con đăng ký, năm con ở.
noel|Cây thông Noel|1500|san|chupanh|social+4|0|Tháng Mười Hai tự bày ra.|12
mai|Chậu mai ngày Tết|2600|san|ngamcay|social+5 green+2|0|Nở đúng mùng một là hên.|tet`;
export const DECS: Dec[] = rows(D).map(([id, n, cost, at, act, f, inc, d, ev]) => ({ id, n, cost: +cost * 1000, at: at as Dec['at'], act, fx: fx(f), inc: +inc * 1000, d, ev })); export const DEC = Object.fromEntries(DECS.map((x) => [x.id, x]));

/* ---------- SÂN THƯỢNG (16) ---------- */
export interface Roof { id: string; n: string; w: number; cost: number; act: string; fx: Fx; inc: number; minFl: number; lay: [string, number][]; d: string }
const RF = `phoi|Sân phơi quần áo|1|2500|phoido|clean+13|0|1|line@6 line@52|Gió trên này khô nhanh gấp đôi.
vuonrau|Vườn rau|1|6500|tuoicay|green+10 kitchen+4|0|1|veg@6 veg@38 veg@70|Rau muống lên nhanh hơn tiền nhà.
vuonhoa|Vườn hoa|1|7200|tuoicay|green+14|0|1|flower@6 flower@36 flower@66|Sáng nào cũng có người chụp hình.
ngam|Ghế ngắm thành phố|1|3800|ngamhoanghon|social+5 light+2|0|1|benchg@10 lampf@46 benchg@62|Hoàng hôn không thu phí.
bbq|Khu BBQ|1|9500|nuong|social+10 kitchen+3|120|1|grill@8 table@36 chairp@72|Khói bay về phía nhà ông Ba.
cafe|Quán cà phê sân thượng|2|38000|uongcafe|social+8|3200|3|bar@6 table@56 table@96 parasol@136 plant@180|Khách ngoài cũng lên, thang máy bận hơn.
thethao|Khu tập thể dục|1|8200|tapta|social+5|0|1|benchw@8 bars@46|Xà đơn và lời hứa ngày mai.
caulong|Sân cầu lông|2|14000|caulong|social+10|180|2|net@100|Cầu bay xuống đường là mất.
hoboi|Hồ bơi mini|2|110000|boi|social+12 cool+8 light+4|2600|5|pooln@8 parasol@150|Bể nhỏ, tiếng la lớn.
camtrai|Khu cắm trại|1|7800|ngamsao|social+7 green+3|90|2|tent@8 campf@66|Ngủ ngoài trời, cách giường mình bốn tầng.
rap|Rạp chiếu phim ngoài trời|2|14000|xemphim|social+12|420|3|bigscr@8 benchg@90 benchg@136|Phim hay nhất là lúc mưa chưa tới.
caca|Khu nuôi cá cảnh|1|12500|ngamca|green+7 quiet+2|150|1|tank@6 tank@42 tank@76|Cá đẻ, cả xóm đặt tên.
nhakinh|Nhà kính trồng cây|1|19000|tuoicay|green+17|260|2|green@6|Lan, sen đá và một cây không ai biết.
dienmt|Điện mặt trời|1|36000|dibo|light+1|900|1|solar@6 solar@52|Nắng gắt là lời.
bienlon|Biển quảng cáo lớn|2|32000|dibo||0|3|bigad@20|Khung biển cũ trên mái.
thucung|Sân chơi thú cưng|1|8800|choithucung|social+6|60|2|cathouse@6 hoop@44 cattree@72|Chó bên trái, mèo bên phải, trên lý thuyết.`;
export const ROOFS: Roof[] = rows(RF).map(([id, n, w, cost, act, f, inc, minFl, lay, d]) => ({ id, n, w: +w, cost: +cost * 1000, act, fx: fx(f), inc: +inc * 1000, minFl: +minFl, lay: lay.split(' ').map((t) => { const [k, x] = t.split('@'); return [k, grow(+x)] as [string, number]; }), d })); export const ROOF = Object.fromEntries(ROOFS.map((x) => [x.id, x]));

/* ---------- HÀNG QUÁN ---------- */
export interface Shop { id: string; n: string; t: 'xe' | 'tiem'; from: number; to: number; peak: number[]; cust: number; bill: number; cogs: number; rent: number; food: boolean; noise: number; smell: number; trash: number; col: string; good: string; act: string; look: string }
/** id|tên|xe/tiệm|mở|đóng|cao điểm|khách/ngày|hoá đơn k|giá vốn|tiền thuê k|ăn uống|ồn|mùi|rác|màu mái|hàng bày|thế bán */
const SH = `banhmi|Xe bánh mì|xe|5|11|6,7|85|18|.55|1500|1|2|2|3|r|bread|cat
xoi|Xe xôi|xe|5|9|6,7|70|15|.5|1300|1|1|1|3|g|pot|muc
nuocmia|Xe nước mía|xe|10|19|14,16|75|12|.4|1200|1|5|0|4|l|cane|quay
cavien|Xe cá viên chiên|xe|15|22|17,19|80|20|.5|1500|1|2|5|4|o|skewer|chien
banhtrang|Xe bánh tráng trộn|xe|14|21|16,18|62|20|.5|1250|1|1|2|4|y|bags|tron
tratac|Quán trà tắc|xe|12|22|15,20|95|12|.4|1500|1|3|0|5|y|cups|lac
cafe|Quầy cà phê mang đi|xe|6|14|7,8|82|22|.42|1700|1|2|1|3|n|cups|lac
traicay|Quầy trái cây|xe|7|18|9,16|48|35|.65|1200|1|1|0|4|l|fruit|cat
comtam|Quán cơm tấm|tiem|6|14|7,12|95|42|.6|4300|1|4|5|6|r|plates|nuong
bunbo|Quán bún bò|tiem|6|13|7,11|82|48|.6|4300|1|3|5|6|o|pot|muc
pho|Quán phở|tiem|5|12|6,8|88|50|.6|4500|1|3|4|6|r|pot|muc
trasua|Tiệm trà sữa|tiem|9|22|15,20|90|38|.5|4700|1|4|0|6|p|cups|lac
taphoa|Tiệm tạp hoá|tiem|6|22|7,18|105|32|.78|3700|0|2|0|3|t|shelfg|ban
tienloi|Cửa hàng tiện lợi mini|tiem|0|24|7,21|135|40|.76|5600|0|2|0|4|b|shelfg|ban
nail|Tiệm nail|tiem|9|20|15,18|18|160|.3|3900|0|1|2|1|p|nail|ngoilam
toc|Tiệm tóc|tiem|8|20|10,18|21|130|.3|3900|0|2|1|2|P|mirrorb|cat
giatui|Tiệm giặt ủi|tiem|7|21|8,19|38|70|.42|3900|0|5|0|1|c|washer|ban
suaxe|Tiệm sửa xe|tiem|7|19|8,17|22|140|.5|3800|0|7|2|2|S|tires|sua
photo|Tiệm photocopy|tiem|7|21|9,16|60|22|.4|3200|0|2|0|2|b|printer|ban
hoa|Tiệm hoa|tiem|6|20|8,17|28|95|.55|3500|0|0|0|3|p|flowerb|cat
banh|Tiệm bánh|tiem|6|20|7,16|64|45|.52|4400|1|1|1|3|m|bread|ban
petshop|Cửa hàng thú cưng|tiem|8|20|10,18|20|150|.55|3800|0|4|2|2|o|cathouse|ban
dienthoai|Tiệm điện thoại|tiem|8|21|11,19|19|230|.62|4600|0|2|0|1|b|phones|ban
quanao|Cửa hàng quần áo|tiem|9|21|17,19|22|210|.58|4300|0|2|0|2|P|rack|ban
andem|Quán ăn đêm|tiem|18|2|21,23|80|45|.56|4600|1|6|5|6|R|pot|chien
chuoinuong|Xe chuối nướng|xe|14|20|16,17|50|15|.45|1100|1|1|4|2|y|grill|chien
hutieu|Xe hủ tiếu gõ|xe|17|23|19,21|68|30|.56|1550|1|3|3|4|r|bowln|muc
goicuon|Xe gỏi cuốn|xe|14|20|17,18|46|28|.55|1150|1|0|1|2|g|plates|tron
bapxao|Xe bắp xào|xe|15|21|17,19|60|18|.45|1300|1|2|3|3|y|bowl|chien
trungnuong|Xe trứng nướng|xe|16|22|18,20|56|20|.5|1250|1|2|4|3|o|grill|nuong
sinhto|Xe sinh tố|xe|9|20|15,17|62|24|.48|1400|1|5|0|4|p|blender|lac
chedau|Xe chè|xe|12|21|15,20|58|18|.42|1250|1|1|0|4|v|bowl|muc
bunrieu|Xe bún riêu|xe|6|11|7,9|60|32|.58|1450|1|2|3|4|r|bowln|muc
banhcuon|Xe bánh cuốn|xe|6|10|7,8|52|28|.52|1250|1|1|1|3|W|plates|tron
takoyaki|Xe bánh bạch tuộc|xe|16|22|18,20|54|30|.5|1400|1|2|3|3|r|fryer|chien
suachua|Xe sữa chua nếp cẩm|xe|13|21|16,20|44|20|.45|1050|1|0|0|3|P|cups|ban
nuocep|Xe nước ép rau quả|xe|6|18|7,17|45|28|.5|1200|1|4|0|3|l|veg|lac
sachcu|Xe sách cũ|xe|9|19|16,18|18|45|.5|800|0|0|0|0|n|books|ban
dochoi|Xe đồ chơi, bong bóng|xe|15|21|17,19|26|40|.55|900|0|3|0|1|p|balloon|ban
caycanh|Xe cây cảnh nhỏ|xe|7|18|8,16|20|55|.5|900|0|0|0|1|g|plants|tuoi
phukien|Quầy phụ kiện điện thoại|xe|10|21|12,19|28|60|.5|1250|0|1|0|1|b|phones|ban
vaquan|Quầy vá sửa quần áo|xe|8|18|9,17|18|50|.2|900|0|2|0|1|t|sewing|ngoilam
khoa|Quầy làm chìa khoá|xe|8|18|9,17|14|60|.3|850|0|4|0|0|S|boxes|sua
hoatet|Quầy hoa Tết|xe|7|22|9,19|46|120|.6|2600|0|2|0|4|y|mai|ban
banhmut|Quầy bánh mứt Tết|xe|8|21|10,18|44|90|.6|2200|0|1|0|2|r|cake|ban
longden|Quầy lồng đèn|xe|15|22|18,20|50|60|.55|2000|0|2|0|2|o|denday|ban
noelx|Quầy đồ Giáng sinh|xe|14|22|18,20|40|70|.55|1900|0|2|0|2|r|noel|ban
kemxe|Xe kem|xe|11|21|14,16|88|14|.45|1700|1|3|0|3|c|cups|ban
duahau|Xe dưa hấu|xe|8|19|10,16|40|60|.62|1500|1|1|0|5|g|fruit|cat
aomua|Quầy áo mưa, ô dù|xe|6|20|7,17|34|35|.5|1200|0|0|0|1|b|umbrella|ban
khoailang|Xe khoai lang nướng|xe|16|22|18,20|56|18|.42|1350|1|1|3|2|n|barrel|nuong
nhathuoc|Nhà thuốc nhỏ|tiem|7|22|8,18|52|75|.68|4600|0|0|0|1|g|shelfg|ban
matkinh|Tiệm mắt kính|tiem|8|20|10,18|14|320|.5|4300|0|0|0|1|c|mirrorb|ban
spa|Tiệm gội đầu dưỡng sinh|tiem|9|21|14,19|20|150|.3|4200|0|1|1|2|P|mirrorb|cat
netcafe|Phòng máy chơi game|tiem|9|23|16,21|48|35|.35|4700|0|7|1|3|b|pc|ban
lau|Quán lẩu|tiem|16|23|18,20|46|95|.6|5000|1|7|5|7|r|hotpot|muc
chay|Quán chay|tiem|7|19|11,17|58|35|.55|3900|1|1|1|4|g|plates|muc
tranhve|Lớp vẽ|tiem|8|20|9,18|16|120|.25|3700|0|1|0|1|v|easel|ve
vanphongpham|Tiệm văn phòng phẩm|tiem|7|20|8,16|62|24|.6|3500|0|0|0|1|b|books|ban`;
export const SHOPS: Shop[] = rows(SH).map((r) => ({ id: r[0], n: r[1], t: r[2] as Shop['t'], from: +r[3], to: +r[4], peak: r[5].split(',').map(Number), cust: +r[6], bill: +r[7] * 1000, cogs: +r[8], rent: +r[9] * 1000, food: r[10] === '1', noise: +r[11], smell: +r[12], trash: +r[13], col: r[14], good: r[15], act: r[16] })) as Shop[]; export const SHOP = Object.fromEntries(SHOPS.map((x) => [x.id, x]));

export const PITCH = [{ id: 'san1', n: 'Sân bên trái cổng', k: 1.05, bike: 1 }, { id: 'san2', n: 'Sân bên phải cổng', k: 1, bike: 1 }, { id: 'san3', n: 'Ô sân mở rộng', k: .9, bike: 0 }, { id: 'san4', n: 'Ô sân lát gạch', k: .9, bike: 0 }, { id: 'san5', n: 'Ô sân chợ đêm', k: .9, bike: 0 }];

/* ---------- BIỂN ---------- */
/** Chỗ treo 'bien' là chỗ duy nhất còn dùng, các chỗ khác chỉ để hợp đồng của ván cũ chạy hết hạn */
export const SIGNSPOT = [{ id: 'bien', n: 'Biển trước nhà', k: 1, lit: true, f: 0, bright: 0, d: '' }, { id: 'tuong', n: 'Tường hông', k: .9, lit: false, f: 1, bright: 1, d: 'Nhìn từ đầu hẻm, bị cây che chút xíu.' }, { id: 'cong', n: 'Bảng cổng', k: .7, lit: false, f: 0, bright: 1, d: 'Nhỏ mà ai vô cũng thấy.' }, { id: 'mat', n: 'Mặt tiền tầng trệt', k: 1.15, lit: true, f: 0, bright: 2, d: 'Ngang tầm mắt, gần cửa sổ tầng trệt.' }, { id: 'hop', n: 'Hộp đèn tầng 2', k: 1.45, lit: true, f: 1, bright: 4, d: 'Sáng rõ ban đêm, sát cửa sổ tầng 2.' }, { id: 'mai', n: 'Biển lớn trên mái', k: 2.6, lit: true, f: 99, bright: 3, d: 'Cả quận thấy. Cần khung biển lớn trên sân thượng.' }];
export { PARTNER };

/* ---------- TẦNG ---------- */
export const FLOOR: { n: string; tag: string; fx: Fx; d: string }[] = [
  { n: 'Tầng 1', tag: 'Ra vào tiện', fx: { park: 6, quiet: -6, safe: -2 }, d: 'Hợp người lớn tuổi, buôn bán. Mở được tiệm.' }, { n: 'Tầng 2', tag: 'Dễ thuê', fx: { social: 3 }, d: 'Đi thang bộ thoải mái, ban công nhìn xuống sân.' },
  { n: 'Tầng 3', tag: 'Vui nhóm', fx: { social: 6 }, d: 'Phòng chung ở đây được dùng nhiều hơn.' }, { n: 'Tầng 4', tag: 'Ít tiếng xe', fx: { quiet: 7, desk: 3 }, d: 'Hợp người làm tại nhà.' }, { n: 'Tầng 5', tag: 'Gió nhiều', fx: { cool: 5, quiet: 6 }, d: 'Mở khoá thang máy nhanh, hồ bơi mái.' },
  { n: 'Tầng 6', tag: 'Thấy thành phố', fx: { light: 8, quiet: 7 }, d: 'Cửa sổ lớn phát huy hết.' }, { n: 'Tầng 7', tag: 'Cao cấp', fx: { light: 9, quiet: 8, wc: 3 }, d: 'Khách nhiều tiền bắt đầu hỏi thăm.' }, { n: 'Tầng 8', tag: 'Hợp gia đình', fx: { light: 10, quiet: 9 }, d: 'Yên và sáng, hợp căn hộ gia đình.' },
  { n: 'Tầng 9', tag: 'Đêm đẹp', fx: { light: 11, quiet: 10, wc: 3 }, d: 'Đèn thành phố dưới chân.' }, { n: 'Tầng 10', tag: 'Đỉnh hẻm', fx: { light: 14, quiet: 11, wc: 4 }, d: 'Cao nhất hẻm, ai cũng muốn lên coi một lần.' }];

/* ---------- ĐỒ RIÊNG NGƯỜI THUÊ TỰ MUA ---------- */
export const HOBBY: Record<string, { n: string; items: [string, string][]; act: string }> = {
  game: { n: 'chơi game', items: [['pc', 'dàn máy RGB'], ['screen2', 'màn hình thứ hai'], ['chairg', 'ghế gaming'], ['headset', 'tai nghe'], ['figure', 'kệ mô hình']], act: 'choigame' },
  dep: { n: 'làm đẹp', items: [['dress', 'bàn trang điểm'], ['mirror', 'gương đèn'], ['perfume', 'kệ nước hoa'], ['rack', 'giá treo đồ'], ['posterp', 'tranh hồng']], act: 'trangdiem' },
  cay: { n: 'trồng cây', items: [['plants', 'cây để bàn'], ['plant', 'chậu cây cửa'], ['hang', 'giỏ cây treo'], ['can', 'bình tưới'], ['cactus', 'kệ sen đá']], act: 'tuoicay' },
  ban: { n: 'bán hàng online', items: [['boxes', 'thùng hàng'], ['shelf', 'kệ hàng'], ['printer', 'máy in đơn'], ['ringl', 'đèn live'], ['bags', 'túi đóng gói']], act: 'livestream' },
  nhac: { n: 'âm nhạc', items: [['guitar', 'cây guitar'], ['posterm', 'poster ban nhạc'], ['speaker', 'loa'], ['keyb', 'đàn phím'], ['mic', 'chân micro']], act: 'danhdan' },
  bep: { n: 'nấu ăn', items: [['fryer', 'nồi chiên'], ['spice', 'kệ gia vị'], ['pots', 'bộ nồi'], ['blender', 'máy xay'], ['dishes', 'kệ chén']], act: 'xaonau' },
  meo: { n: 'nuôi thú cưng', items: [['cattree', 'trụ cào'], ['bowl', 'bát ăn'], ['cathouse', 'nhà cho thú cưng'], ['ball', 'đồ chơi'], ['cushion', 'đệm ngủ']], act: 'vuotve' },
  sach: { n: 'đọc sách', items: [['books', 'chồng sách'], ['shelf', 'kệ sách'], ['lampf', 'đèn đọc'], ['postert', 'bản đồ treo tường'], ['cushion', 'đệm ngồi']], act: 'docsach' },
};

/* ---------- NHỮNG MÓN CÒN BÁN: mỗi món phải có lợi ích đo được ---------- */
/** Chỉ các món này còn thu tiền người ở mỗi tháng (máy giặt tính riêng theo số người). Món khác là nhu cầu cơ bản, chủ nhà tự lo */
export const THUTIEN = ['router', 'mangtang', 'mangdoi', 'mang4', 'mang5', 'thangmay1', 'thangmay2', 'thangmay3', 'thangmay4', 'thangmay5'];
/** Cư dân được gì ở từng bậc không thu tiền */
export const ICHLOI: Record<string, string> = { bonnuoc: 'Nhà đông vẫn đủ nước', bomtang: 'Tầng 4 trở lên nước chảy mạnh', nuoc3: 'Uống thẳng từ vòi', nuoc4: 'Cả nhà có nước nóng', hanhlang: 'Hành lang hết tối', hall2: 'Hành lang sạch, có cây', hall3: 'Hành lang sáng đẹp như khách sạn', maicach: 'Tầng trên cùng bớt nóng 3 độ', mai2: 'Tầng trên cùng bớt thêm 1 độ', mai3: 'Tầng trên cùng bớt thêm 2 độ', pccc2: 'Phòng nào cũng có báo khói', pccc3: 'Có cháy là nước tự phun', sanphoi: 'Hết phải phơi đồ trong phòng', sanphoi2: 'Mưa khỏi chạy lấy đồ', sanphoi3: 'Đồ mau khô, có chỗ ủi', hang1: 'Hàng tới có chỗ để', hang2: 'Mưa hàng không ướt', hang3: 'Hàng có tủ khoá, khỏi lo mất', hang4: 'Nửa đêm vẫn lấy được hàng', bep1: 'Có chỗ nấu ăn', bep2: 'Nấu xong rửa liền tại chỗ', bep3: 'Có tủ lạnh, hết ám mùi', bep4: 'Có lò nướng, nấu nhanh hơn', bep5: 'Bốn người nấu cùng lúc', nuoc5: 'Nóng lạnh có liền ở mọi tầng', hall4: 'Đi khuya sáng như ban ngày', hall5: 'Hành lang đẹp nhất hẻm', mai4: 'Tầng trên cùng bớt thêm 1 độ', mai5: 'Tầng trên cùng bớt thêm 1 độ', pccc4: 'Tầng nào cũng có vòi chữa cháy', pccc5: 'Có khói là biết đúng phòng', sanphoi4: 'Mưa cả tuần đồ vẫn khô', sanphoi5: 'Đồ sấy thơm, ủi sẵn', hang5: 'Hàng tới là robot cất giùm', so3: 'Khách đóng tiền trên điện thoại, đỡ phiền' };
/** Mức cộng kiểu cũ vào giá phòng. Nay chỉ dùng cho món trong THUTIEN và để đổi ván cũ */
export const SYSV: Record<string, number> = { so3: 25e3, sanhdep: 30e3, sanhdep2: 45e3, sanhdep3: 70e3, bep1: 50e3, bep2: 60e3, bep3: 80e3, bep4: 100e3, bep5: 130e3, hang1: 40e3, hang2: 50e3, hang3: 70e3, hang4: 90e3, sanphoi: 40e3, sanphoi2: 60e3, sanphoi3: 80e3, router: 40e3, mangtang: 60e3, mangdoi: 60e3, bonnuoc: 40e3, bomtang: 60e3, thoatnuoc: 50e3, cong1: 50e3, camera: 40e3, hanhlang: 60e3, maicach: 200e3, thangmay1: 250e3, thangmay2: 100e3, pccc: 50e3, baixe2: 40e3, mang4: 80e3, nuoc3: 70e3, nuoc4: 120e3, thoat2: 50e3, thoat3: 70e3, cong2: 60e3, baove: 110e3, cong3: 150e3, hall2: 60e3, hall3: 100e3, mai2: 150e3, mai3: 200e3, pccc2: 60e3, pccc3: 90e3, thangmay3: 120e3, mang5: 90e3, thangmay4: 130e3, thangmay5: 150e3, baixe4: 60e3 };
export const FACV: Record<string, number> = { giat: 60e3, bepchung: 50e3, gym: 70e3, lamchung: 60e3, sinhhoat: 40e3, quanly: 30e3 };
/** Mỗi món trong Xây dựng là một dãy bậc từ thấp tới cao. nhóm: gia = đồ dùng chung của cư dân, thu = thu chung mỗi tháng, dep = đồ của sảnh, sanh = máy ở sảnh thu từng lượt, cho = thêm chỗ và sức chứa */
export interface Chain { n: string; g: 'gia' | 'thu' | 'cho' | 'sanh' | 'dep'; ids: string[]; ico: string[] }
export const CHAINS: Chain[] = rows(`Mạng wifi|gia|router i_router,mangtang i_mangtang,mangdoi i_mangdoi,mang4 i_mang4,mang5 i_mang5
Nước sinh hoạt|gia|bonnuoc tank1,bomtang tank2,nuoc3 i_nuoc3,nuoc4 i_nuoc4,nuoc5 i_nuoc5
Thoát nước|gia|thoatnuoc i_cong,thoat2 i_thoat2,thoat3 i_thoat3,thoat4 i_thoat4,thoat5 i_thoat5
An ninh|gia|cong1 i_khoa,camera i_cam,cong2 i_cong2,baove i_baove,cong3 i_cong3
Hành lang|gia|hanhlang i_hanh,hall2 i_hall2,hall3 i_hall3,hall4 i_hall4,hall5 i_hall5
Mái nhà|gia|maicach i_mai,mai2 i_mai2,mai3 i_mai3,mai4 i_mai4,mai5 i_mai5
Chữa cháy|gia|pccc i_pccc,pccc2 i_pccc2,pccc3 i_pccc3,pccc4 i_pccc4,pccc5 i_pccc5
Sân phơi|gia|sanphoi i_phoi1,sanphoi2 i_phoi2,sanphoi3 i_phoi3,sanphoi4 i_phoi4,sanphoi5 i_phoi5
Khu nhận hàng|gia|hang1 i_hang1,hang2 i_hang2,hang3 i_hang3,hang4 i_hang4,hang5 i_hang5
Thang máy|gia|thangmay1 i_thang,thangmay2 i_thang2,thangmay3 i_thang3,thangmay4 i_thang4,thangmay5 i_thang5
Trang trí sảnh|dep|sanhdep i_sanh1,sanhdep2 i_sanh2,sanhdep3 i_sanh3
Máy giặt|dep|maygiat i_giat1,maygiat2 i_giat2,maygiat3 i_giat3
Bếp chung|dep|bep1 i_bep1,bep2 i_bep2,bep3 i_bep3,bep4 i_bep4,bep5 i_bep5
Máy bán nước|sanh|dvnuoc s_nuoc1,dvnuoc2 s_nuoc2,dvnuoc3 s_nuoc3
Máy bán mì|sanh|dvmi s_mi1,dvmi2 s_mi2,dvmi3 s_mi3
Máy gắp thú|sanh|dvgap s_gap1,dvgap2 s_gap2,dvgap3 s_gap3
Ghế massage|sanh|dvghe s_ghe1,dvghe2 s_ghe2,dvghe3 s_ghe3
Cà phê sân thượng|thu|cafe i_cafe,cafe2 i_cafe2,cafe3 i_cafe3,cafe4 i_cafe4,cafe5 i_cafe5
Rạp phim sân thượng|thu|rap i_rap,rap2 i_rap2,rap3 i_rap3,rap4 i_rap4,rap5 i_rap5
Hồ bơi|thu|hoboi i_hoboi,hoboi2 i_hoboi2,hoboi3 i_hoboi3,hoboi4 i_hoboi4,hoboi5 i_hoboi5
Bãi xe|cho|baixe1 i_xe1,baixe2 i_xe2,baixe3 i_xe3,baixe4 i_xe4
Trạm sạc xe điện|cho|dvsac s_sac1,dvsac2 s_sac2,dvsac3 s_sac3
Điện|cho|dien2 i_dien,dienmt solar,dienmt2 i_dienmt2,dienmt3 i_dienmt3
Sân trước|cho|sanrong i_san,sanrong2 i_san2,sanrong3 i_san3
Thu tiền phòng|cho|sotudong i_so,so2 i_so2,so3 i_so3
Biển quảng cáo|cho|bat i_bat,khungbien i_bien,bien3 i_hopden,bien4 i_bien2,bien5 i_bien3`).map(([n, g, t]) => { const L = t.split(',').map((x) => x.split(' ')); return { n, g: g as Chain['g'], ids: L.map((x) => x[0]), ico: L.map((x) => x[1]) }; });
/** Món này nằm ở mục nào trong bảng Xây dựng */
export const mucCua = (id: string) => { const g = CHAINS.find((c) => c.ids.includes(id))?.g ?? 'gia'; return g === 'dep' ? 'sanh' : g; };
/** Gác lửng năm bậc, chỉ cho phòng thường. Đắt hơn hẳn các món khác trong phòng. tang: giá thuê tăng mấy phần. Gác không làm phòng rộng ra */
export const GAC: { n: string; cost: number; tang: number }[] = [
  { n: 'Gác gỗ thô', cost: 9e6, tang: .15 }, { n: 'Gác gỗ sáng, lan can kín', cost: 14e6, tang: .23 }, { n: 'Gác gỗ ấm, đèn dây', cost: 20e6, tang: .31 }, { n: 'Gác kính, đèn LED', cost: 28e6, tang: .4 }, { n: 'Gác thép đen, góc đọc sách', cost: 38e6, tang: .5 }];
/** Khu nhận hàng vẽ được mấy gói: chưa có kệ, rồi bậc 1 tới 5. Chỉ để vẽ, không giới hạn gì trong game */
export const HANGMAX = [6, 10, 18, 25, 36, 48];
export const SHOWDEC: string[] = [], SHOWROOF = ['dienmt', 'cafe', 'rap', 'hoboi'];
export const SHOWSYS = CHAINS.flatMap((c) => c.ids).filter((id) => SYSM[id]);
/** Thu thêm mỗi tháng của các bậc trên. Cách tính: nguoi = theo số người ở, có mức trần, khach = theo khách qua đường, deu = tháng nào cũng vậy */
export const INC: Record<string, [number, 'nguoi' | 'khach' | 'deu']> = { maygiat: [650e3, 'nguoi'], maygiat2: [1300e3, 'nguoi'], maygiat3: [2300e3, 'nguoi'], dienmt2: [1500e3, 'deu'], dienmt3: [2300e3, 'deu'], cafe2: [3000e3, 'khach'], cafe3: [4800e3, 'khach'], rap2: [850e3, 'khach'], rap3: [1700e3, 'khach'], hoboi2: [2400e3, 'khach'], hoboi3: [3900e3, 'khach'], cafe4: [6500e3, 'khach'], cafe5: [9000e3, 'khach'], rap4: [2600e3, 'khach'], rap5: [3800e3, 'khach'], hoboi4: [5500e3, 'khach'], hoboi5: [7500e3, 'khach'] };
/** Đồ vui không bán nữa: cả xóm tự góp mỗi khi có cột mốc */
export const GIFTS = ['cotuong', 'xichdu', 'bangtin', 'hoagiay', 'vong', 'xoai', 'denday', 'banda', 'nhameo', 'chuoi', 'guong', 'hangrao', 'beca', 'odu', 'khe', 'neon', 'koi', 'noel', 'mai', 'phunnuoc'];
for (const id of SHOWSYS) if (SYSM[id]) SYSM[id].run = Math.round(SYSM[id].run * .35); SYSM.baove.run = 1500e3; SYSM.cong3.run = 700e3; /* lương bảo vệ mỗi tháng */ for (const id of SHOWDEC) DEC[id].inc *= 1.7; for (const id of SHOWROOF) ROOF[id].inc *= 1.4;
