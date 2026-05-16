# ⚡ Quick Start - Hướng dẫn nhanh

## 🎯 3 bước để chạy Learning Platform

### Step 1️⃣: Chuẩn bị
```bash
# Vào thư mục project
cd learning-platform

# Cài đặt dependencies (chỉ cần làm 1 lần)
npm install
```

### Step 2️⃣: Lấy API Key của Claude
1. Truy cập: https://console.anthropic.com/
2. Tạo hoặc copy API key của bạn
3. Mở file `.env` trong thư mục project
4. Thay dòng:
   ```
   ANTHROPIC_API_KEY=your-api-key-here
   ```
   Thành (ví dụ):
   ```
   ANTHROPIC_API_KEY=sk-ant-abc123def456...
   ```

### Step 3️⃣: Chạy Server
```bash
npm start
```

✅ **Server đã chạy!** Bạn sẽ thấy:
```
╔════════════════════════════════════════════╗
║   Learning Platform Server Started 🚀     ║
╚════════════════════════════════════════════╝

📚 Student Interface: http://localhost:3000
👨‍💼 Admin Interface: http://localhost:3000/admin
```

---

## 🎓 Đăng nhập lần đầu

### Học sinh
- **Địa chỉ**: http://localhost:3000
- **Tài khoản**: Bạn cần tạo tài khoản từ Admin Panel trước
- **Hoặc dùng tài khoản mẫu** (nếu có):
  - Username: `student1`
  - Password: `123456`

### Admin
- **Địa chỉ**: http://localhost:3000/admin
- **Mật khẩu**: `admin123` (có thể thay đổi trong `.env`)

---

## 📝 Công việc đầu tiên

### 1. Tạo tài khoản học sinh (Admin làm)
- Vào Admin Panel → "👥 Quản lý người dùng"
- Nhập username, password, họ tên
- Nhấn "Tạo tài khoản"
- ✅ Tài khoản sẽ được lưu vào Excel tự động

### 2. Tạo bài tập (Admin làm)
- Vào Admin Panel → "📚 Quản lý bài tập"
- Nhập tên bài, chọn môn học, lớp
- Thêm câu hỏi (mỗi câu có 4 đáp án A, B, C, D)
- Chọn đáp án đúng
- Nhấn "Tạo bài tập"

### 3. Học sinh làm bài
- Đăng nhập với tài khoản
- Chọn lớp học và bài tập
- Trả lời hết câu hỏi
- Nhấn "Nộp bài"
- ✅ AI sẽ tự động chấm và hiển thị kết quả

### 4. Admin chấm điểm (nếu AI sai)
- Vào Admin Panel → "✅ Chấm điểm"
- Chọn bài tập
- Xem kết quả chấm của AI
- Nếu sai, nhấn "✏️ Chỉnh sửa"
- Lần chấm tiếp theo sẽ dùng đáp án đã sửa

---

## 🎨 Tính năng nổi bật

✨ **Giao diện đẹp** - Màu sắc, smooth animations
✨ **Avatar tự động** - Dựa vào tên người dùng (VD: "Nguyễn Văn A" → "NA")
✨ **AI chấm tự động** - Sử dụng Claude API
✨ **Admin ẩn khỏi HS** - Học sinh không thể truy cập admin
✨ **Xuất Excel** - Danh sách học sinh tự động lưu Excel
✨ **Phản hồi từ HS** - Học sinh có thể báo cáo lỗi hoặc gửi ý kiến

---

## 📁 Cấu trúc thư mục

```
learning-platform/
├── server.js              # Server chính (Node.js + Express)
├── package.json           # Dependencies
├── .env                   # Cấu hình (API key, password, v.v.)
├── README.md              # Tài liệu đầy đủ
├── public/
│   ├── student.html       # Giao diện học sinh
│   └── admin.html         # Giao diện admin
└── data/                  # Dữ liệu (tự tạo khi chạy)
    ├── users.json
    ├── exercises.json
    ├── answers.json
    ├── feedback.json
    └── users_list.xlsx
```

---

## 🔧 Tùy chỉnh

### Thay mật khẩu Admin
Mở `.env` và thay:
```
ADMIN_PASSWORD=admin123
```

### Thay port (nếu 3000 bị chiếm)
Mở `.env` và thay:
```
PORT=3000
```

---

## ❓ Gặp lỗi?

### "Cannot POST /api/student/login"
→ Đảm bảo server đang chạy (`npm start`)

### "Invalid API key"
→ Kiểm tra API key trong `.env` có đúng không

### "Port 3000 already in use"
→ Port bị chiếm, thay port trong `.env`

### "Cannot find module"
→ Chạy `npm install` lại

---

## 🚀 Tiếp theo?

1. **Đọc README.md** để hiểu đầy đủ hơn
2. **Tạo tài khoản thử** và làm bài tập
3. **Chỉnh sửa đáp án** nếu AI sai
4. **Gửi phản hồi** để test tính năng này

---

**Chúc bạn thành công! 🎉**

Nếu có câu hỏi, check file `README.md` để tìm hiểu chi tiết.
