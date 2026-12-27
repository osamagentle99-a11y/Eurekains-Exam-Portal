const express = require("express");
const router = express.Router();

const {
    createStudent,
    getAllStudents,
    getStudentById,
    updateStudent,
    deleteStudent,
    loginStudent,
    getStudentProfile,
} = require("../controllers/studentController");

const { protect, studentProtect } = require("../middleware/authMiddleware");

// Student Login (is par Admin token nahi lagega)
router.post("/login", loginStudent);

// Student Profile (sirf Student token chalega)
router.get("/profile", studentProtect, getStudentProfile);

// Ye sare routes sirf Admin ke liye hain
router.post("/", protect, createStudent);
router.get("/", protect, getAllStudents);
router.get("/:id", protect, getStudentById);
router.put("/:id", protect, updateStudent);
router.delete("/:id", protect, deleteStudent);

module.exports = router;