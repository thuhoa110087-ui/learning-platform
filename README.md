# 🎓 Nhỏ - Nền tảng học tập toàn diện

Một hệ thống quản lý học tập hiện đại với tích hợp AI để chấm điểm bài tập trắc nghiệm.

## ✨ Tính năng chính

### 👨‍🎓 Giao diện học sinh
- ✅ Đăng nhập với tài khoản và mật khẩu
- ✅ Avatar tự động sinh dựa trên tên
- ✅ Chọn lớp học và môn học
- ✅ Danh sách bài tập với tiến độ
- ✅ Làm bài tập trắc nghiệm (4 đáp án A, B, C, D)
- ✅ Xem kết quả chấm điểm tức thì
- ✅ Gửi phản hồi tới admin

### 👨‍💼 Giao diện Admin (ẩn khỏi học sinh)
- ✅ Đăng nhập bằng mật khẩu riêng
- ✅ Quản lý tài khoản người dùng
- ✅ Tạo bài tập mới với câu hỏi trắc nghiệm
- ✅ Xem kết quả chấm điểm của AI
- ✅ Chỉnh sửa đáp án AI (nếu AI sai)
- ✅ Quản lý phản hồi từ học sinh
- ✅ Thống kê hệ thống
- ✅ Xuất danh sách học sinh ra Excel

### 🤖 Tích hợp Claude AI
- ✅ Tự động chấm bài trắc nghiệm
- ✅ Cung cấp đáp án chính xác
- ✅ Admin có thể chỉnh sửa đáp án sai
- ✅ Đáp án sau khi được sửa sẽ khóa cho lần chấm tiếp theo

## 🚀 Cách chạy

### 1. Chuẩn bị
Đảm bảo bạn đã cài Node.js (v14+)

### 2. Cài đặt dependencies
```bash
cd learning-platform
npm install
```

### 3. Cấu hình API Key
**Quan trọng!** Bạn cần lấy API key từ Anthropic:

1. Truy cập: https://console.anthropic.com/
2. Tạo API key
3. Mở file `.env` và thay `your-api-key-here` bằng API key của bạn:
```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxx
```

### 4. Chạy server
```bash
npm start
```

Server sẽ khởi động trên: **http://localhost:3000**

### 5. Truy cập

**🎓 Giao diện học sinh:**
```
http://localhost:3000
```
- Ví dụ login:
  - Username: `student1`
  - Password: `123456`

**👨‍💼 Giao diện Admin:**
```
http://localhost:3000/admin
```
- Mật khẩu: `admin123` (thay đổi trong file `.env` hoặc `server.js`)

## 📚 Hướng dẫn sử dụng

### Cho Admin

#### 1️⃣ Tạo tài khoản học sinh
- Vào tab "👥 Quản lý người dùng"
- Điền tên đăng nhập, mật khẩu, họ tên
- Nhấn "Tạo tài khoản"
- ✅ Tài khoản sẽ tự động lưu vào file Excel

#### 2️⃣ Tạo bài tập
- Vào tab "📚 Quản lý bài tập"
- Điền tên bài tập, chọn môn học và lớp
- Thêm câu hỏi (ít nhất 1 câu)
- Với mỗi câu: 
  - Nhập nội dung câu hỏi
  - Nhập 4 đáp án (A, B, C, D)
  - Chọn đáp án đúng
- Nhấn "Tạo bài tập"

#### 3️⃣ Chấm điểm và chỉnh sửa
- Vào tab "✅ Chấm điểm"
- Chọn bài tập từ dropdown
- Xem kết quả chấm của AI
- Nếu AI sai, nhấn "✏️ Chỉnh sửa" để sửa đáp án
- Đáp án đã sửa sẽ được dùng cho lần chấm tiếp theo

#### 4️⃣ Quản lý phản hồi
- Vào tab "💬 Phản hồi"
- Xem danh sách phản hồi từ học sinh
- Nhấn "✓ Xác nhận" để đánh dấu đã xử lý

### Cho học sinh

#### 1️⃣ Đăng nhập
- Nhập tên đăng nhập và mật khẩu (được admin tạo)
- Nhấn "Đăng nhập"

#### 2️⃣ Làm bài
- Chọn lớp học từ các tab
- Nhấn vào một bài tập
- Trả lời tất cả câu hỏi (chọn A, B, C, hoặc D)
- Nhấn "Nộp bài"

#### 3️⃣ Xem kết quả
- Xem điểm số của mình
- Xem đáp án đúng
- Làm lại bài bất cứ lúc nào

#### 4️⃣ Gửi phản hồi
- Nhấn menu (3 gạch ở góc phải)
- Chọn "📢 Phản hồi"
- Chọn loại phản hồi (Lỗi, Gợi ý, Câu hỏi, Khác)
- Nhập nội dung và gửi

## 📊 Cấu trúc dữ liệu

Tất cả dữ liệu được lưu trong thư mục `data/`:

```
data/
├── users.json           # Danh sách người dùng
├── exercises.json       # Danh sách bài tập
├── answers.json         # Kết quả chấm điểm
├── feedback.json        # Phản hồi từ học sinh
└── users_list.xlsx      # Excel export (tự động tạo)
```

## 🔐 Bảo mật

- **Giao diện admin** ẩn hoàn toàn khỏi học sinh (URL riêng `/admin`)
- **Học sinh không thể** xem hoạt động admin
- **Admin không thể** bị học sinh truy cập (cần mật khẩu)
- Tất cả thông tin nhạy cảm được lưu server-side

## ⚙️ Tùy chỉnh

### Thay đổi mật khẩu Admin
Mở file `.env` hoặc `server.js` (dòng `const ADMIN_PASSWORD`):
```javascript
const ADMIN_PASSWORD = 'muat_khau_moi_cua_ban';
```

### Thay đổi port
Mở file `.env`:
```
PORT=3001  // Thay 3000 thành port mong muốn
```

## 🐛 Gỡ lỗi

### "Cannot connect to API"
- Kiểm tra server có chạy không: `npm start`
- Kiểm tra API key trong `.env` có đúng không

### "AI không chấm chính xác"
- Đó là bình thường! Không có AI nào 100% chính xác
- Admin có thể chỉnh sửa đáp án sai

### Dữ liệu bị mất
- Tất cả dữ liệu lưu trong thư mục `data/`
- Không xóa thư mục này nếu không muốn mất dữ liệu

## 📝 Mở rộng tính năng

Dễ dàng thêm:
- ✨ Các loại câu hỏi mới (tự luận, đúng/sai, v.v.)
- ✨ Thêm môn học / lớp
- ✨ Lịch sử làm bài chi tiết
- ✨ So sánh với các học sinh khác
- ✨ Hệ thống điểm thưởng

## 📞 Liên hệ & Hỗ trợ

Nếu gặp vấn đề:
1. Kiểm tra Console (F12) có lỗi gì không
2. Kiểm tra Network tab để xem request/response
3. Đảm bảo server đang chạy và API key đúng

---

**Xây dựng với ❤️ bằng Node.js, Express, HTML, CSS, JavaScript**

Happy Learning! 🚀
