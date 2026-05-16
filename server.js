import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import Anthropic from "@anthropic-ai/sdk";
import ExcelJS from "exceljs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: "50mb" }));
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true }));
app.use(express.static("public"));

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || "your-api-key-here",
});

// Data directories
const DATA_DIR = join(__dirname, "data");
const USERS_FILE = join(DATA_DIR, "users.json");
const EXERCISES_FILE = join(DATA_DIR, "exercises.json");
const ANSWERS_FILE = join(DATA_DIR, "answers.json");
const FEEDBACK_FILE = join(DATA_DIR, "feedback.json");
const ADMIN_PASSWORD = "hoc_cung_thay_Dai"; // Change this to something secure

// Initialize data files
function initializeDataFiles() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2));
  }

  if (!fs.existsSync(EXERCISES_FILE)) {
    fs.writeFileSync(EXERCISES_FILE, JSON.stringify([], null, 2));
  }

  if (!fs.existsSync(ANSWERS_FILE)) {
    fs.writeFileSync(ANSWERS_FILE, JSON.stringify({}, null, 2));
  }

  if (!fs.existsSync(FEEDBACK_FILE)) {
    fs.writeFileSync(FEEDBACK_FILE, JSON.stringify([], null, 2));
  }
}

// Helper functions
function readJSON(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch {
    return filePath.includes("users") ? [] : {};
  }
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function generateAvatar(name) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  return initials;
}

function getCurrentTimestamp() {
  const now = new Date();
  return {
    time: now.toLocaleTimeString("vi-VN"),
    date: now.toLocaleDateString("vi-VN"),
    timestamp: now.toISOString(),
  };
}

// =====================
// STUDENT ROUTES
// =====================

// Student Login
app.post("/api/student/login", (req, res) => {
  const { username, password } = req.body;
  const users = readJSON(USERS_FILE);

  const user = users.find(
    (u) => u.username === username && u.password === password,
  );

  if (user) {
    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        avatar: user.avatar,
        createdAt: user.createdAt,
      },
    });
  } else {
    res.status(401).json({ success: false, message: "Invalid credentials" });
  }
});

// Get exercises for student
app.get("/api/student/exercises/:userId", (req, res) => {
  const exercises = readJSON(EXERCISES_FILE);
  res.json(exercises);
});

// Get exercise details
app.get("/api/student/exercise/:exerciseId/:userId", (req, res) => {
  const { exerciseId } = req.params;
  const exercises = readJSON(EXERCISES_FILE);
  const exercise = exercises.find((e) => e.id === exerciseId);
  res.json(exercise || {});
});

// Submit exercise answers
app.post("/api/student/submit-exercise", async (req, res) => {
  const { userId, exerciseId, answers, exerciseType } = req.body;

  try {
    // Call Claude API to grade
    const gradingResult = await gradeWithClaude(
      exerciseId,
      answers,
      exerciseType,
    );

    // Save student's submission
    const allAnswers = readJSON(ANSWERS_FILE);
    if (!allAnswers[exerciseId]) {
      allAnswers[exerciseId] = {};
    }

    const submissionId = uuidv4();
    allAnswers[exerciseId][submissionId] = {
      userId,
      userAnswers: answers,
      aiGrading: gradingResult,
      submittedAt: getCurrentTimestamp(),
      reviewed: false,
    };

    writeJSON(ANSWERS_FILE, allAnswers);

    res.json({
      success: true,
      grading: gradingResult,
      submissionId,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Submit feedback
app.post("/api/student/feedback", (req, res) => {
  const { userId, message, type } = req.body;

  const feedback = readJSON(FEEDBACK_FILE);
  feedback.push({
    id: uuidv4(),
    userId,
    message,
    type,
    submittedAt: getCurrentTimestamp(),
    status: "pending",
  });

  writeJSON(FEEDBACK_FILE, feedback);
  res.json({ success: true });
});

// =====================
// ADMIN ROUTES
// =====================

// Admin Login (with password)
app.post("/api/admin/login", (req, res) => {
  const { password } = req.body;

  if (password === ADMIN_PASSWORD) {
    res.json({
      success: true,
      token: "admin-token-" + Date.now(),
    });
  } else {
    res.status(401).json({ success: false, message: "Invalid password" });
  }
});

// Get all users
app.get("/api/admin/users", (req, res) => {
  const users = readJSON(USERS_FILE);
  res.json(
    users.map((u) => ({
      ...u,
      password: "***", // Don't send password
    })),
  );
});

// Create new user
app.post("/api/admin/users", (req, res) => {
  const { username, password, name } = req.body;
  const users = readJSON(USERS_FILE);

  if (users.find((u) => u.username === username)) {
    return res
      .status(400)
      .json({ success: false, message: "User already exists" });
  }

  const newUser = {
    id: uuidv4(),
    username,
    password,
    name,
    avatar: generateAvatar(name),
    createdAt: getCurrentTimestamp(),
  };

  users.push(newUser);
  writeJSON(USERS_FILE, users);

  // Export users to Excel
  exportUsersToExcel();

  res.json({ success: true, user: newUser });
});

// Get all exercises
app.get("/api/admin/exercises", (req, res) => {
  const exercises = readJSON(EXERCISES_FILE);
  res.json(exercises);
});

// Create exercise
app.post("/api/admin/exercises", (req, res) => {
  const { title, subject, grade, questions } = req.body;
  const exercises = readJSON(EXERCISES_FILE);

  const newExercise = {
    id: uuidv4(),
    title,
    subject,
    grade,
    questions: questions.map((q) => ({
      ...q,
      id: uuidv4(),
      correctAnswer: q.correctAnswer,
      adminCorrectedAnswer: null, // Track if admin corrected this
    })),
    createdAt: getCurrentTimestamp(),
    updatedAt: getCurrentTimestamp(),
  };

  exercises.push(newExercise);
  writeJSON(EXERCISES_FILE, exercises);

  res.json({ success: true, exercise: newExercise });
});

// Get all feedback
app.get("/api/admin/feedback", (req, res) => {
  const feedback = readJSON(FEEDBACK_FILE);
  res.json(feedback);
});

// Update feedback status
app.put("/api/admin/feedback/:feedbackId", (req, res) => {
  const { feedbackId } = req.params;
  const { status } = req.body;
  const feedback = readJSON(FEEDBACK_FILE);

  const item = feedback.find((f) => f.id === feedbackId);
  if (item) {
    item.status = status;
    writeJSON(FEEDBACK_FILE, feedback);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false });
  }
});

// Get grading results
app.get("/api/admin/grading/:exerciseId", (req, res) => {
  const { exerciseId } = req.params;
  const allAnswers = readJSON(ANSWERS_FILE);
  res.json(allAnswers[exerciseId] || {});
});

// Correct answer (admin override)
app.put("/api/admin/correct-answer", (req, res) => {
  const { exerciseId, questionId, correctAnswer } = req.body;
  const exercises = readJSON(EXERCISES_FILE);

  const exercise = exercises.find((e) => e.id === exerciseId);
  if (exercise) {
    const question = exercise.questions.find((q) => q.id === questionId);
    if (question) {
      question.adminCorrectedAnswer = correctAnswer;
      writeJSON(EXERCISES_FILE, exercises);
      res.json({ success: true });
    }
  }

  res.status(404).json({ success: false });
});

// =====================
// AI GRADING
// =====================

async function gradeWithClaude(exerciseId, userAnswers, exerciseType) {
  const exercises = readJSON(EXERCISES_FILE);
  const exercise = exercises.find((e) => e.id === exerciseId);

  if (!exercise) {
    throw new Error("Exercise not found");
  }

  // Prepare prompt for Claude
  const questionsText = exercise.questions
    .map((q, idx) => {
      const userAnswer = userAnswers[idx];
      return `
Question ${idx + 1}: ${q.question}
Options: A) ${q.options[0]} B) ${q.options[1]} C) ${q.options[2]} D) ${q.options[3]}
Student's answer: ${userAnswer}
Correct answer (for reference): ${q.adminCorrectedAnswer || q.correctAnswer}
`;
    })
    .join("\n");

  const prompt = `You are an educational AI grader. Grade the following multiple choice exam strictly.
${questionsText}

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
  "totalQuestions": ${exercise.questions.length}
}`;

  try {
    const message = await anthropic.messages.create({
      model: "claude-opus-4-20250805",
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    // Parse Claude's response
    const responseText = message.content[0].text;
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      const gradingResult = JSON.parse(jsonMatch[0]);
      return gradingResult;
    }

    throw new Error("Failed to parse Claude response");
  } catch (error) {
    console.error("Claude API error:", error);
    throw error;
  }
}

// =====================
// EXCEL EXPORT
// =====================

async function exportUsersToExcel() {
  const users = readJSON(USERS_FILE);
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Users");

  worksheet.columns = [
    { header: "No", key: "no", width: 5 },
    { header: "Username", key: "username", width: 15 },
    { header: "Name", key: "name", width: 20 },
    { header: "Avatar", key: "avatar", width: 10 },
    { header: "Created Time", key: "time", width: 15 },
    { header: "Created Date", key: "date", width: 15 },
  ];

  users.forEach((user, index) => {
    worksheet.addRow({
      no: index + 1,
      username: user.username,
      name: user.name,
      avatar: user.avatar,
      time: user.createdAt.time,
      date: user.createdAt.date,
    });
  });

  const excelPath = join(DATA_DIR, "users_list.xlsx");
  await workbook.xlsx.writeFile(excelPath);
  console.log("Excel file updated:", excelPath);
}

// =====================
// SERVE INTERFACES
// =====================

// Serve student interface
app.get("/", (req, res) => {
  res.sendFile(join(__dirname, "public", "student.html"));
});

// Serve admin interface
app.get("/admin", (req, res) => {
  res.sendFile(join(__dirname, "public", "admin.html"));
});

// =====================
// START SERVER
// =====================

initializeDataFiles();

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════╗
║   Learning Platform Server Started 🚀     ║
╚════════════════════════════════════════════╝

📚 Student Interface: http://localhost:${PORT}
👨‍💼 Admin Interface: http://localhost:${PORT}/admin

⚠️  Default Admin Password: ${ADMIN_PASSWORD}
(Change this in server.js for production!)

Data directory: ${DATA_DIR}
  `);
});

export { anthropic, readJSON, writeJSON };
