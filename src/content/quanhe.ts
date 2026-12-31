/** Chuyện nhỏ giữa hai người, tự diễn ra ngoài hành lang: [ghi vào lịch sử, câu của A, câu của B] */
type L = [string, string, string][];
export const KE: Record<string, L> = {
  quen: [['{A} và {B} bắt đầu hay chào nhau', 'Ủa, phòng bên đó hả?', 'Dạ, em ở đây lâu rồi mà!'], ['{A} xin {B} mật khẩu mạng', 'Cho xin mật khẩu mạng với.', 'Tám số tám. Dễ nhớ ha.'], ['{B} giữ cổng cho {A}', 'Cảm ơn nha, tay xách nhiều quá.', 'Khỏi khách sáo, hàng xóm mà.']],
  ban: [['{A} và {B} thành bạn', 'Tối nay ăn hủ tiếu không?', 'Đi! Em đói từ trưa.'], ['{A} rủ {B} đi siêu thị', 'Đi siêu thị chung cho đỡ tiền xe.', 'Đợi em lấy cái túi.'], ['{A} kể {B} nghe chuyện công ty', 'Sếp em bữa nay lạ lắm.', 'Kể đi, có trà sẵn nè.']],
  than: [['{A} và {B} thành bạn thân', 'Có chuyện gì cũng gọi em nha.', 'Nửa đêm cũng gọi à?'], ['{B} giữ giùm {A} chìa khoá dự phòng', 'Giữ giùm em cái chìa sơ cua.', 'Để em cất chung với chìa của em.']],
  sothich: [['{A} và {B} cùng mê {mon}', 'Trời, cũng mê {mon} hả?', 'Mê từ hồi nhỏ lận!'], ['{A} chỉ {B} thêm về {mon}', 'Để chỉ cho một mẹo nè.', 'Hay vậy mà giờ mới nói.']],
  giup: [['{B} lấy đồ phơi giùm {A} lúc trời mưa', 'Đồ em đâu hết rồi?', 'Em ôm vô rồi, khô nguyên.'], ['{A} nhận hàng giùm {B}', 'Có hàng nè, nặng dữ.', 'Cảm ơn, chia một gói bánh nha.'], ['{B} sửa cái quạt cho {A}', 'Nó kêu như máy bay.', 'Thiếu có con ốc thôi.'], ['{A} cho {B} mượn dù', 'Cầm đi, em có hai cây.', 'Mai em trả liền.']],
  cam: [['{A} vô tình đứng nói chuyện với {B} hơi lâu', 'Ủa… thang máy tới rồi kìa.', 'Ừ… thôi đi chuyến sau.'], ['{A} và {B} vẫy tay chào nhau hai lần', 'Chào… nãy chào rồi hả?', 'Chào lại cho chắc.'], ['{B} đỏ mặt khi gặp {A}', 'Hôm nay trời đẹp ha.', 'Dạ… mà đang mưa mà?']],
  thamA: [['{A} mua dư một ly trà sữa cho {B}', 'Quán làm dư một ly, uống giùm.', 'Quán đó làm dư hoài ta.'], ['{A} giữ thang máy đợi {B}', 'Từ từ, còn chờ được mà.', 'Chờ em nãy giờ luôn hả?'], ['{A} nhận bưu kiện cho {B}', 'Có đồ nè, giữ kỹ lắm.', 'Ơ, cột nơ đâu ra vậy?'], ['{A} tưới cây giùm {B}', 'Cây khoẻ lắm, đừng lo.', 'Hèn gì nó tươi hơn em.']],
  thamB: [['{B} mời {A} một phần đồ ăn', 'Thơm quá, nấu dư hả?', 'Dạ… dư đúng một phần.'], ['{B} canh giờ về trùng với {A}', 'Ủa, lại gặp nữa.', 'Trùng hợp ghê ha!'], ['{B} sửa xe cho {A}', 'Xe chạy êm rồi, hay vậy.', 'Có gì cứ gọi em nha.']],
  timhieu: [['{A} và {B} đi ăn tối với nhau', 'Quán này ngồi được không?', 'Ngồi đâu cũng được.'], ['{A} và {B} ngồi trên sân nói chuyện tới khuya', 'Về phòng chưa?', 'Năm phút nữa thôi.'], ['{A} và {B} đi xem phim', 'Phim dở mà vui.', 'Vui là được rồi.']],
  toido: [['{A} và {B} chính thức quen nhau', 'Vậy… mình quen nhau nha?', 'Ừ. Nói sớm có phải hay không.'], ['{B} nhận lời {A}', 'Em đồng ý thiệt hả?', 'Thiệt. Thôi đừng nhảy, dưới có người.']],
  tuchoi: [['{A} và {B} dừng ở mức bạn', 'Mình làm bạn thôi nha.', 'Ừ… bạn cũng được mà.'], ['Lời tỏ tình không thành', 'Em quý, mà không phải kiểu đó.', 'Hiểu rồi. Đừng né nhau là được.']],
  yeu: [['{A} nấu cơm cho {B}', 'Hôm nay cơm hơi khét.', 'Khét vẫn ngon.'], ['{A} và {B} cùng xách đồ về', 'Để anh, để em, để ai xách?', 'Mỗi người một quai.'], ['{A} chờ {B} trước cổng', 'Về trễ vậy, đói chưa?', 'Thấy mặt là hết đói.']],
  gian: [['{A} và {B} giận nhau', 'Sao đọc rồi không trả lời?', 'Đang bận mà!'], ['{A} và {B} giận nhau vì trễ hẹn', 'Hẹn sáu giờ mà.', 'Kẹt xe thiệt mà…']],
  chiatay: [['{A} và {B} chia tay', 'Thôi mình dừng ở đây.', 'Ừ. Giữ sức khoẻ nha.'], ['{A} trả lại đồ cho {B}', 'Cái áo khoác nè.', 'Cứ giữ đi.']],
  kho: [['{A} khó chịu với {B} vì {ly}', 'Lại nữa rồi đó.', 'Gì, em có làm gì đâu?'], ['{A} và {B} gặp nhau mà không chào', 'Hừ.', 'Hừ gì mà hừ.'], ['{A} đóng cửa hơi mạnh khi thấy {B}', 'Đi ngang thôi cũng bực.', 'Ủa, bực ai vậy trời?']],
  cai: [['{A} và {B} cãi nhau vì {ly}', 'Nói ba lần rồi nha!', 'Em cũng nói ba lần rồi!'], ['{A} và {B} lời qua tiếng lại về {ly}', 'Nhà này đâu phải của riêng ai.', 'Đúng rồi, nên nhường em đi!']],
  cach: [['{A} và {B} không nhìn mặt nhau nữa', 'Từ nay coi như không quen.', 'Được thôi.'], ['{A} đổi giờ đi thang để khỏi gặp {B}', 'Thấy mặt là em đi cầu thang.', 'Khoẻ, thang rộng.']],
  hoa: [['{A} và {B} tự làm hoà', 'Thôi bữa đó em cũng sai.', 'Em cũng nóng. Bỏ qua nha.'], ['{A} để bịch xoài trước cửa {B}', 'Xoài nhà em, ăn thử đi.', 'Ngọt. Thôi hết giận.']],
};
/** Hình nhỏ hiện trên đầu: tim, gian, vo (tim nứt), noi, vui */
export const KEW: Record<string, string> = { cam: 'tim', thamA: 'tim', thamB: 'tim', timhieu: 'tim', toido: 'tim', yeu: 'tim', gian: 'gian', kho: 'gian', cai: 'gian', cach: 'gian', chiatay: 'vo', tuchoi: 'vo', than: 'vui', hoa: 'vui', ban: 'vui', giup: 'vui' };
