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

- **Bài cố định theo ngày, không lặp lại:** 5 câu được chốt một lần cho (ngày, mức) nên làm lại trong ngày vẫn đúng bài này. Thứ tự ưu tiên: **câu bé đã trả lời sai (quay lại tới khi làm đúng)** → câu chưa từng làm → câu đã làm đúng (chỉ quay lại khi hết câu mới). Làm đúng hết 78 câu của một mức thì tự bắt đầu vòng mới.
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

## 📋 Xem lại bài làm từ lịch sử

Mục *🕒 Lịch sử làm bài gần đây* ở [index.html](./index.html) không chỉ hiện điểm – mỗi dòng còn có nút **📋 Xem lại** để mở bài làm của con ra xem:

- **Từng câu một:** câu hỏi, **con trả lời gì**, **đáp án đúng** (với câu sai) và **💡 lời giải** – đúng/sai hiện rõ ✅/❌.
- **Bấm đầu dòng “Chỉ hiện những câu con làm sai”** để lọc thẳng vào những phần cần ôn.
- **Xem được ở cả 4 môn:** Toán, Tiếng Anh, Đọc hiểu và Olympic – mỗi trang làm bài tự lưu chi tiết này vào `win-hoc-tap:lich-su` ngay lúc bấm **Nộp bài**.
- **Lần làm bài cũ** (trước khi có tính năng này) chỉ có điểm, dòng đó ghi *chưa lưu chi tiết*.
- **Không phình dữ liệu:** chi tiết bài làm chỉ giữ cho các lần **gần đây** (tính theo tổng ký tự) – điểm và số lần làm bài vẫn giữ đủ; khi đồng bộ, bản mới nhất có chi tiết sẽ được giữ khi hai máy khác nhau.

## 🧪 Bộ test chuẩn (bắt buộc pass trước khi coi thay đổi là xong)

Mọi thay đổi ở các trang làm bài / dashboard phải chạy qua bộ test e2e đã lưu trong repo:

- **Chạy:** `npm install` (lần đầu) rồi `npm test` – hoặc mở giao diện xem từng bước bằng `npm run test:ui`.
- **Vị trí:** các spec trong [tests/](./tests), cấu hình ở `playwright.config.js`; chạy trên Chromium, mở thẳng `file://` nên không cần server.
- **Phạm vi hiện có:**
  - [tests/ky-hoc-toan.spec.js](./tests/ky-hoc-toan.spec.js) – Toán: tự chọn kỳ theo thời gian (HK1/GK1/HK2/GK2), không ghi đè lựa chọn bấm tay, `?ky=` chỉ áp một lần, gán kỳ → số đếm/nhãn/lưu trữ đổi ngay, kỳ rỗng.
  - [tests/ky-hoc-tieng-anh.spec.js](./tests/ky-hoc-tieng-anh.spec.js) – Tiếng Anh: chọn kỳ, `?ky=`, gán kỳ + localStorage, kỳ rỗng.
  - [tests/ky-hoc-doc-hieu-va-nop-bai.spec.js](./tests/ky-hoc-doc-hieu-va-nop-bai.spec.js) – Đọc hiểu: lọc/gán kỳ và mở lại bằng `?ky=`; Toán: nộp bài lưu điểm tốt nhất + lịch sử.
  - [tests/dashboard-ky-hoc.spec.js](./tests/dashboard-ky-hoc.spec.js) – Dashboard: 4 thẻ kỳ đếm đúng số đề 3 môn, link mang `?ky=`, làm nổi bật kỳ đang học theo thời gian, đếm lại khi gán kỳ.
  - [tests/dong-bo-va-cap-nhat.spec.js](./tests/dong-bo-va-cap-nhat.spec.js) – Đồng bộ & cập nhật (giả lập Firestore, không đụng server thật): server có bản mới hơn → trang tự tải lại **đúng một lần** (không lặp); không đọc được `version.txt` → giữ nguyên; quay lại tab → tự **đọc** dữ liệu mới từ máy khác mà **không ghi thừa**; ghi mới bị Firestore từ chối (máy khác vừa ghi) → trang **GỘP lại rồi ghi tiếp**, không mất bài của máy nào.
  - [tests/xem-lai-bai.spec.js](./tests/xem-lai-bai.spec.js) – Xem lại bài làm: 4 trang Toán/Tiếng Anh/Đọc hiểu/Olympic lưu chi tiết từng câu khi nộp bài, trang chủ nút **📋 Xem lại** mở bài kèm chấm + lọc câu sai + đóng bằng nút/nền/Esc, và giới hạn giữ chi tiết của các lần gần đây.
- **Quy tắc:** thêm tính năng/bug fix thì thêm test tương ứng vào `tests/`; **không commit khi `npm test` còn fail**.
- **CI:** workflow [.github/workflows/deploy-pages.yml](./.github/workflows/deploy-pages.yml) chạy bộ test trên mọi push/PR và **chỉ deploy lên Pages khi toàn bộ test pass** (test fail → không có bản live mới, báo cáo test được lưu thành artifact).
- **Mốc thời gian:** test dùng `page.clock.setFixedTime` với các mốc cố định trong [tests/helpers.js](./tests/helpers.js) nên không phụ thuộc ngày chạy thật.

## ☁ Lưu trữ online (Firebase Firestore – miễn phí)

Toàn bộ **lịch sử làm bài + điểm tốt nhất của 4 mục (Toán, Tiếng Anh, Đọc hiểu, Olympic)** có thể được lưu chung trên mạng, để máy tính ở nhà và máy ở trường đều đọc/ghi **cùng một chỗ**.

- **Dịch vụ dùng:** [Firebase Firestore](https://firebase.google.com/docs/firestore) của Google – gói **Spark miễn phí** (50.000 đọc + 20.000 ghi mỗi ngày, dư cho cả nhà). Trang gọi Firestore bằng **REST API** (không nạp SDK) qua 2 file dùng chung: [win-config.js](./win-config.js) (cấu hình dự án) và [win-cloud.js](./win-cloud.js) (module `WinCloud`); luật bảo mật nằm ở [firestore.rules](./firestore.rules).
- **Cách bật (chủ web, chỉ cần1 lần):**
  1. Vào [console.firebase.google.com](https://console.firebase.google.com) → **Add project** (tên tùy ý; tắt Analytics nếu không cần – **không cần thẻ tín dụng**).
  2. Trong project: **Build → Firestore Database → Create database** → chế độ **Production** → vùng **asia-southeast1 (Singapore)** → **Enable**.
  3. **Project settings → Your apps → </> (Web)** → đặt tên app → copy object `firebaseConfig`, lấy 2 giá trị `projectId` và `apiKey`.
  4. Dán 2 giá trị vào [win-config.js](./win-config.js) (thay `YOUR_PROJECT_ID` / `YOUR_API_KEY`) rồi lưu.
  5. Trong Firestore → tab **Rules** → dán toàn bộ nội dung [firestore.rules](./firestore.rules) → **Publish**.
  6. Mở [index.html](./index.html) → mục *☁ Lưu trữ online* phải hiện **✔ Đã đồng bộ** là xong.
  - *Lưu ý:* đừng đặt giới hạn "HTTP referrer" cho API key (trang mở bằng `file://` không có referrer); nếu có thì phải thêm cả domain GitHub Pages.
- **Cách dùng:** mở [index.html](./index.html) là xong – mọi máy tự dùng **MÃ DUY NHẤT** `win-khaianh-hoc-tap-2026` (đặt trong [win-cloud.js](./win-cloud.js)) nên tự thấy chung dữ liệu, không cần bấm hay nhập mã. Máy nào từng có mã riêng (bản cũ từng tự sinh mã) sẽ tự chuyển sang mã chung ở lần mở trang sau, dữ liệu local được GỘP lên document chung. Không điền config thì trang vẫn chạy bình thường với dữ liệu local và báo *"Chưa điền Firebase config"*.
- **Tự động:** mỗi lần bé bấm **Nộp bài** ở Toán / Tiếng Anh / Đọc hiểu hoặc làm xong **5 câu Olympic** trong ngày, trang tự đẩy lên; mỗi lần mở trang sẽ tự kéo về.
- **Trang đang mở cũng tự cập nhật:** Safari “đóng băng” tab ở nền nên hẹn giờ đồng bộ hay bị bỏ lỡ – nay **quay lại tab là trang tự đọc bản mới** từ máy khác (và tự thử đẩy lại nếu lần trước lỗi), trang chủ đang mở còn tự đọc định kỳ mỗi 90 giây.
- **Tự tải bản mới khi web được cập nhật:** mỗi trang mang mã build (`data-build`, do CI ghi lúc deploy) và tự đối chiếu `version.txt` mỗi khi mở – Safari còn giữ trang cũ trong cache nên sẽ **tự tải lại đúng một lần** khi server có bản mới hơn (có sessionStorage chống lặp vô hạn). Trang đang làm dở thì chỉ hiện nút 🆕 *Có bản mới – bấm để tải lại* để bé tự bấm, **không tự reload** làm mất bài đang làm. Lưu ý: bản deploy trước khi có cơ chế này thì chưa tự cập nhật – sau lần cập nhật đầu tiên hãy hard-refresh (`Cmd + Option + R`) một lần cho Safari lấy bản mới.
- **Không ghi đè mất dữ liệu:** mỗi lần ghi kèm **điều kiện `updateTime`** – nếu máy khác vừa ghi trong lúc mình đọc, Firestore từ chối và trang tự **đọc lại → GỘP → ghi tiếp** (thử tối đa 3 lần). Firestore xác nhận ghi ngay trong phản hồi nên không cần đọc-kiểm-tra lại như trước.
- **Ghép dữ liệu an toàn:** đồng bộ **GỘP** (bỏ lần trùng, giữ điểm cao nhất từng đề) chứ không ghi đè – 2 máy làm cùng lúc không mất bài của nhau. Riêng thao tác **Xoá lịch sử / Nhập dữ liệu từ file** sẽ ghi đè lên bản online để xóa thật sự lan sang máy khác.
- **Dữ liệu vẫn lưu trên máy trước:** mất mạng thì web vẫn chạy bình thường, đồng bộ sẽ báo lỗi và thử lại sau.
- **Bảo mật:** mã lưu trữ chính là **tên document** trên Firestore – ai có mã đó (và biết `projectId`) thì đọc/ghi được, nên đừng chia sẻ ngoài người thân. Trang không yêu cầu tài khoản nên không có cách lấy lại mã nếu mất.
- **Dữ liệu cũ:** dữ liệu đã đồng bộ trước đây trên textdb.online vẫn còn ở đó; mỗi máy mở trang sẽ tự đẩy dữ liệu local của mình lên Firestore ở lần đồng bộ đầu tiên (không cần làm gì thủ công).

### Các dịch vụ lưu JSON online miễn phí khác (đã khảo sát)

| Dịch vụ | Cần tài khoản? | Đọc/ghi từ web | Trạng thái (12/2026) |
|---|---|---|---|
| **textdb.online** (dịch vụ cũ, đã thay bằng Firebase Firestore) | Không | GET + POST, CORS `*` | ✅ Vẫn hoạt động, 200.000 ký tự/bản ghi |
| **kvdb.io** | Không (tạo “bucket” bằng 1 lệnh) | GET/PUT/PATCH/POST/DELETE, CORS `*` | ✅ Hoạt động, 1.000 yêu cầu/ngày, key không hết hạn |
| **jsonblob.com** | Không | REST đầy đủ, CORS `*` | ⚠️ Bị Cloudflare chặn cả khi gọi từ trình duyệt (403) |
| **jsonstorage.net** | API key (miễn phí) | REST | ⚠️ Miễn phí 25 mục, 256 req/ngày, 32 KB, dữ liệu giữ 90 ngày |
| **npoint.io** | Không | **Chỉ đọc** (`api.npoint.io/<id>`) | ⚠️ Ghi phải làm trên trang web của họ |
| **jsonkeeper.com** | Không | **Chỉ đọc** | ⚠️ Ghi phải làm trên trang web |
| **jsonbox.io** / **keyvalue.xyz** | – | – | ❌ Đã ngừng hoạt động |
| **jsonbin.io** | Có | REST + CORS | ✅ Nhưng bắt buộc có API key |
| **GitHub Gist / GitLab Snippet** | Có | REST + raw URL | ✅ Phổ biến, có lịch sử phiên bản |
| **Firebase Firestore / Supabase / Cloudflare KV** | Có | REST đầy đủ | ✅ Mạnh mẽ, free tier hào phóng – **Firebase Firestore đang dùng cho web này** |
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
| `anh-lam-bai.html` | Tiếng Anh – làm bài online (4 đề, bám Global Success 1 HK1: Unit 1–8, có phonics) |
| `olympic.html` | 🧠 Bài toán Olympic mỗi ngày (5 câu, 3 mức, có lời giải) |
| `win-cloud.js` | Module `WinCloud` dùng chung cho5 trang: đọc/ghi Firestore (REST) + GỘP dữ liệu |
| `win-config.js` | Cấu hình Firebase (`projectId`, `apiKey`) – chủ web điền1 lần |
| `firestore.rules` | Luật bảo mật Firestore: chỉ document `winHocTap/{mã lưu trữ}` được đọc/ghi |
| `bo-de-*.html/pdf` | Bộ đề Toán in ra giấy (có đáp án ở trang cuối HTML; PDF không đáp án) |
| `anh-de-*.html/pdf` | Bộ đề Tiếng Anh in ra giấy (4 đề theo Unit 1–8 của Global Success 1: ngữ âm, từ vựng, mẫu câu) |
| `.github/workflows/deploy-pages.yml` | Tự deploy lên GitHub Pages khi push |
