const express = require("express");
const router = express.Router();

const {
    submitExam,
    getStudentResults,
    getAllResults,
    getResultsByExam,
    deleteResult,
} = require("../controllers/resultController");

const { protect, studentProtect } = require("../middleware/authMiddleware");

// Ye routes sirf Student ke liye hain
router.post("/submit", studentProtect, submitExam);
router.get("/student/my-results", studentProtect, getStudentResults);

// Ye routes sirf Admin ke liye hain
router.get("/", protect, getAllResults);
router.get("/exam/:examId", protect, getResultsByExam);
router.delete("/:id", protect, deleteResult);

module.exports = router;