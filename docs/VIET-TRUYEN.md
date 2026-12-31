# Viết truyện cho HẺM 123

Nội dung nằm trong các tệp `.txt` ở `src/content`. Sửa xong chạy `npm test`, sai cú pháp sẽ báo lỗi.

## Chuyện nhiều hồi (`grand`, `cast`, `major`, `personal`, `arch`)

```
# ma|Tên chuyện|loại|điều kiện|A:any;B:any
@a|0
A: Câu nói của khách A.
_: Lời kể.
*Lựa chọn||sat.A+4;rep+1|b
*Lựa chọn khác|cash>=2|cash-2000|=ketxau
@b|20
...
=ketxau|Tên kết|rep-1
Lời kết.
```

- `@hồi|số ngày chờ`. Lựa chọn: `*chữ|điều kiện|hiệu quả|hồi kế tiếp` hoặc `=kết`.
- Loại: `dai` đại cốt truyện, `rieng` nhân vật đặc biệt, `lon`, `nho`, `kt`.

## Chuyện lẻ (`events`, `follow`)

`*chữ|điều kiện|hiệu quả|câu kết quả`

## Hiệu quả hay dùng

| Viết | Nghĩa |
| --- | --- |
| `cash-500` | trừ 500 nghìn |
| `sat.A+5`, `sat*+2` | A vui thêm, cả nhà vui thêm |
| `rep+2`, `foot+3` | tiếng lành, khách qua hẻm |
| `rel.A.B+10` | A và B thân hơn |
| `mod.quiet-6x30` | cả nhà ồn hơn trong 30 ngày |
| `scene.lau` | diễn cảnh ăn lẩu |
| `next.f_meoconx40` | 40 ngày sau gọi chuyện tiếp nối |

Nét phòng dùng được: dry cool quiet light net kitchen wc store safe green social clean park desk.

## Mạch truyện chính (`src/content/plot.txt`)

Lời thoại nằm ở `grand.txt` (chương chính) và `cast.txt` (nhân vật). `plot.txt` giữ phần dẫn để người chơi luôn hiểu đang có chuyện gì:

- `# id|bối cảnh|việc cần làm|điều kiện mở`: mười chương chính xếp theo thứ tự ưu tiên. Ba truyện của nhà thuê đầu tiên để trống phần cuối.
- `@hồi|tên hồi|tình huống cần quyết`
- `>kết quả`: mỗi lựa chọn một dòng, đúng thứ tự lựa chọn trong `grand.txt` hoặc `cast.txt`.

Xong n chương thì được xây tới tầng n + 1. Test sẽ báo nếu thiếu hồi hoặc thiếu kết quả.

## Chuyện có hình và hên xui (`viec`, `tinh`)

- `% ro`, `% lam`, `% vui`, `% tinh`: loại của các chuyện bên dưới (rắc rối, làm ăn, đời sống, tình cảm).
- `^phong A:buon:e7 +xo@30,60 *giot`: hình minh hoạ. Nền, vai:thế:mặt, món@trái,đáy, hiệu ứng. Danh sách nằm trong `src/render/minh.ts`.
- `~25|hiệu quả|kết quả` ngay dưới một lựa chọn: 25% ra kết quả này.
- Vai theo cặp: `A:~kho;B:~`. Điều kiện `goi` là chuyện chỉ do quan hệ gọi tới, không rút ngẫu nhiên.
- Lựa chọn nào cũng phải có hiệu quả, test sẽ báo nếu thiếu.
