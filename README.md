# Web ôn tập học kỳ I – Lớp 1 (Khải Anh)

Bộ đề ôn tập trực tuyến: **Toán (8 đề,2 bộ) + Tiếng Anh (4 đề) + Đọc hiểu**, làm bài trực tiếp trên máy, tự chấm điểm, hiện đáp án đúng kèm lời giải thích để bé sửa bài.

## Truy cập

- **Máy tính:** mở [index.html](./index.html) trực tiếp, hoặc chạy `python3 -m http.server` rồi vào `http://localhost:8000`.
- **Sau khi bật GitHub Pages:** trang chính sẽ ở `https://npdat.github.io/Win/` — gửi link này cho bé mở trên điện thoại là dùng được ngay.

## Bật GitHub Pages (chỉ cần1 lần)

GitHub yêu cầu **chủ repo** bật Pages (token của GitHub Actions không có quyền này):

1. Vào **Settings → Pages**
2. Ở mục **Source**, chọn **GitHub Actions** (hoặc *Deploy from a branch: main*)
3. Bấm **Save**

Sau đó vào tab **Actions → "Deploy to GitHub Pages" → Run workflow** (hoặc bấm *Re-run*), đợi1–2 phút là web online.

## Cấu trúc thư mục

| File | Nội dung |
|---|---|
| `index.html` | Trang chủ tổng hợp3 môn |
| `dashboard.html` | Dashboard học tập – tổng hợp tiến độ 3 môn, biểu đồ 14 ngày, xuất/nhập dữ liệu |
| `lam-bai.html` | Toán – làm bài online (8 đề) |
| `doc-hieu.html` | Tiếng Việt – Đọc hiểu (làm bài online) |
| `anh-lam-bai.html` | Tiếng Anh – làm bài online (4 đề) |
| `bo-de-*.html/pdf` | Bộ đề Toán in ra giấy (có đáp án ở trang cuối HTML; PDF không đáp án) |
| `anh-de-*.html/pdf` | Bộ đề Tiếng Anh in ra giấy |
| `.github/workflows/deploy-pages.yml` | Tự deploy lên GitHub Pages khi push |
