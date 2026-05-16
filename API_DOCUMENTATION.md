# 📡 API Documentation

## Tổng quan

Hệ thống Learning Platform sử dụng RESTful API. Tất cả request/response sử dụng JSON format.

---

## 🔐 Student Routes (Giao diện học sinh)

### 1. Student Login
```
POST /api/student/login
```

**Request:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "username": "string",
    "name": "string",
    "avatar": "string (VD: 'NA')",
    "createdAt": {
      "time": "10:30:45",
      "date": "16/05/2024",
      "timestamp": "2024-05-16T10:30:45.000Z"
    }
  }
}
```

---

### 2. Get Exercises
```
GET /api/student/exercises/:userId
```

**Response:**
```json
[
  {
    "id": "uuid",
    "title": "Bài A",
    "subject": "Tin học",
    "grade": "Lớp 1",
    "questions": [
      {
        "id": "uuid",
        "question": "Câu hỏi 1?",
        "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
        "correctAnswer": "A",
        "adminCorrectedAnswer": null
      }
    ],
    "createdAt": {...},
    "updatedAt": {...}
  }
]
```

---

### 3. Get Exercise Detail
```
GET /api/student/exercise/:exerciseId/:userId
```

**Response:**
```json
{
  // Same as exercise object above
}
```

---

### 4. Submit Exercise
```
POST /api/student/submit-exercise
```

**Request:**
```json
{
  "userId": "uuid",
  "exerciseId": "uuid",
  "answers": ["A", "B", "C", "D"],  // Array of student's answers
  "exerciseType": "multiple-choice"
}
```

**Response:**
```json
{
  "success": true,
  "grading": {
    "questions": [
      {
        "questionNumber": 1,
        "studentAnswer": "A",
        "correctAnswer": "B",
        "isCorrect": false,
        "explanation": "Giải thích..."
      }
    ],
    "score": 3,
    "totalQuestions": 4
  },
  "submissionId": "uuid"
}
```

---

### 5. Submit Feedback
```
POST /api/student/feedback
```

**Request:**
```json
{
  "userId": "uuid",
  "message": "string",
  "type": "bug|suggestion|question|other"
}
```

**Response:**
```json
{
  "success": true
}
```

---

## 👨‍💼 Admin Routes (Giao diện admin)

### 1. Admin Login
```
POST /api/admin/login
```

**Request:**
```json
{
  "password": "string"
}
```

**Response:**
```json
{
  "success": true,
  "token": "string"
}
```

---

### 2. Get All Users
```
GET /api/admin/users
```

**Response:**
```json
[
  {
    "id": "uuid",
    "username": "student1",
    "password": "***",  // Hidden for security
    "name": "Nguyễn Văn A",
    "avatar": "NA",
    "createdAt": {
      "time": "10:30:45",
      "date": "16/05/2024",
      "timestamp": "2024-05-16T10:30:45.000Z"
    }
  }
]
```

---

### 3. Create User
```
POST /api/admin/users
```

**Request:**
```json
{
  "username": "string",
  "password": "string",
  "name": "string"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    // User object (same as above)
  }
}
```

**Side effects:**
- Tự động tạo `data/users_list.xlsx`
- Thêm user vào `data/users.json`

---

### 4. Get All Exercises
```
GET /api/admin/exercises
```

**Response:**
```json
[
  {
    // Same as exercise object in student routes
  }
]
```

---

### 5. Create Exercise
```
POST /api/admin/exercises
```

**Request:**
```json
{
  "title": "string",
  "subject": "string",
  "grade": "string",
  "questions": [
    {
      "question": "string",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": "A"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "exercise": {
    // Complete exercise object
  }
}
```

---

### 6. Get Grading Results
```
GET /api/admin/grading/:exerciseId
```

**Response:**
```json
{
  "submissionId1": {
    "userId": "uuid",
    "userAnswers": ["A", "B", "C", "D"],
    "aiGrading": {
      // Same as grading object from submit-exercise
    },
    "submittedAt": {...},
    "reviewed": false
  },
  "submissionId2": {...}
}
```

---

### 7. Correct Answer (Admin Override)
```
PUT /api/admin/correct-answer
```

**Request:**
```json
{
  "exerciseId": "uuid",
  "questionId": "uuid",
  "correctAnswer": "A"  // New correct answer
}
```

**Response:**
```json
{
  "success": true
}
```

**Side effects:**
- `adminCorrectedAnswer` field được cập nhật
- Lần chấm tiếp theo sẽ dùng đáp án này thay vì đáp án gốc

---

### 8. Get All Feedback
```
GET /api/admin/feedback
```

**Response:**
```json
[
  {
    "id": "uuid",
    "userId": "uuid",
    "message": "string",
    "type": "bug|suggestion|question|other",
    "submittedAt": {
      "time": "10:30:45",
      "date": "16/05/2024",
      "timestamp": "..."
    },
    "status": "pending|resolved"
  }
]
```

---

### 9. Update Feedback Status
```
PUT /api/admin/feedback/:feedbackId
```

**Request:**
```json
{
  "status": "pending|resolved"
}
```

**Response:**
```json
{
  "success": true
}
```

---

## 🤖 AI Grading (Internal)

### Hàm gradeWithClaude

```javascript
async gradeWithClaude(exerciseId, userAnswers, exerciseType)
```

**Quy trình:**
1. Lấy exercise từ database
2. Lấy câu hỏi và đáp án (hoặc adminCorrectedAnswer nếu có)
3. Gửi prompt tới Claude API
4. Parse JSON response từ Claude
5. Trả về kết quả chấm

**Claude Prompt:**
```
You are an educational AI grader. Grade the following multiple choice exam strictly.

Question 1: ...
Options: A) ... B) ... C) ... D) ...
Student's answer: A
Correct answer (for reference): B

[... more questions ...]

For each question:
1. Determine if the student's answer is correct
2. Provide the correct answer clearly (A, B, C, or D)
3. Give a brief explanation

Format your response as JSON:
{
  "questions": [
    {
      "questionNumber": 1,
      "studentAnswer": "A",
      "correctAnswer": "B",
      "isCorrect": false,
      "explanation": "..."
    }
  ],
  "score": 0,
  "totalQuestions": 4
}
```

---

## 📊 Data Files

### users.json
```json
[
  {
    "id": "uuid",
    "username": "string",
    "password": "string",  // In plain text (not production-safe)
    "name": "string",
    "avatar": "string",
    "createdAt": {...}
  }
]
```

### exercises.json
```json
[
  {
    "id": "uuid",
    "title": "string",
    "subject": "string",
    "grade": "string",
    "questions": [
      {
        "id": "uuid",
        "question": "string",
        "options": ["A", "B", "C", "D"],
        "correctAnswer": "A",
        "adminCorrectedAnswer": null  // Set by admin if AI is wrong
      }
    ],
    "createdAt": {...},
    "updatedAt": {...}
  }
]
```

### answers.json
```json
{
  "exerciseId1": {
    "submissionId1": {
      "userId": "uuid",
      "userAnswers": ["A", "B", "C", "D"],
      "aiGrading": {...},
      "submittedAt": {...},
      "reviewed": false
    }
  }
}
```

### feedback.json
```json
[
  {
    "id": "uuid",
    "userId": "uuid",
    "message": "string",
    "type": "bug|suggestion|question|other",
    "submittedAt": {...},
    "status": "pending|resolved"
  }
]
```

---

## ⚠️ Error Handling

Tất cả endpoints trả về status code:
- **200**: Success
- **400**: Bad request
- **401**: Unauthorized (invalid credentials)
- **404**: Not found
- **500**: Server error

**Error Response:**
```json
{
  "success": false,
  "message": "Error description",
  "error": "Technical error details"
}
```

---

## 🔑 Important Notes

1. **API Key**: Được lưu trong `.env`, không được gửi lên client
2. **Password hashing**: Hiện tại không hash (consider bcrypt for production)
3. **Authentication**: Dùng simple token (xem server.js dòng ~181)
4. **CORS**: Cho phép tất cả origins (change in production)
5. **Rate limiting**: Không có (consider thêm)

---

## 📝 Example Flow

### 1. Học sinh đăng nhập
```
POST /api/student/login
→ {username: "student1", password: "123456"}
← {success: true, user: {...}}
```

### 2. Lấy danh sách bài tập
```
GET /api/student/exercises/userId
← [exercise1, exercise2, ...]
```

### 3. Lấy chi tiết bài tập
```
GET /api/student/exercise/exerciseId/userId
← {id, title, questions: [...]}
```

### 4. Nộp bài
```
POST /api/student/submit-exercise
→ {userId, exerciseId, answers: ["A", "B", ...]}
← {success: true, grading: {score: 3, totalQuestions: 4, ...}}
```

### 5. Admin xem kết quả
```
GET /api/admin/grading/exerciseId
← {submissionId1: {...}, submissionId2: {...}}
```

### 6. Admin sửa đáp án sai
```
PUT /api/admin/correct-answer
→ {exerciseId, questionId, correctAnswer: "A"}
← {success: true}
```

### 7. Học sinh làm lại bài
```
POST /api/student/submit-exercise
→ {...}
← {grading: {questions: [{questionNumber: 1, studentAnswer: "A", correctAnswer: "A", isCorrect: true}]}}
```

---

**Mọi chi tiết khác, xem file `server.js`**
