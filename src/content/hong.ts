/** Đồ hỏng. o: p trong phòng, c khu chung. slot: hạng mục liên quan, min tới max: cấp nào mới gặp. gia: nghìn đồng. mua: mưa, nang: nóng thì dễ gặp hơn. tho: nghề nào sửa phụ được. sys: khu chung cần có món này. */
export interface HongDef { id: string; o: 'p' | 'c'; slot: string; min: number; max: number; n: string; gia: number; sat: number; dk: string; tho: string; say: string }
/** id|slot|cấp|tên|giá k|trừ hài lòng|điều kiện|nghề phụ|lời khách */
const P = `quatkeu|cool|1-2|Quạt kêu như máy cày|80|3|nang|máy|Quạt phòng em kêu to tới mức em tưởng có người đi cày trên trần.
quatyeu|cool|1-2|Quạt quay mà không có gió|120|5|nang|máy|Cái quạt quay rất nhiệt tình, chỉ là không có gió.
mlnuoc|cool|3-5|Máy lạnh chảy nước|250|5|nang|điện|Máy lạnh phòng em vừa mát vừa tặng kèm mưa.
mlnong|cool|3-5|Máy lạnh thổi hơi nóng|400|8|nang|điện|Em bật 16 độ mà sao phòng giống cái nồi chiên không dầu vậy?
mlbo|cool|3-5|Máy lạnh hỏng bo mạch|700|10|nang|điện|Máy lạnh em bấm gì cũng im. Chắc nó giận rồi.
giuonggay|bed|2-5|Giường gãy chân|150|5||mộc|Giường em giờ nghiêng một bên, ngủ dậy là nằm dưới đất.
nemlun|bed|1-5|Nệm bị lún|250|3|||Nệm em lún thành cái tổ, nằm vô là khỏi ra.
giuongkeu|bed|2-3|Giường kêu cót két|80|2||mộc|Giường em kêu cót két, trở mình một cái cả dãy biết.
tubanle|ward|2-5|Tủ bung bản lề|100|2||mộc|Cánh tủ rớt trúng chân em, may là chân có dép.
tumoi|ward|3-5|Tủ bị mối ăn|300|5||mộc|Mối ăn tủ em ngon lành, em chưa kịp ăn sáng.
ghegay|desk|1-5|Ghế gãy|100|3||mộc|Em ngồi xuống thì cái ghế đứng dậy, theo kiểu của nó.
banlung|desk|1-5|Bàn học lung lay|60|2||mộc|Bàn em lung lay, viết chữ nào chữ nấy có sóng.
dien|reno|1-5|Bóng đèn chớp liên tục|50|3||điện|Đèn phòng em chớp như vũ trường mà không có nhạc.
odien|reno|1-5|Ổ điện hỏng|120|5||điện|Ổ điện phòng em cắm vô là xẹt. Em cắm bằng niềm tin.
cuaket|reno|1-5|Cửa phòng kẹt|150|5||mộc|Cửa phòng em kẹt, sáng nay em đi làm bằng vai.
khoa|reno|1-5|Khoá cửa hỏng|200|8||khoá|Khoá cửa em xoay vòng vòng hoài. Tối ngủ em chèn cái ghế.
tham|reno|1-5|Trần nhà thấm nước|450|8|mua||Trần phòng em ra bản đồ rồi, giờ đang lan qua nước láng giềng.
son|reno|1-3|Sơn tường bong tróc|200|2|mua||Tường em tróc sơn, dựa lưng vô là mang về nửa bức.
gach|reno|2-5|Gạch nền bị bung|350|4|||Gạch phòng em phồng lên, đi khuya vấp ngón chân út.
cuaso|reno|1-5|Cửa sổ không đóng được|150|3|mua||Cửa sổ em không đóng được, muỗi vô không cần mời.
caychet|decor|1-5|Cây cảnh chết khô|50|1|nang||Chậu cây em khô queo. Em có nói chuyện với nó mà.
remroi|decor|3-5|Rèm cửa rơi|80|2|||Rèm rớt cái rầm lúc nửa đêm, cả xóm thấy em mặc đồ con gấu.
gian|kit*|0-5|Phòng có gián|150|5|||Có con gián bay. Em nhắc lại là nó biết bay.
chuot|ward|1-5|Chuột làm tổ trong tủ|200|6|||Chuột làm tổ trong tủ em, lót bằng cái áo em thích nhất.
toilet|wc|1-5|Nghẹt toilet|200|10|||Dạ… toilet phòng em nghẹt rồi. Em xin không kể chi tiết.
voiri|wc|1-5|Vòi nước rò rỉ|80|3||nước|Vòi nước nhỏ tong tong suốt đêm, em đếm tới hai ngàn.
voisen|wc|2-5|Vòi sen chảy yếu|120|4||nước|Vòi sen em chảy như đang khóc thầm.
xa|wc|1-5|Bồn cầu không xả được|180|8||nước|Bồn cầu em bấm xả là nó làm lơ.
mui|wc|1-5|Nhà vệ sinh bốc mùi|150|6|||Nhà vệ sinh có mùi, em đốt nhang mà giờ thành hai mùi.
cong|wc|1-5|Cống thoát nước chậm|100|4|mua|nước|Tắm xong nước đứng tới mắt cá, em có cái hồ bơi riêng.
nongl|wc|3-5|Máy nước nóng hỏng|350|5||điện|Máy nước nóng nghỉ rồi. Sáng nay em tỉnh ngủ rất nhanh.
guong|wc|2-5|Gương nhà tắm nứt|120|2|||Gương nứt, soi một cái ra ba người.
cuawc|wc|1-5|Cửa nhà vệ sinh không khoá được|100|5||khoá|Cửa nhà vệ sinh không khoá được, em phải vừa tắm vừa hát.
nuoctren|wc|1-5|Nước tầng trên nhỏ xuống|400|8|duoi|nước|Nước tầng trên nhỏ xuống đúng cái gối của em.`;
/** id|điều kiện có món|tên|giá k|trừ|ai dùng|nghề phụ|lời khách */
const CH = `wifi|router|Wi-Fi mất mạng|150|5|mang|IT|Mạng rớt rồi. Em đang họp mà giờ chỉ còn em với cái màn hình.
router|router|Router quá tải|250|4|mang|IT|Mạng chạy kiểu đi bộ, mà đi bộ còn tới trước.
camhu|camera|Camera cổng mất tín hiệu|300|2|antoan|điện|Camera cổng chỉ còn chiếu tuyết rơi, mà mình ở Sài Gòn.
denhl|hanhlang|Đèn hành lang cháy|100|3|tren|điện|Hành lang tối thui, tối qua em chào nhầm cây chổi.
bom|bomtang|Máy bơm nước hỏng|450|6|cao|điện|Tầng em không có nước, em đang đánh răng bằng nước suối.
bonro|bonnuoc|Bồn nước rò rỉ|300|3|het|nước|Bồn nước trên mái rỉ xuống, cây dưới sân thì vui.
cong|*|Cổng trọ bị kẹt|150|3|xe|khoá|Cổng kẹt, sáng nay cả xóm đẩy chung một cánh.
thangmay|thangmay1|Thang máy ngừng chạy|800|7|cao|điện|Thang máy nghỉ. Em lên phòng xong là hết muốn xuống.
maygiat|maygiat|Máy giặt chung nuốt tiền|200|3|giat|máy|Máy giặt nuốt tiền em mà không giặt. Ít nhất cũng cảm ơn chứ.
phoi|sanphoi|Sân phơi gãy dây|60|2|giat||Dây phơi đứt, đồ em nằm phơi dưới đất.
maixe|baixe1|Mái nhà xe bị tốc|350|3|xe||Mái nhà xe bay mất một tấm, yên xe em giờ là cái ao.
bienrach|bien1|Bảng quảng cáo bị rách|120|1|gan||Tấm bảng ngoài cổng rách, đêm gió đập phạch phạch.
ledmat|bien4|Bảng LED mất chữ|600|1|gan|điện|Bảng LED mất mấy chữ, đọc lên giờ thành câu khác hẳn.
ngap|ngap|Sảnh bị ngập|400|5|het||Nước tràn vô sảnh rồi, dép em đang tự đi chơi.
congn|*|Cống chung bị nghẹt|250|5|tret|nước|Cống sân nghẹt, mùi lên tới bàn cơm.
rac|*|Chó lục tung thùng rác|50|2|tret||Chó lục rác khắp sân. Giờ ai ăn gì tối qua là cả xóm biết.`;
export const HONG: HongDef[] = [
  ...P.split('\n').map((l) => { const [id, slot, cap, n, gia, sat, dk, tho, say] = l.split('|'), [a, b] = cap.split('-'); return { id, o: 'p' as const, slot: slot.replace('*', ''), min: slot.endsWith('*') ? 0 : +a, max: +b, n, gia: +gia * 1000, sat: +sat, dk, tho, say }; }),
  ...CH.split('\n').map((l) => { const [id, co, n, gia, sat, ai, tho, say] = l.split('|'); return { id: 'c_' + id, o: 'c' as const, slot: ai, min: 0, max: 5, n, gia: +gia * 1000, sat: +sat, dk: co, tho, say }; }),
];
export const HONGM = Object.fromEntries(HONG.map((x) => [x.id, x]));
/** Hỏng trong phòng thuộc hạng mục nào. Gián tính là chuyện chung của phòng. */
export const slotHong = (k: string) => (k === 'gian' || k === 'chuot' ? '' : HONGM[k]?.o === 'p' ? HONGM[k].slot : '');
/** Xác suất hỏng một món mỗi tháng theo cấp */
export const XSHONG = [0, .04, .03, .02, .01, .005];
