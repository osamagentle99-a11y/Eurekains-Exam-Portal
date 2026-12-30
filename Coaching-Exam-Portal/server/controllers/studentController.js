const Student = require("../models/Student");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Student Add karna (sirf Admin)
const createStudent = async (req, res) => {
    try {
        const { name, rollNumber, email, password, phone, className } = req.body;

        if (!name || !rollNumber || !email || !password || !className) {
            return res.status(400).json({
                success: false,
                message: "Name, rollNumber, email, password aur className zaroori hai",
            });
        }

        const studentExists = await Student.findOne({
            $or: [{ email }, { rollNumber }],
        });

        if (studentExists) {
            return res.status(400).json({
                success: false,
                message: "Ye email ya roll number pehle se hai",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const student = await Student.create({
            name,
            rollNumber,
            email,
            password: hashedPassword,
            phone,
            className,
        });

        res.status(201).json({
            success: true,
            message: "Student add ho gaya",
            student: {
                id: student._id,
                name: student.name,
                rollNumber: student.rollNumber,
                email: student.email,
                phone: student.phone,
                className: student.className,
                isActive: student.isActive,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Sare Students dekhna (sirf Admin)
const getAllStudents = async (req, res) => {
    try {
        const students = await Student.find().select("-password").sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: students.length,
            students,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Ek Student dekhna (sirf Admin)
const getStudentById = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id).select("-password");

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student nahi mila",
            });
        }

        res.status(200).json({
            success: true,
            student,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Student Update karna (sirf Admin)
const updateStudent = async (req, res) => {
    try {
        const { name, rollNumber, email, phone, className, isActive, password } = req.body;

        const studentExists = await Student.findOne({
            _id: { $ne: req.params.id },
            $or: [{ email }, { rollNumber }],
        });

        if (studentExists) {
            return res.status(400).json({
                success: false,
                message: "This email or roll number already exists",
            });
        }

        const updateData = { name, rollNumber, email, phone, className, isActive };

        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        const student = await Student.findByIdAndUpdate(
            req.params.id,
            updateData,
            { returnDocument: "after", runValidators: true }
        ).select("-password");

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Student updated successfully",
            student,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Student Delete karna (sirf Admin)
const deleteStudent = async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student nahi mila",
            });
        }

        res.status(200).json({
            success: true,
            message: "Student delete ho gaya",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Student Login (Roll Number se)
const loginStudent = async (req, res) => {
    try {
        const { rollNumber, password } = req.body;

        if (!rollNumber || !password) {
            return res.status(400).json({
                success: false,
                message: "Roll number aur password zaroori hai",
            });
        }

        const student = await Student.findOne({ rollNumber });

        if (!student) {
            return res.status(401).json({
                success: false,
                message: "Roll number ya password galat hai",
            });
        }

        if (!student.isActive) {
            return res.status(401).json({
                success: false,
                message: "Ye student account band hai",
            });
        }

        const isMatch = await bcrypt.compare(password, student.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Roll number ya password galat hai",
            });
        }

        const token = jwt.sign(
            { id: student._id, role: "student" },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.status(200).json({
            success: true,
            message: "Student login ho gaya",
            token,
            student: {
                id: student._id,
                name: student.name,
                rollNumber: student.rollNumber,
                email: student.email,
                className: student.className,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Student Profile (sirf login wala student dekh sakta hai)
const getStudentProfile = async (req, res) => {
    res.status(200).json({
        success: true,
        student: req.student,
    });
};

module.exports = {
    createStudent,
    getAllStudents,
    getStudentById,
    updateStudent,
    deleteStudent,
    loginStudent,
    getStudentProfile,
};