const express = require("express");
const router = express.Router();

const {
    createClass,
    getAllClasses,
    getClassById,
    updateClass,
    deleteClass,
} = require("../controllers/classController");

const { protect } = require("../middleware/authMiddleware");

// Ye sare routes sirf Admin ke liye hain
router.post("/", protect, createClass);
router.get("/", protect, getAllClasses);
router.get("/:id", protect, getClassById);
router.put("/:id", protect, updateClass);
router.delete("/:id", protect, deleteClass);

module.exports = router;