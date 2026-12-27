const express = require("express");
const router = express.Router();

const {
    createSubject,
    getAllSubjects,
    getSubjectsByClass,
    getSubjectById,
    updateSubject,
    deleteSubject,
} = require("../controllers/subjectController");

const { protect } = require("../middleware/authMiddleware");

// Ye sare routes sirf Admin ke liye hain
router.post("/", protect, createSubject);
router.get("/", protect, getAllSubjects);
router.get("/class/:classId", protect, getSubjectsByClass);
router.get("/:id", protect, getSubjectById);
router.put("/:id", protect, updateSubject);
router.delete("/:id", protect, deleteSubject);

module.exports = router;