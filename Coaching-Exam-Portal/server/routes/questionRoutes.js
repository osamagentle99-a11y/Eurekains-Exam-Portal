const express = require("express");
const router = express.Router();

const {
    createQuestion,
    getQuestionsByExam,
    getQuestionById,
    updateQuestion,
    deleteQuestion,
} = require("../controllers/questionController");

const { protect } = require("../middleware/authMiddleware");

// Ye sare routes sirf Admin ke liye hain
router.post("/", protect, createQuestion);
router.get("/exam/:examId", protect, getQuestionsByExam);
router.get("/:id", protect, getQuestionById);
router.put("/:id", protect, updateQuestion);
router.delete("/:id", protect, deleteQuestion);

module.exports = router;