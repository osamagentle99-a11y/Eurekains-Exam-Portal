const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const Student = require("../models/Student");

// Admin wala guard
const protect = async (req, res, next) => {
    try {
        let token;

        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith("Bearer")
        ) {
            token = req.headers.authorization.split(" ")[1];
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Login karna zaroori hai, token nahi mila",
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const admin = await Admin.findById(decoded.id).select("-password");

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Admin nahi mila",
            });
        }

        req.admin = admin;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Token galat hai ya expire ho gaya hai",
        });
    }
};

// Student wala guard
const studentProtect = async (req, res, next) => {
    try {
        let token;

        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith("Bearer")
        ) {
            token = req.headers.authorization.split(" ")[1];
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Student login karna zaroori hai, token nahi mila",
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role !== "student") {
            return res.status(401).json({
                success: false,
                message: "Ye student ka token nahi hai",
            });
        }

        const student = await Student.findById(decoded.id).select("-password");

        if (!student) {
            return res.status(401).json({
                success: false,
                message: "Student nahi mila",
            });
        }

        if (!student.isActive) {
            return res.status(401).json({
                success: false,
                message: "Ye student account band hai",
            });
        }

        req.student = student;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Token galat hai ya expire ho gaya hai",
        });
    }
};

module.exports = { protect, studentProtect };