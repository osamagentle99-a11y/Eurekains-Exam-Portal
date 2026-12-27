const express = require("express");
const router = express.Router();

const {
    createExam,
    getAllExams,
    getExamById,
    updateExam,
    deleteExam,
    getStudentExams,
    getStudentExamQuestions,
} = require("../controllers/examController");

const { protect, studentProtect } = require("../middleware/authMiddleware");

// Ye routes sirf Student ke liye hain
router.get("/student/list", studentProtect, getStudentExams);
router.get("/student/:id/questions", studentProtect, getStudentExamQuestions);

// Ye sare routes sirf Admin ke liye hain
router.post("/", protect, createExam);
router.get("/", protect, getAllExams);
router.get("/:id", protect, getExamById);
router.put("/:id", protect, updateExam);
router.delete("/:id", protect, deleteExam);

module.exports = router;