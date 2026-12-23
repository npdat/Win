# Web ôn tập học kỳ I – Lớp 1 (Khải Anh)

Bộ đề ôn tập trực tuyến: **Toán (12 đề, 3 bộ) + Tiếng Anh (4 đề) + Đọc hiểu + Bài toán Olympic mỗi ngày**, làm bài trực tiếp trên máy, tự chấm điểm, hiện đáp án đúng kèm lời giải thích để bé sửa bài.

## Truy cập

- **Máy tính:** mở [index.html](./index.html) trực tiếp, hoặc chạy `python3 -m http.server` rồi vào `http://localhost:8000`.
- **Sau khi bật GitHub Pages:** trang chính sẽ ở `https://npdat.github.io/Win/` — gửi link này cho bé mở trên điện thoại là dùng được ngay.

## Bật GitHub Pages (chỉ cần1 lần)

GitHub yêu cầu **chủ repo** bật Pages (token của GitHub Actions không có quyền này):

1. Vào **Settings → Pages**
2. Ở mục **Source**, chọn **GitHub Actions** (hoặc *Deploy from a branch: main*)
3. Bấm **Save**

Sau đó vào tab **Actions → "Deploy to GitHub Pages" → Run workflow** (hoặc bấm *Re-run*), đợi1–2 phút là web online.

## 🧠 Bài toán Olympic mỗi ngày

Trang [olympic.html](./olympic.html): mỗi ngày **5 câu toán tư duy/olympic** để bé làm đều đặn.

- **Bài cố định theo ngày:** 5 câu được chọn bằng “hạt giống” là ngày + mức, nên mọi máy cùng mở đều thấy đúng bài này; bé làm xong vẫn **làm lại được**.
- **3 mức:** 🌱 Dễ – 🌿 Vừa – 🌳 Nâng cao. Mặc định xoay theo ngày, bé bấm chọn mức thì máy nhớ lựa chọn.
- **Kho 78 câu tự soạn:** quy luật dãy số, tìm hình thiếu/ký hiệu lặp, đếm hình (vuông/tam giác/chữ nhật), điền số & phép tính ẩn, so sánh, bài lời văn, suy luận logic, thử – sai. Mỗi câu có **đáp án đúng + lời giải phương pháp**.
- **Kết quả:** hiện điểm sao, đáp án, lời giải; lưu vào lịch sử và tự hiện ở trang chủ (mục *🧠 Bài toán Olympic hôm nay*, biểu đồ 14 ngày, bảng lịch sử) kèm **🔥 chuỗi ngày liên tiếp** và **🏆 bảng điểm cao nhất theo mức + 7 ngày gần nhất**.
- **Đồng bộ online:** dùng chung mã lưu trữ với các môn khác (dữ liệu nằm ở khoá `win-olympic:*`).

## 🗓️ Quản lý bài tập theo kỳ học

Các trang làm bài (Toán, Tiếng Anh, Đọc hiểu) sắp xếp đề theo **4 kỳ**: **Học kỳ I · Giữa kỳ I · Học kỳ II · Giữa kỳ II**.

- **Lọc theo kỳ:** dãy nút `🗓️ Kỳ học` ở đầu trang chọn đề cho biết số đề của từng kỳ; bấm một kỳ thì chỉ hiện đề của kỳ đó (kỳ chưa có đề báo *chưa có bài tập*).
- **Gán đề vào kỳ:** bấm **⚙️ Quản lý kỳ** → chọn kỳ cho từng đề ở menu xổ xuống, lưu tự động ngay (localStorage `win-ky-hoc`, khác máy/ trình duyệt thì tự lưu riêng).
- **Nhãn kỳ:** mỗi thẻ đề gắn nhãn kỳ hiện tại (`🗓️ Học kỳ I` … `🗓️ Giữa kỳ II`).
- **Dashboard:** mục *🗓️ Bài tập theo kỳ học* ở [index.html](./index.html) đếm số đề từng kỳ theo từng môn kèm link mở trang tương ứng; link mang tham số `?ky=hk1|gk1|hk2|gk2` nên mở thẳng đúng kỳ đã lọc.
- Mặc định mọi đề thuộc **Học kỳ I**; bộ đề in ra giấy (`bo-de-*`, `anh-de-*`) và bài Olympic theo ngày không gán kỳ.

## ☁ Lưu trữ online (miễn phí, không cần tài khoản)

Toàn bộ **lịch sử làm bài + điểm tốt nhất của 4 mục (Toán, Tiếng Anh, Đọc hiểu, Olympic)** có thể được lưu chung trên mạng, để máy tính ở nhà và máy ở trường đều đọc/ghi **cùng một chỗ**.

- **Dịch vụ dùng:** [textdb.online](https://textdb.online) – lưu JSON miễn phí, không cần đăng ký, cho phép trình duyệt đọc/ghi trực tiếp (CORS `*`), mỗi bản ghi tối đa **200.000 ký tự**.
- **Cách bật:** mở [index.html](./index.html) → mục *☁ Lưu trữ online* → bấm **🔗 Tạo mã lưu trữ mới**. Lấy mã (ví dụ `win-xxxxxxx`) nhập vào mục tương tự ở máy khác (hoặc ở trang [doc-hieu.html](./doc-hieu.html)) là hai máy thấy chung dữ liệu.
- **Tự động:** mỗi lần bé bấm **Nộp bài** ở Toán / Tiếng Anh / Đọc hiểu hoặc làm xong **5 câu Olympic** trong ngày, trang tự đẩy lên; mỗi lần mở trang sẽ tự kéo về.
- **Ghép dữ liệu an toàn:** đồng bộ **GỘP** (bỏ lần trùng, giữ điểm cao nhất từng đề) chứ không ghi đè – 2 máy làm cùng lúc không mất bài của nhau. Riêng thao tác **Xoá lịch sử / Nhập dữ liệu từ file** sẽ ghi đè lên bản online để xóa thật sự lan sang máy khác.
- **Dữ liệu vẫn lưu trên máy trước:** mất mạng thì web vẫn chạy bình thường, đồng bộ sẽ báo lỗi và thử lại sau.
- **Bảo mật:** mã lưu trữ giống như một “liên kết bí mật” – ai có mã đó thì đọc/ghi được, nên đừng chia sẻ ngoài người thân. Trang không yêu cầu tài khoản nên không có cách lấy lại mã nếu mất.

### Các dịch vụ lưu JSON online miễn phí khác (đã khảo sát)

| Dịch vụ | Cần tài khoản? | Đọc/ghi từ web | Trạng thái (12/2026) |
|---|---|---|---|
| **textdb.online** (đang dùng) | Không | GET + POST, CORS `*` | ✅ Hoạt động, 200.000 ký tự/bản ghi |
| **kvdb.io** | Không (tạo “bucket” bằng 1 lệnh) | GET/PUT/PATCH/POST/DELETE, CORS `*` | ✅ Hoạt động, 1.000 yêu cầu/ngày, key không hết hạn |
| **jsonblob.com** | Không | REST đầy đủ, CORS `*` | ⚠️ Bị Cloudflare chặn cả khi gọi từ trình duyệt (403) |
| **jsonstorage.net** | API key (miễn phí) | REST | ⚠️ Miễn phí 25 mục, 256 req/ngày, 32 KB, dữ liệu giữ 90 ngày |
| **npoint.io** | Không | **Chỉ đọc** (`api.npoint.io/<id>`) | ⚠️ Ghi phải làm trên trang web của họ |
| **jsonkeeper.com** | Không | **Chỉ đọc** | ⚠️ Ghi phải làm trên trang web |
| **jsonbox.io** / **keyvalue.xyz** | – | – | ❌ Đã ngừng hoạt động |
| **jsonbin.io** | Có | REST + CORS | ✅ Nhưng bắt buộc có API key |
| **GitHub Gist / GitLab Snippet** | Có | REST + raw URL | ✅ Phổ biến, có lịch sử phiên bản |
| **Firebase / Supabase / Cloudflare KV** | Có | REST đầy đủ | ✅ Mạnh mẽ, free tier hào phóng nhưng phải đăng ký |
| **Google Sheets (publish CSV)** | Có | Đọc miễn phí, ghi cần API key | ⚠️ Không phù hợp ghi trực tiếp từ `file://` |
| **Paste có mã sửa (rentry, dpaste) / 0x0.st, tmpfiles** | Không | Ghi 1 lần hoặc cần mã sửa | ⚠️ Không ghi đè được thoải mái, khó dùng cho đồng bộ 2 chiều |
| **Webhook Discord / Telegram / Email** | Có (tạo webhook/bot) | Ghi được, đọc khó | ⚠️ Chỉ phù hợp ghi nhật ký 1 chiều |
| **Đồng bộ bằng file .json (Zalo/USB)** | Không | Tự làm trong web | ✅ Đã có sẵn ở dashboard & trang Đọc hiểu, dùng khi không có mạng |
| **Firebase Anonymous / IPFS pinning / WebRTC P2P** | Thường có | – | ⚠️ Phức tạp, cần tài khoản hoặc 2 máy cùng mở |

## Cấu trúc thư mục

| File | Nội dung |
|---|---|
| `index.html` | Trang chủ + dashboard: tổng hợp tiến độ 4 mục, biểu đồ 14 ngày, xuất/nhập dữ liệu |
| `dashboard.html` | Chỉ còn chuyển hướng sang trang chủ (`index.html`) |
| `lam-bai.html` | Toán – làm bài online (12 đề, 3 bộ: đa dạng, bám cương, chính thức tham khảo) |
| `doc-hieu.html` | Tiếng Việt – Đọc hiểu (làm bài online) |
| `anh-lam-bai.html` | Tiếng Anh – làm bài online (4 đề) |
| `olympic.html` | 🧠 Bài toán Olympic mỗi ngày (5 câu, 3 mức, có lời giải) |
| `bo-de-*.html/pdf` | Bộ đề Toán in ra giấy (có đáp án ở trang cuối HTML; PDF không đáp án) |
| `anh-de-*.html/pdf` | Bộ đề Tiếng Anh in ra giấy |
| `.github/workflows/deploy-pages.yml` | Tự deploy lên GitHub Pages khi push |
