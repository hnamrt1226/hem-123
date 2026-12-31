import type { Attr } from '../core/types';
/** Câu nói trên đầu khách. Câu than và câu khen lấy từ chỉ số thật của phòng nên nghe là biết phòng thiếu gì. */
export const BAD: Partial<Record<Attr, string[]>> = {
  dry: ['Tường lại rịn nước rồi…', 'Mùi ẩm này giặt hoài không hết.', 'Mưa là phải kê thau.'],
  cool: ['Nóng quá trời nóng!', 'Quạt chạy hết số mà vẫn đổ mồ hôi.', 'Ước gì có cái máy lạnh.', 'Trưa nay phòng này rang được đậu.'],
  quiet: ['Ồn vầy sao ngủ nổi.', 'Phòng bên mở phim gì mà mình thuộc thoại luôn.', 'Lại tiếng xe rú ngoài hẻm.'],
  light: ['Ban ngày mà cũng phải bật đèn.', 'Phòng tối om, không biết mấy giờ.', 'Cây của mình thiếu nắng rồi.'],
  net: ['Mạng xoay vòng vòng nữa rồi.', 'Alo? Alo? Rớt mạng rồi!', 'Coi video mà như coi hình.'],
  kitchen: ['Thèm nấu cơm mà bếp chật quá.', 'Lại mì gói. Tại không có chỗ nấu.', 'Có cái bếp tử tế thì hay biết mấy.'],
  wc: ['Nước chảy như nước mắt vậy.', 'Tắm mà phải canh giờ.', 'Nhà vệ sinh cũ quá rồi.'],
  store: ['Đồ để đâu bây giờ?', 'Mở tủ ra là đồ ụp vô mặt.', 'Cần thêm cái tủ. Hoặc bớt áo. Thôi thêm tủ.'],
  safe: ['Khoá cửa này lung lay ghê.', 'Tối về một mình cũng hơi sợ.', 'Cầu thang tối quá.'],
  green: ['Nhìn quanh toàn xi măng.', 'Ước gì có chút cây xanh.'], social: ['Xóm vắng ghê, chẳng có ai tám.', 'Ở đây mà chưa biết tên phòng bên.'],
  clean: ['Ai quét hành lang vậy? À, không ai.', 'Bụi ở đâu ra hoài.', 'Có mùi gì lạ lạ.'], park: ['Dắt xe ra phải dời bốn chiếc.', 'Xe mình lại bị kẹt ở trong.'], desk: ['Ngồi giường làm việc đau lưng quá.', 'Cái bàn này kê được mỗi cái ly.'],
};
export const GOOD: Partial<Record<Attr, string[]>> = {
  dry: ['Mưa lớn mà phòng khô ran.'], cool: ['Mát rượi, khỏi đi đâu hết.', 'Máy lạnh chạy êm ru.'], quiet: ['Yên ghê, nghe được tiếng mình nghĩ.', 'Tối qua ngủ một mạch tới sáng.'], light: ['Nắng vô đẹp quá, chụp cái đã.', 'Sáng ra là thấy tỉnh.'],
  net: ['Mạng chạy vèo vèo.'], kitchen: ['Hôm nay nấu nồi canh chua.', 'Bếp này nấu gì cũng ngon.'], wc: ['Nước nóng thiệt là đã.'], store: ['Đồ nào vô chỗ nấy, sướng.'], safe: ['Cửa nẻo chắc chắn, yên tâm.'], green: ['Chậu cây ra lá mới kìa!'],
  social: ['Xóm này vui, về là có người hỏi.', 'Phòng bên mới cho tô chè.'], clean: ['Hành lang sạch bong.'], park: ['Xe để gọn, sáng dắt cái là đi.'], desk: ['Bàn này ngồi làm cả ngày được.'],
};
export const TASTESAY: Record<string, string[]> = {
  gon: ['Bớt được một món nữa là phòng thở được.', 'Dọn phòng xong thấy đời dễ hơn.'], songao: ['Góc này lên hình đẹp nè.', 'Chụp ba trăm tấm, đăng một tấm.'], yentinh: ['Suỵt.', 'Nút tai mình để đâu rồi?'], nguoilam: ['Cho em xin năm phút, đang họp.', 'File cuối, bản cuối, cuối thật.'],
  bepnuc: ['Bữa nay kho cá, xin lỗi cả tầng trước.', 'Ai có chanh cho xin một trái!'], reben: ['Cái này sửa lại xài thêm hai năm.', 'Rẻ là được, đẹp tính sau.'], vuicheo: ['Tối nay ai rảnh ra sân không?', 'Có ai chơi bài không? Chơi vui thôi!'], vuoncay: ['Húng quế ơi, lớn lẹ nha.', 'Tưới cây trước, tưới mình sau.'],
  nhieudo: ['Món này lỡ sau này cần thì sao.', 'Mình mới mua thêm một cái thùng để đựng thùng.'], matlanh: ['Hai mươi bốn độ là chân lý.', 'Mở tủ lạnh đứng chút cho mát.'], mexe: ['Để rửa xe cái, mai trời mưa cũng rửa.', 'Tiếng máy hôm nay ngọt ghê.'], giutre: ['Con ơi, xuống khỏi đó!', 'Ăn hết chén này rồi mới được ra sân nha.'],
  giatdo: ['Nắng rồi, giặt lẹ!', 'Mùi áo mới phơi là nhất.'], riengtu: ['Hôm nay không tiếp khách.', 'Đóng cửa lại là xong một ngày.'], nghesi: ['Nốt này cao quá, thôi hạ xuống.', 'La la la… à khoan, sai lời.'],
};
export const TIME: Record<string, string[]> = {
  sang: ['Dậy… rồi ngủ thêm năm phút.', 'Ai lấy giùm hộp xôi chưa?', 'Trễ giờ rồi, đôi dép đâu?', 'Cà phê đâu, đời đâu?'], trua: ['Trưa nay ăn cơm hay ăn bún?', 'Ngủ trưa chút xíu. Chút xíu thôi.'], chieu: ['Về tới nhà rồi, khoẻ!', 'Ai đang chiên trứng thơm quá.', 'Kẹt xe một tiếng, còn cái xác về.'], toi: ['Coi hết tập này rồi ngủ.', 'Ăn khuya không tính, đúng không?', 'Điện thoại còn hai phần trăm!'], khuya: ['Sao mình còn thức vậy?', 'Đếm cừu tới con thứ hai trăm rồi.'],
  cuoi: ['Còn mấy ngày nữa mới có lương…', 'Cuối tháng, mì gói lên ngôi.', 'Ví mình nhẹ như lòng mình.'], dau: ['Mùng 1 tới rồi, chuẩn bị tiền phòng.', 'Nghe tiếng dép là biết ai tới gõ cửa.'], luong: ['Có lương rồi! Trà sữa nào!', 'Ting ting! Nghe đã cái tai.'], tet: ['Sắp Tết rồi, vé xe chưa mua!', 'Về quê mang gì cho má đây?'], pet: ['Ai cắn dép tao nữa đây?', 'Sen nè, ra ăn cơm.', 'Con mèo nhìn mình như chủ nợ.'],
};
/** Hai người đứng gần nhau: câu hỏi và câu đáp */
export const DUO: [string, string][] = [
  ['Ê, ăn gì chưa?', 'Chưa, đang chờ ai rủ nè.'], ['Hôm qua cúp điện hả?', 'Không, phòng anh quên cắm thôi.'], ['Cho mượn cây chổi nha.', 'Tháng trước mượn chưa trả đó.'], ['Nghe nói đầu hẻm có quán mới.', 'Đi thử đi, em trả… lần sau.'], ['Ai hát khuya vậy?', 'Ủa, em tưởng cách âm tốt.'],
  ['Tối coi đá banh không?', 'Coi, mà đừng la giống bữa trước.'], ['Chị có thấy con mèo đâu không?', 'Nó đang nằm trên áo mới giặt của em đó.'], ['Mai ai đổ rác?', 'Người vừa hỏi.'], ['Xe anh chắn xe em rồi.', 'Vậy là mình có duyên.'], ['Phòng bên thơm mùi gì vậy?', 'Mùi em nấu cháy.'],
  ['Trời sắp mưa đó!', 'Thôi rồi, đồ của tôi!'], ['Dạo này sao rồi?', 'Vẫn thở, vẫn đóng tiền phòng.'], ['Em cao thêm hả?', 'Dạ không, tại em mới mua dép.'], ['Chủ nhà mình dễ ha.', 'Ừ, miễn đúng mùng 1.'], ['Mượn sạc chút nha.', 'Chút của bạn là mấy ngày?'], ['Có ai rành sửa vòi nước không?', 'Em rành gọi thợ.'],
];
