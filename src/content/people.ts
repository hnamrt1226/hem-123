import type { Attr } from '../core/types';
export const ATTR: Record<Attr, string> = { dry: 'Khô ráo', cool: 'Mát', quiet: 'Yên tĩnh', light: 'Nắng và sáng', net: 'Mạng', kitchen: 'Bếp', wc: 'Riêng tư', store: 'Chỗ chứa đồ', safe: 'An toàn', green: 'Cây xanh', social: 'Vui hàng xóm', clean: 'Giặt giũ, sạch sẽ', park: 'Chỗ xe', desk: 'Góc làm việc' };
export const ATTRS = Object.keys(ATTR) as Attr[];

/** id:tên:ca:hệ số thu nhập. Ca d ngày, m sớm, e chiều tối, n đêm, f ở nhà, s học */
const J = `sinh viên năm cuối:s:.8|thợ làm bánh:m:1|nhân viên kho:d:.95|kỹ thuật viên âm thanh:e:1.1|điều dưỡng:n:1.1|bán hàng online:f:1.05|nhân viên lưu trữ:d:.95|tài xế công nghệ:e:1|thợ may:f:.95|lập trình viên:f:1.5|nhân viên quán ăn:e:.9|giáo viên dạy kèm:e:1.05|học viên nghề tóc:d:.75|nhân viên rạp phim:e:.85|thợ sửa xe:d:1|biên tập video:f:1.2|nhân viên văn phòng:d:1.1|pha chế:e:.95|thợ chụp ảnh:f:1.05|kế toán:d:1.15|thợ điện lạnh:d:1.1|nhân viên bảo vệ:n:.85|nhân viên siêu thị:d:.9|phụ bếp:e:.9|công nhân may:d:.95|công nhân cơ khí:m:1.05|shipper:d:1|tiếp viên xe khách:m:1|thợ hồ:m:1|thợ mộc:d:1.05|dược sĩ nhà thuốc:e:1.15|giáo viên mầm non:d:.95|gia sư piano:e:1.1|nhạc công đám cưới:e:1|diễn viên lồng tiếng:f:1.1|người viết quảng cáo:f:1.2|thợ xăm:e:1.15|huấn luyện viên phòng tập:m:1.1|bán vé số kiêm chụp dạo:d:.75|nhân viên giặt ủi:m:.85|thợ làm móng:d:.95|kỹ thuật viên phòng lab:d:1.15|nhân viên trực tổng đài:n:.95|phiên dịch tự do:f:1.3|thợ khoá:d:1|người dắt chó thuê:m:.85|nhân viên thú y:d:1.05|thợ hoa:m:1|thực tập sinh kiến trúc:s:.85|sinh viên y:s:.85|nghiên cứu sinh:s:.95|thợ in áo:d:1|nhân viên sân bay:n:1.15|người làm mắm chay:f:.95|giao hoa đêm:n:.95|dẫn chương trình hội chợ:e:1.05|kiểm định vải:d:1.05|thợ đàn guitar:f:1`;
export const JOBS = J.split('|').map((s) => { const [n, shift, k] = s.split(':'); return { n, shift, k: +k }; });
export const JOB = Object.fromEntries(JOBS.map((j) => [j.n, j]));
export const SHIFT: Record<string, { n: string; out: number; back: number }> = { d: { n: 'làm ban ngày', out: 7, back: 18 }, m: { n: 'đi từ sáng sớm', out: 5, back: 14 }, e: { n: 'làm chiều tối', out: 13, back: 23 }, n: { n: 'làm ca đêm', out: 20, back: 6 }, f: { n: 'làm tại nhà', out: 10, back: 12 }, s: { n: 'đi học', out: 7, back: 16 } };

/** k = kiểu khách hiện cho người chơi, w = độ hay gặp (0 = không tới ngẫu nhiên, chỉ nhân vật riêng dùng), g = giới từng người (b nam, g nữ, x khác giới người đầu, ? tuỳ) */
export const TYPES: { id: string; n: string; k: string; s: number; w: number; g: string }[] = [
  { id: 'solo', n: 'ở một mình', k: 'Một mình', s: 1, w: 26, g: '?' }, { id: 'kinhdoanh', n: 'ở kiêm bán hàng tại phòng', k: 'Một mình', s: 1, w: 6, g: '?' }, { id: 'congtac', n: 'hay đi công tác, tháng ở nửa tháng', k: 'Một mình', s: 1, w: 4, g: '?' }, { id: 'thucung', n: 'ở với thú cưng', k: 'Một mình', s: 1, w: 7, g: '?' },
  { id: 'hoban', n: 'hai bạn ở ghép', k: 'Ở ghép', s: 2, w: 8, g: '??' }, { id: 'baban', n: 'ba bạn ở ghép', k: 'Ở ghép', s: 3, w: 6, g: '???' }, { id: 'calam', n: 'hai đồng nghiệp lệch ca', k: 'Ở ghép', s: 2, w: 4, g: '??' },
  { id: 'doi', n: 'đang yêu nhau', k: 'Cặp đôi', s: 2, w: 10, g: '?x' }, { id: 'vochong', n: 'vợ chồng trẻ', k: 'Cặp đôi', s: 2, w: 7, g: '?x' }, { id: 'moicuoi', n: 'mới cưới tháng trước', k: 'Cặp đôi', s: 2, w: 5, g: '?x' },
  { id: 'mecon', n: 'mẹ và con nhỏ', k: 'Gia đình', s: 2, w: 7, g: 'g?' }, { id: 'bocon', n: 'ba và con gái', k: 'Gia đình', s: 2, w: 5, g: 'bg' }, { id: 'giadinh', n: 'ba, mẹ và con', k: 'Gia đình', s: 3, w: 12, g: 'bg?' }, { id: 'giadinh4', n: 'ba, mẹ và hai con', k: 'Gia đình', s: 4, w: 9, g: 'bg??' },
  { id: 'bachau', n: 'bà và cháu đi học', k: 'Gia đình', s: 2, w: 0, g: 'g?' }, { id: 'anhem', n: 'hai anh em', k: 'Ở ghép', s: 2, w: 0, g: 'bb' }, { id: 'chiem', n: 'hai chị em', k: 'Ở ghép', s: 2, w: 0, g: 'gg' },
];
export const KIDS: Record<string, number> = { mecon: 1, bocon: 1, giadinh: 1, giadinh4: 2 };
/** defer = xác suất nền xin khất mỗi kỳ, flake = khuynh hướng bỏ ngang khi không vui, hag = mức trả giá */
export const TRAITS = [
  { id: 'dunghen', n: 'đúng hẹn', defer: .01, flake: .3, hag: .4, soc: 0, say: 'Dạ em ghi lịch rồi.' }, { id: 'xoixoi', n: 'xởi lởi', defer: .05, flake: .7, hag: .5, soc: 10, say: 'Dễ mà, có gì đâu!' },
  { id: 'kytinh', n: 'kỹ tính', defer: .01, flake: .8, hag: .9, soc: -4, say: 'Cho em xem lại chỗ này chút.' }, { id: 'ngainoi', n: 'ngại nói ra', defer: .04, flake: 1.1, hag: .2, soc: -2, say: 'Dạ… cũng được ạ.' },
  { id: 'noithang', n: 'nói thẳng', defer: .03, flake: .9, hag: .8, soc: 2, say: 'Nói thiệt là em không thích.' }, { id: 'haypha', n: 'hay pha trò', defer: .06, flake: .8, hag: .5, soc: 8, say: 'Em nghèo nhưng em vui.' },
  { id: 'lochuadao', n: 'lo chu đáo', defer: .02, flake: .4, hag: .5, soc: 5, say: 'Để em hỏi kỹ đã nha.' }, { id: 'hayquen', n: 'hay quên', defer: .08, flake: .8, hag: .3, soc: 3, say: 'Ủa hôm nay mùng mấy rồi?' },
  { id: 'tuthan', n: 'tự lập, ít nhờ ai', defer: .02, flake: .7, hag: .5, soc: -6, say: 'Em tự lo được.' }, { id: 'mongmo', n: 'mơ mộng', defer: .09, flake: 1, hag: .3, soc: 4, say: 'Phòng này đón hoàng hôn được nè.' },
  { id: 'tinhtoan', n: 'tính toán', defer: .02, flake: .9, hag: 1, soc: -2, say: 'Chia ra mỗi ngày là bao nhiêu ta?' }, { id: 'nonglong', n: 'nóng lòng', defer: .05, flake: 1.3, hag: .6, soc: 0, say: 'Chốt luôn được không?' },
  { id: 'hiensau', n: 'hiền, nhớ ơn', defer: .04, flake: .3, hag: .2, soc: 6, say: 'Dạ con cảm ơn nhiều.' }, { id: 'phieuluu', n: 'thích thay đổi', defer: .06, flake: 1.5, hag: .6, soc: 5, say: 'Ở đâu cũng được, miễn mới.' },
];
export const TRAIT = Object.fromEntries(TRAITS.map((t) => [t.id, t]));

/** Gu phòng trọ. w = trọng số từng nét của phòng, chỉ số quyết định độ hài lòng. */
export const TASTES: { id: string; n: string; d: string; w: Partial<Record<Attr, number>>; must: Attr[]; lines: string[] }[] = [
  { id: 'gon', n: 'Gọn, sạch, dễ thở', d: 'Ít đồ, ghét ẩm mốc, thích phòng sáng và khô.', w: { dry: 3, clean: 3, light: 2, store: 1 }, must: ['dry'], lines: ['Phòng có dột không ạ? Đợt trước em phơi luôn cả giấy tờ.', 'Em có đúng một vali. Nhưng cái vali đó không chịu được nấm mốc.', 'Tường này sơn che hay sơn thiệt vậy cô?'] },
  { id: 'songao', n: 'Lên hình phải đẹp', d: 'Mê nắng cửa sổ, cây cối, góc chụp.', w: { light: 4, green: 3, wc: 1, clean: 1 }, must: ['light'], lines: ['Bốn giờ chiều nắng có vô tới giường không ạ? Em hỏi vì công việc.', 'Cho em chụp thử một tấm rồi em mới biết em có ở không.', 'Bức tường vàng này đừng sơn lại nha, em năn nỉ.'] },
  { id: 'yentinh', n: 'Yên như thư viện', d: 'Ngủ lệch giờ hoặc dễ giật mình.', w: { quiet: 5, cool: 2, wc: 1 }, must: ['quiet'], lines: ['Bức tường này bên kia là phòng ngủ hay chỗ để máy giặt vậy?', 'Em ngủ lúc cả hẻm thức. Hỏi trước cho khỏi ghét nhau.', 'Con gà nhà bên gáy mấy giờ, dạ?'] },
  { id: 'nguoilam', n: 'Phòng là văn phòng', d: 'Cần mạng khoẻ, bàn tử tế, ít ồn.', w: { net: 4, desk: 4, quiet: 2, cool: 1 }, must: ['net'], lines: ['Cho em thử gọi video ở góc trong cùng được không?', 'Mạng rớt là em mất khách, mất khách là em trễ tiền phòng. Nói trước vậy.', 'Ổ cắm đủ cho hai màn hình không ạ?'] },
  { id: 'bepnuc', n: 'Có bếp mới là nhà', d: 'Nấu mỗi ngày, cần bếp thoáng và chỗ để hũ.', w: { kitchen: 5, store: 1, clean: 2, social: 1 }, must: ['kitchen'], lines: ['Kho cá trong phòng thì hàng xóm có chịu được không cô?', 'Con có ba cái nồi, hai cái chảo và một lời hứa với má là không ăn mì gói.', 'Bếp này để được hũ mắm nhỏ không? Hũ nhỏ thôi.'] },
  { id: 'reben', n: 'Rẻ, bền, khỏi màu mè', d: 'Chỉ cần khô ráo, giá mềm, chỗ để xe.', w: { dry: 2, park: 2, safe: 1 }, must: [], lines: ['Em đi suốt, về chỉ để ngủ. Có chỗ nào chỉ-để-ngủ thôi không?', 'Bớt máy lạnh ra thì bớt được nhiêu?', 'Đẹp quá em không dám ở đâu.'] },
  { id: 'vuicheo', n: 'Thích đông vui', d: 'Phải có người nói chuyện, có sân ngồi.', w: { social: 5, green: 1, clean: 1 }, must: [], lines: ['Xóm mình có hay ăn chung không? Em biết nướng.', 'Ở chung cư ba năm em biết được đúng một người, là bảo vệ.', 'Cuối tuần có ai đá bóng không anh?'] },
  { id: 'vuoncay', n: 'Nắng và chậu cây', d: 'Có nắng, có nước tưới, có đất cho cây.', w: { green: 5, light: 3 }, must: [], lines: ['Chỗ này buổi sáng có nắng không? Em nuôi húng quế.', 'Cây của em mười bốn chậu. Thật ra mười bảy.', 'Nước tưới cây có tính riêng không cô?'] },
  { id: 'nhieudo', n: 'Đồ nhiều hơn người', d: 'Cần tủ, cần kho. Nhiều tủ là vui.', w: { store: 5, dry: 2, safe: 1 }, must: ['store'], lines: ['Em có sáu thùng đồ. Mẹ em nói đem lên từ từ, tức là còn nữa.', 'Gác chịu được bao nhiêu ký? Sách ạ, không phải người.', 'Cái tủ này để lại luôn hả cô? Thương cô quá.'] },
  { id: 'matlanh', n: 'Nóng là không ngủ', d: 'Máy lạnh, mái mát, gió lùa.', w: { cool: 5, light: 1, quiet: 1 }, must: ['cool'], lines: ['Máy lạnh có sẵn hay mình chỉ có cái lỗ chờ thôi ạ?', 'Trưa tháng Tư phòng này mấy độ? Cô cứ nói thiệt.', 'Em chịu được chật, chịu được ồn, không chịu được nóng.'] },
  { id: 'mexe', n: 'Xe là người nhà', d: 'Xe phải có mái, có khoá, dễ dắt ra.', w: { park: 5, safe: 3 }, must: ['park'], lines: ['Xe về sau cùng có phải dậy sớm dắt cho cả xóm ra không?', 'Chiếc này em mua trả góp còn mười một tháng. Nó phải nằm trong nhà.', 'Có vòi nước rửa xe không anh?'] },
  { id: 'giutre', n: 'An toàn cho con nít', d: 'Cổng khoá, sân thoáng, ít nguy hiểm.', w: { safe: 4, dry: 2, clean: 2, social: 1 }, must: ['safe'], lines: ['Cổng khoá mấy giờ vậy em? Thằng nhỏ nhà chị biết mở chốt rồi.', 'Cầu thang có tay vịn không em?', 'Xóm có con nít không? Cho nó có bạn, bớt hỏi chị.'] },
  { id: 'giatdo', n: 'Quần áo thơm tho', d: 'Mặc đồng phục, giặt mỗi ngày.', w: { clean: 5, dry: 2, light: 1 }, must: [], lines: ['Mưa ba ngày thì ở đây mọi người phơi đồ ở đâu?', 'Em có năm bộ đồng phục trắng. Trắng thiệt.', 'Dây phơi chia theo phòng hay ai nhanh người đó phơi?'] },
  { id: 'riengtu', n: 'Đóng cửa là thế giới khác', d: 'Vệ sinh riêng, rèm kín, ít ai để ý.', w: { wc: 5, quiet: 2, safe: 2 }, must: ['wc'], lines: ['Nhà vệ sinh riêng không ạ? Câu này quyết định hết đó.', 'Xóm mình có hay hỏi thăm nhau nhiều không? Em hỏi để em chuẩn bị.', 'Cửa sổ có kéo kín được không cô?'] },
  { id: 'nghesi', n: 'Có chỗ làm ồn tử tế', d: 'Tập đàn, hát, thu âm. Cần cách âm.', w: { quiet: 3, desk: 3, social: 2, store: 1 }, must: [], lines: ['Em tập đàn từ bảy giờ tới tám giờ tối. Bài buồn thì em tập nhỏ.', 'Vỗ tay thử một cái được không ạ? Dạ, vang quá.', 'Hàng xóm mình thích bolero hay thích yên?'] },
  { id: 'coxua', n: 'Giữ nét xưa', d: 'Mê cửa xếp, gạch bông, ngại sửa hiện đại.', w: { green: 2, light: 2, social: 2, dry: 2 }, must: [], lines: ['Cửa xếp này còn kêu cót két không cô? Con thích tiếng đó.', 'Gạch bông này giờ kiếm không ra đâu.', 'Phòng này giống phòng ngoại con hồi đó quá.'] },
];
export const TASTE = Object.fromEntries(TASTES.map((t) => [t.id, t]));

/** thói quen hai mặt: tên | mặt vui | mặt phiền | nét ảnh hưởng tới hàng xóm */
const H = `hay nấu khuya|mang tô canh qua mời|mùi hành phi lúc 0 giờ|social+3,quiet-3
nhận hàng hộ hàng xóm|không ai lỡ đơn|hành lang đầy thùng|social+4,store-2
thích trồng rau|có rau cho cả xóm|tưới nhỏ giọt xuống dưới|green+5,dry-1
rủ bạn xem bóng đá|đông vui|vỡ oà lúc 2 giờ sáng|social+4,quiet-5
hay quên lấy đồ phơi|ai cũng quen áo của họ|chiếm dây phơi|clean-3
giặt đồ lúc sáng sớm|sân thơm mùi nước xả|máy quay lúc 5 giờ|clean+2,quiet-3
đeo tai nghe cả ngày|không làm phiền ai|gọi ba lần mới nghe|quiet+3,social-2
mê hát nhưng ngại hàng xóm|hát hay thiệt|chỉ hát được nửa bài|quiet-2,social+2
hay cho mượn đồ nghề|cái gì cũng sửa được|khoan tường không báo|safe+2,quiet-2
tập thể dục ngoài sân|kéo cả xóm dậy|nhạc đếm nhịp 5 giờ rưỡi|social+3,quiet-2
mua đồ theo thùng|chia lại giá sỉ|thùng giấy chất cao|store-3,social+2
thường về quê cuối tuần|đem trái cây lên|cuối tuần không ai lo phòng|social+2,safe-1
nuôi ăn mèo hoang|hết chuột|mèo đẻ trong thùng xe|social+2,clean-2
dậy quét sân|sân sạch trước 6 giờ|chổi tre kêu xoèn xoẹt|clean+4,quiet-1
ngồi hóng mát tới khuya|có người canh cổng|nói chuyện vang vô phòng|safe+3,quiet-3
rửa xe mỗi chiều|xe ai cũng được rửa ké|sân trơn|clean+1,dry-2
sưu tầm đồ cũ|kể chuyện rất hay|đồ cũ có mối|social+2,store-3
hay tổ chức sinh nhật|nhớ ngày của từng người|kim tuyến trôi xuống cống|social+5,clean-2
thích sửa đèn|xóm lúc nào cũng sáng|cúp cầu dao thử điện|light+2,safe-1
đọc truyện cho con nít|sân có tiếng cười|tụi nhỏ đòi thêm chương|social+4,quiet-1
để đèn ngoài cửa|người về khuya đỡ sợ|đèn hắt qua phòng bên|safe+3,quiet-1
nấu nồi lớn cuối tuần|ai cũng có phần|bồn rửa đầy|social+5,clean-3
nói điện thoại to|biết hết tin quê họ|biết hết tin quê họ|quiet-4,social+1
đốt nhang trầm|hẻm thơm|áo ai cũng thơm giống nhau|clean+1,cool-1
đi chân không ngoài hành lang|rất êm|hù người khác hoài|quiet+2
gom ve chai|có quỹ nước ngọt|góc sân leng keng|clean+1,store-2
hay tranh luận|tin gì cũng kiểm chứng|họp xóm kéo dài|social+1,quiet-1
giữ con giùm|phụ huynh yên tâm|sân có ba xe đồ chơi|safe+2,park-2
thích mở cửa đón gió|phòng ai cũng mát lây|muỗi cũng vô|cool+2,safe-1
ủ trà để ngoài sân|ấm trà chung|ly úp khắp nơi|social+3
xem dự báo mưa|la cả xóm lấy đồ|la cả lúc không mưa|dry+3,quiet-1
thích sắp lại dép|hành lang gọn|không tìm ra dép mình|clean+2`;
export const HABITS = H.split('\n').map((l) => { const [n, good, bad, fx] = l.split('|'); return { n, good, bad, fx: fx.split(',').map((f) => { const m = /^(\w+)([+-]\d+)$/.exec(f)!; return [m[1] as Attr, +m[2]] as [Attr, number]; }) }; });
export const HABIT = Object.fromEntries(HABITS.map((h) => [h.n, h]));

/** mục tiêu dài hạn: tên | loại kết quả | tốc độ | lời khi đạt */
const G = `dành tiền mua xe|stay|3|Mua được xe rồi! Cũ thôi, nhưng là của mình.
chờ bàn giao căn hộ|leave|3|Căn hộ bàn giao thiệt rồi. Ba năm rồi đó.
thi lấy chứng chỉ|raise|5|Đậu rồi! Công ty tăng lương luôn.
mở tiệm nhỏ|shop|3|Em gom đủ vốn làm một quầy nhỏ rồi.
chuyển về gần nhà|leave|3|Em xin được chỗ làm gần nhà ba má.
tìm phòng lâu dài|stay|2|Em tính ở đây luôn, khỏi tìm nữa.
trả góp laptop|raise|6|Trả xong kỳ cuối rồi. Giờ nhận việc lớn được.
đón người thân lên ở|join|4|Em của em lên thành phố, cho nó ở chung nha.
học nghề bếp|shop|3|Thầy nói tay em bán được rồi.
để dành cưới|leave|2|Tụi em chốt ngày rồi, sẽ dọn về nhà chung.
trả hết nợ cũ|raise|4|Hết nợ. Đêm qua em ngủ thẳng giấc.
đi làm nước ngoài|leave|3|Visa có rồi. Tháng sau em bay.
học xong bằng hai|raise|3|Tấm bằng thứ hai, nhìn nó mỏng mà nặng.
mua đất ở quê|stay|2|Mua được miếng đất nhỏ, chưa có đường vô.
ra ở riêng khỏi bạn cùng phòng|split|3|Tụi em vẫn thân, chỉ là cần hai cái nồi cơm.
nuôi em học đại học|raise|2|Em em ra trường rồi. Tới lượt em.
thi quốc tịch cho con mèo|stay|6|Nó có sổ tiêm chủng quốc tế rồi. Oai không?
viết xong cuốn truyện|stay|3|Viết xong rồi. Có một chương về cái hẻm này.
đổi sang việc ban ngày|shift|4|Từ nay em ngủ ban đêm như người ta.
tích đủ sáu tháng dự phòng|raise|4|Có quỹ rồi, giờ trễ lương cũng không run.
tập chạy hết 42 cây số|stay|5|Chạy hết rồi. Hai móng chân cũng hết.
có khách hàng quen|raise|4|Khách quay lại đủ nuôi em rồi.`;
export const GOALS = G.split('\n').map((l) => { const [n, k, sp, say] = l.split('|'); return { n, k: k as 'stay' | 'leave' | 'raise' | 'shop' | 'join' | 'split' | 'shift', sp: +sp, say }; });
export const GOAL = Object.fromEntries(GOALS.map((g) => [g.n, g]));

export const PETS = ['mèo vàng', 'mèo mun', 'chó cỏ', 'chó lùn', 'cặp vẹt', 'thỏ', 'rùa nước'];
export const NAMES = 'An|Ân|Ánh|Bách|Bảo|Bích|Bình|Cẩm|Châu|Chi|Cúc|Cường|Danh|Diễm|Diệp|Duy|Dương|Đan|Đạt|Đông|Đức|Giang|Giao|Hà|Hải|Hạ|Hân|Hậu|Hiền|Hiếu|Hoa|Hoài|Hoàng|Hồng|Huệ|Huy|Hương|Khải|Khang|Khánh|Khoa|Khuê|Kiên|Kiều|Kim|Lam|Lan|Lành|Lâm|Lê|Liên|Linh|Loan|Lộc|Long|Lụa|Lực|Ly|Mai|Mẫn|Mận|Minh|My|Nam|Nga|Ngân|Nghĩa|Ngọc|Nguyên|Nguyệt|Nhàn|Nhật|Nhi|Như|Nhung|Oanh|Phát|Phong|Phú|Phúc|Phương|Quân|Quang|Quế|Quốc|Quyên|Quỳnh|Sang|Sen|Sinh|Sơn|Sương|Tài|Tâm|Tân|Thái|Thanh|Thảo|Thắm|Thi|Thịnh|Thoa|Thu|Thư|Thuận|Thuỷ|Tiên|Tiến|Tín|Toàn|Trà|Trâm|Trang|Trí|Trinh|Trúc|Trung|Tú|Tuấn|Tuyền|Tuyết|Uyên|Vân|Vi|Việt|Vinh|Vũ|Vy|Xuân|Yên|Yến'.split('|');
export const MID = 'Gia|Minh|Bảo|Hữu|Thu|Kim|Ngọc|Thanh|Hoài|Nhật|Khánh|Tường|Mỹ|Quốc|Phương|Đình|Hồng|Trúc'.split('|');

export const CTX: Record<string, { n: string; d: string; dem: number; price: number; foot: number; shift: string; tastes: string[]; jobs: string[]; peak: number[] }> = {
  truong: { n: 'Gần trường', d: 'Khách đông mùa nhập học, vắng hè. Quán nước và đồ ăn vặt dễ sống.', dem: 1.15, price: 1, foot: 1.05, shift: 's', tastes: ['nguoilam', 'vuicheo', 'reben', 'songao'], jobs: ['sinh viên năm cuối', 'sinh viên y', 'nghiên cứu sinh', 'thực tập sinh kiến trúc', 'giáo viên dạy kèm', 'pha chế'], peak: [7, 11, 17] },
  xuong: { n: 'Gần cụm xưởng', d: 'Người làm ca nhiều, ăn sáng rất đông, cần yên để ngủ ngày.', dem: 1.05, price: .94, foot: 1.1, shift: 'm', tastes: ['reben', 'yentinh', 'giatdo', 'mexe', 'matlanh'], jobs: ['công nhân may', 'công nhân cơ khí', 'nhân viên kho', 'kiểm định vải', 'thợ điện lạnh', 'nhân viên bảo vệ'], peak: [5, 6, 17] },
  cho: { n: 'Gần chợ', d: 'Người qua lại cả ngày, sân và biển có giá, đổi lại ồn hơn.', dem: 1, price: 1.02, foot: 1.35, shift: 'd', tastes: ['bepnuc', 'nhieudo', 'vuicheo', 'coxua'], jobs: ['thợ hoa', 'bán hàng online', 'nhân viên siêu thị', 'người làm mắm chay', 'thợ khoá', 'tài xế công nghệ'], peak: [6, 8, 16] },
  dancu: { n: 'Trong hẻm dân cư', d: 'Yên, khách ở lâu, ít người qua lại nên buôn bán phải nhờ khách quen.', dem: .92, price: 1.05, foot: .78, shift: 'd', tastes: ['giutre', 'gon', 'riengtu', 'vuoncay', 'coxua'], jobs: ['nhân viên văn phòng', 'kế toán', 'giáo viên mầm non', 'điều dưỡng', 'lập trình viên', 'gia sư piano'], peak: [6, 17, 19] },
};

/** Khách đặc biệt viết tay: id|tên|look|nghề|kiểu hộ|gu|tính|thói quen|mục tiêu|xe|thú|tiền nhà|lời mở|điều riêng */
const C = `baykhoa|Chú Bảy Khoá|95|thợ khoá|solo|coxua|hiensau|thích sửa đèn|tìm phòng lâu dài|1||2500|Phòng nào ở hẻm này chú cũng có một chìa dự phòng. Chú giữ giùm thôi.|Chú giữ một lá thư ba mươi năm chưa đưa.
handuy|Hân và Duy|12|điều dưỡng|doi|yentinh|lochuadao|để đèn ngoài cửa|dành tiền mua xe|1||2700|Tụi em một người làm đêm, một người dậy sớm. Phòng yên là được ạ.|Mỗi ngày hai người gặp nhau đúng bốn mươi phút.
havy|Hạ Vy|6|sinh viên năm cuối|solo|bepnuc|hiensau|hay quên lấy đồ phơi|thi lấy chứng chỉ|0||2700|Phòng 103 còn trống không ạ? Em tìm đúng số phòng này lâu lắm rồi.|Má em từng ở phòng 103.
vy|Vy|4|biên tập video|solo|nguoilam|noithang|đeo tai nghe cả ngày|trả góp laptop|1||2700|Cho em ngồi sát nhà vệ sinh thử Wi-Fi được không ạ? Bàn em kê ngay đó.|Tối thứ Sáu nào em cũng phải gửi file nặng. Trễ là khách trừ tiền.
bat|Anh em Bắc – Nam|33|thợ sửa xe|anhem|mexe|haypha|hay cho mượn đồ nghề|mở tiệm nhỏ|2||2600|Tụi em có một xe chạy được. Chiếc kia sắp chạy được.|Chiếc kia "sắp chạy được" từ năm ngoái.
sau|Bà Sáu Mận|89|người làm mắm chay|bachau|bepnuc|hiensau|nấu nồi lớn cuối tuần|nuôi em học đại học|0||2300|Bà nấu ăn hơi nhiều. Hồi nào giờ chưa biết nấu ít.|Bà bán được mắm chay cho ba quán quen, chưa bao giờ nói với cháu là đủ tiền.
lamdo|Lâm Đỗ|61|thợ đàn guitar|solo|nghesi|mongmo|mê hát nhưng ngại hàng xóm|có khách hàng quen|1||2500|Vỗ tay thử một cái nghe coi. Ừ, phòng này sửa đàn được.|Anh từng có tiệm. Cháy. Anh kể chuyện đó rất nhanh.
tuyetanh|Chị Ánh|47|giáo viên mầm non|mecon|giutre|lochuadao|đọc truyện cho con nít|tìm phòng lâu dài|1||2800|Bé nhà chị tên Bún. Bún hỏi nhiều, em chịu khó trả lời nha.|Hai mẹ con chuyển ba chỗ trong một năm. Chị chỉ muốn một chỗ có tên trên cửa.
khoi|Khôi|12|lập trình viên|solo|riengtu|ngainoi|đi chân không ngoài hành lang|có khách hàng quen|1||2600|Em… xem xong rồi ạ. Dạ được.|Em nghỉ việc lớn để làm game một mình. Game về một cái hẻm.
casi|Út Bống|75|dẫn chương trình hội chợ|solo|vuicheo|xoixoi|mê hát nhưng ngại hàng xóm|có khách hàng quen|1||2400|Em hát hội chợ. Người ta tới mua nồi, tiện nghe em hát.|Em thu một đĩa, bán được hai mươi bảy bản. Em mua hết hai mươi.
hung|Chú Hưng|100|nhân viên bảo vệ|bocon|giutre|dunghen|để đèn ngoài cửa|nuôi em học đại học|1||2700|Con gái chú học lớp 11. Tối chú đi trực, chú hỏi kỹ cái cổng là vậy.|Chú trực đêm năm năm, chưa một lần tới muộn.
maymay|Hai chị em Mây – Mưa|18|thợ làm móng|chiem|songao|xoixoi|nói điện thoại to|mở tiệm nhỏ|2||3000|Tên thiệt đó chị. Má em sinh em bữa trời mưa.|Tụi em nhận làm móng tại nhà, khách vô ra chừng năm người một ngày.
ty|Tý Ba Lô|22|tiếp viên xe khách|congtac|reben|phieuluu|thường về quê cuối tuần|đi làm nước ngoài|0||1900|Một tháng em ở chừng mười hai bữa. Tính nửa giá được hông?|Có lần em ngủ quên trên xe, tỉnh dậy ở Cà Mau.
nhavan|Thầy Lễ|94|giáo viên dạy kèm|solo|yentinh|kytinh|hay tranh luận|viết xong cuốn truyện|0||2500|Phòng này từng có ai… biến mất chưa? Không có à. Tiếc nhỉ.|Tôi viết truyện kinh dị mười hai năm, còn sợ bóng tối.
cuuho|Nâu và chó Đậu|40|người dắt chó thuê|thucung|vuoncay|hiensau|nuôi ăn mèo hoang|tìm phòng lâu dài|1|chó cỏ|2500|Đậu không sủa đâu ạ. Nó chỉ thở mạnh.|Em cứu hộ động vật. Hiện giờ 'chỉ một con' là con số tạm thời.
tham|Thắm|11|điều dưỡng|solo|yentinh|tuthan|quên giờ|đổi sang việc ban ngày|1||2900|Bảy giờ sáng em mới đi ngủ. Ai khoan tường giờ đó em khóc thiệt.|Em trực khoa cấp cứu. Ở nhà em không muốn nghe chuông.
quanghuy|Quang và Huy|66|pha chế|doi|bepnuc|xoixoi|ủ trà để ngoài sân|mở tiệm nhỏ|1||3300|Tụi em ở chung bốn năm rồi. Cãi nhau chủ yếu về cà phê.|Tụi em đang dành tiền mở quán, còn thiếu một cái tên.
banhmi|Cô Tư Bánh Mì|79|thợ làm bánh|kinhdoanh|bepnuc|noithang|giặt đồ lúc sáng sớm|mở tiệm nhỏ|1||2800|Cô thuê phòng, tiện thì thuê luôn góc sân. Không được một thì mình bàn hai.|Lò bánh cũ của cô bị giải toả, khách vẫn hỏi cô dời đi đâu.
thientai|Nhím|30|sinh viên năm cuối|solo|yentinh|lochuadao|xem dự báo mưa|học xong bằng hai|1||2000|Theo em tính thì phòng này nên giá hai triệu lẻ bốn trăm hai mươi đồng.|Em mười bảy tuổi, học năm cuối. Em chưa có bạn nào cùng tuổi.
donho|Đội Đờn Ca Nhỏ|58|nhạc công đám cưới|baban|nghesi|haypha|rủ bạn xem bóng đá|có khách hàng quen|2||3600|Ba đứa, một cây kèn, một cái trống. Trống để ở nhà bạn. Tạm thời.|Cuối tuần có show, trong tuần tụi em hiền lắm.
hoasen|Cô Sen|72|thợ hoa|solo|vuoncay|hiensau|dậy quét sân|mua đất ở quê|1||2400|Ba giờ sáng cô ra chợ hoa. Cô đi nhẹ, con đừng lo.|Hoa ế cô không vứt. Cô để trước cửa từng phòng.
bacu|Bà Tám Lụa|99|kiểm định vải|solo|coxua|tinhtoan|thích sắp lại dép|tìm phòng lâu dài|0||1900|Tui già rồi, tính rẻ rẻ thôi nghen. Tui chỉ có một cái giỏ.|Trong giỏ có mười một tờ giấy đất. Bà đi ở trọ để chọn người.
tieuthu|Uyển Nhi|25|phiên dịch tự do|solo|songao|mongmo|để đèn ngoài cửa|đi làm nước ngoài|0||4500|Phòng này… có người dọn hằng ngày không ạ? À, không sao, em hỏi chơi.|Em bỏ nhà đi được bốn hôm. Em chưa từng tự nấu cơm.
thotho|Anh Đáng|43|thợ điện lạnh|giadinh|coxua|dunghen|hay cho mượn đồ nghề|tìm phòng lâu dài|2||3400|Cái cổng này… hồi đó sơn màu xanh dương. Mà thôi, cho anh coi phòng.|Anh lớn lên ở chính hẻm này, phòng cuối, tới năm chín tuổi.
rua|Kha và rùa Tốc Độ|52|thực tập sinh kiến trúc|thucung|songao|mongmo|sưu tầm đồ cũ|học xong bằng hai|1|rùa nước|2500|Con rùa tên Tốc Độ. Nó chưa đi lạc bao giờ, vì chưa kịp.|Em vẽ lại từng căn trọ em từng ở. Căn này là căn thứ chín.
daigia|Chú Phú|85|kiểm định vải|solo|reben|hiensau|dậy quét sân|tìm phòng lâu dài|1||1800|Chú cần chỗ có tiếng người. Còn lại sao cũng được.|Chú có ba nhà máy và chưa ăn tối với ai suốt hai năm.
nhiepanh|Bà Năm Xinh|96|thợ chụp ảnh|solo|vuicheo|hiensau|ngồi hóng mát tới khuya|tìm phòng lâu dài|0||1900|Má chụp hình dạo hai mươi năm. Đứng thẳng lên coi nào.|Má giữ một hộp hình của những người chưa quay lại lấy.
streamer|Trà Không Đường|3|diễn viên lồng tiếng|solo|nguoilam|haypha|nói điện thoại to|có khách hàng quen|1||2500|Em phát trực tiếp mỗi tối. Khán giả của em đông lắm, có hôm tới mười một người.|Trong mười một người đó có má em dùng hai tài khoản.
thohai|Chú Hai Hồ|91|thợ hồ|hoban|reben|noithang|hay cho mượn đồ nghề|mua đất ở quê|2||2200|Mái chỗ kia ai lợp mà ngược sóng vậy con? Thôi để chú coi.|Chú hay sửa giùm rồi quên lấy tiền.
hoasi|Mộc Lan|15|thợ in áo|solo|nghesi|tuthan|đốt nhang trầm|có khách hàng quen|1||2400|Tường trắng quá. Em sẽ cố không vẽ lên. Em nói là cố thôi.|Em vẽ đi vẽ lại một người, lần nào cũng chừa khuôn mặt.
daubep|Bếp trưởng Quý|36|phụ bếp|solo|bepnuc|kytinh|hay nấu khuya|mở tiệm nhỏ|1||2500|Dao tôi tự mang. Bếp thì phải đứng thử mới biết.|Tôi bị cho nghỉ vì cãi khách về nước mắm. Tôi vẫn đúng.
ngoaihanh|Ông Ngoại Hạnh Phúc|98|kiểm định vải|bachau|coxua|kytinh|thích sắp lại dép|nuôi em học đại học|1||2600|Vải rèm này pha bảy phần ny-lông. Mà thôi, chuyện đó tính sau.|Ông tên Hạnh, cháu tên Phúc. Ông ghép tên cho vui thành biệt danh.
giaodem|Dũng Giao Đêm|64|giao hoa đêm|solo|matlanh|nonglong|rửa xe mỗi chiều|trả hết nợ cũ|1||2400|Ban ngày em ngủ, trưa nóng là em thức. Thức là em cọc.|Em trả nợ giùm người anh, còn mười bốn tháng.`;
export const CAST = C.split('\n').map((l) => { const [id, n, look, job, type, taste, trait, habit, goal, bikes, pet, bud, line, secret] = l.split('|'); return { id, n, look: +look, job, type, taste, trait, habit: HABIT[habit] ? habit : 'đeo tai nghe cả ngày', goal, bikes: +bikes, pet, budget: +bud * 1000, line, secret }; });

/** Người quen cố định trong hẻm */
export const NPC: Record<string, { n: string; look: number; d: string }> = {
  may: { n: 'Dì May', look: 87, d: 'Chủ cũ, đã giao xóm để nghỉ ngơi. Thỉnh thoảng ghé thăm.' }, hanh: { n: 'Cô Hạnh', look: 9, d: 'Bán xôi sáng, nhớ khách bằng món họ ăn.' }, tin: { n: 'Anh Tín quảng cáo', look: 26, d: 'Đo tường trước, hỏi sau.' },
  tho: { n: 'Chú Sáu thợ', look: 90, d: 'Đội thợ quen, báo giá bằng cách nhìn trời.' }, to: { n: 'Ông Ba tổ trưởng', look: 103, d: 'Giữ chìa khoá trạm bơm và mọi tin đồn đã xác minh.' }, tap: { n: 'Bà Tư tạp hoá', look: 82, d: 'Bán thiếu có sổ, sổ có hình trái tim.' },
  ship: { n: 'Phong shipper', look: 20, d: 'Biết ai ở nhà giờ nào hơn cả chủ trọ.' }, lai: { n: 'Chị Lài cà phê', look: 53, d: 'Chủ quán bên kia hẻm, cạnh tranh mà vẫn cho mượn đá.' }, nhan: { n: 'Nhàn bán trà', look: 34, d: 'Xe trà tắc, tính ly bằng gạch than.' },
  thua: { n: 'Anh Thừa', look: 45, d: 'Người gửi chiếc xe thứ năm.' }, ke: { n: 'Chú Kế nhà bên', look: 97, d: 'Hàng xóm rao bán nhà ba lần, ba giá.' }, cho: { n: 'Mẫn điện nước', look: 31, d: 'Tới trễ nhưng sửa một lần là êm.' }, khach: { n: 'Khách lạ', look: 14, d: 'Đi ngang hẻm rồi ghé hỏi.' }, khachb: { n: 'Bạn của khách', look: 41, d: 'Đi cùng cho vui.' }, meo: { n: 'Mèo Cam', look: 0, d: 'Không trả tiền phòng.' },
};
/** Tên nghe rõ là nam hoặc nữ, để ngoại hình khớp tên. Tên không có ở đây thì ai đặt cũng được. */
export const BOY = new Set('Bách Bảo Bắc Cường Danh Duy Đạt Đông Đức Hải Hậu Hiếu Hoàng Huy Khải Khang Khoa Khôi Kiên Lâm Lộc Long Lực Minh Nam Nghĩa Nhật Phát Phong Phú Phúc Quân Quang Quốc Sang Sinh Sơn Tài Tân Thái Thịnh Tiến Tín Toàn Trí Trung Tuấn Việt Vinh Vũ Đỗ Hưng Dũng Quý Kha'.split(' ')), GIRL = new Set('Ánh Bích Cẩm Chi Cúc Diễm Diệp Giao Hân Hiền Hoa Hồng Huệ Hương Kiều Lan Liên Linh Loan Lụa Ly Mai Mận My Nga Ngân Nguyệt Nhi Như Nhung Oanh Phương Quế Quyên Quỳnh Sen Sương Thảo Thắm Thi Thoa Thu Thư Thuỷ Tiên Trà Trâm Trang Trinh Trúc Tuyền Tuyết Uyên Vân Vi Vy Xuân Yến Nhàn Hạnh'.split(' '));
