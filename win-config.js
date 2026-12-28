/* ===== Cấu hình Firebase Firestore =====
   Lấy 2 giá trị này từ Firebase Console:
   1. Vào https://console.firebase.google.com → project của web ôn tập lớp 1
   2. Cài đặt dự án (⚙ Project settings) → Your apps → Web app (</>) →
      copy phần firebaseConfig → lấy "projectId" và "apiKey".
   3. Dán vào 2 ô dưới đây rồi lưu file là trang tự đồng bộ.
   (Đây là 2 giá trị không phải bí mật – bảo mật nằm ở mã lưu trữ + firestore.rules.)
   Nếu chưa điền, trang vẫn chạy bình thường với dữ liệu local và báo
   "Chưa điền Firebase config" ở mục ☁ Lưu trữ online. */
window.WIN_FIREBASE = window.WIN_FIREBASE || {
  projectId: "winproject-f19ae",
  apiKey: "1:214768311264:web:bf76451f1eb1b0692c2985"
};
