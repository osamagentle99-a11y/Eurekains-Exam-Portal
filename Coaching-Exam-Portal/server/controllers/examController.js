const Exam = require("../models/Exam");
const ClassModel = require("../models/Class");
const Subject = require("../models/Subject");
const Question = require("../models/Question");

// Exam Add karna (sirf Admin)
const createExam = async (req, res) => {
    try {
        const {
            title,
            classId,
            subjectId,
            totalMarks,
            passingMarks,
            duration,
            instructions,
        } = req.body;

        if (!title || !classId || !subjectId || !totalMarks || !passingMarks || !duration) {
            return res.status(400).json({
                success: false,
                message: "Title, classId, subjectId, totalMarks, passingMarks aur duration zaroori hai",
            });
        }

        const classExists = await ClassModel.findById(classId);

        if (!classExists) {
            return res.status(404).json({
                success: false,
                message: "Ye class nahi mili",
            });
        }

        const subjectExists = await Subject.findById(subjectId);

        if (!subjectExists) {
            return res.status(404).json({
                success: false,
                message: "Ye subject nahi mila",
            });
        }

        if (subjectExists.classId.toString() !== classId) {
            return res.status(400).json({
                success: false,
                message: "Ye subject is class ka nahi hai",
            });
        }

        const exam = await Exam.create({
            title,
            classId,
            subjectId,
            totalMarks,
            passingMarks,
            duration,
            instructions,
        });

        res.status(201).json({
            success: true,
            message: "Exam add ho gaya",
            exam,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Sare Exams dekhna (sirf Admin)
const getAllExams = async (req, res) => {
    try {
        const exams = await Exam.find()
            .populate("classId", "name")
            .populate("subjectId", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: exams.length,
            exams,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Ek Exam dekhna (sirf Admin)
const getExamById = async (req, res) => {
    try {
        const exam = await Exam.findById(req.params.id)
            .populate("classId", "name")
            .populate("subjectId", "name");

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: "Exam nahi mila",
            });
        }

        res.status(200).json({
            success: true,
            exam,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Exam Update karna (sirf Admin)
const updateExam = async (req, res) => {
    try {
        const {
            title,
            classId,
            subjectId,
            totalMarks,
            passingMarks,
            duration,
            instructions,
            isPublished,
            isActive,
        } = req.body;

        const exam = await Exam.findByIdAndUpdate(
            req.params.id,
            {
                title,
                classId,
                subjectId,
                totalMarks,
                passingMarks,
                duration,
                instructions,
                isPublished,
                isActive,
            },
            { new: true, runValidators: true }
        )
            .populate("classId", "name")
            .populate("subjectId", "name");

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: "Exam nahi mila",
            });
        }

        res.status(200).json({
            success: true,
            message: "Exam update ho gaya",
            exam,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Exam Delete karna (sirf Admin)
const deleteExam = async (req, res) => {
    try {
        const exam = await Exam.findByIdAndDelete(req.params.id);

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: "Exam nahi mila",
            });
        }

        res.status(200).json({
            success: true,
            message: "Exam delete ho gaya",
        });
    } catch (error) {
            res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Student ke Exams dekhna (sirf Student)
const getStudentExams = async (req, res) => {
    try {
        const studentClass = await ClassModel.findOne({
            name: req.student.className,
        });

        if (!studentClass) {
            return res.status(404).json({
                success: false,
                message: "Student ki class nahi mili",
            });
        }

        const exams = await Exam.find({
            classId: studentClass._id,
            isPublished: true,
            isActive: true,
        })
            .populate("classId", "name")
            .populate("subjectId", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: exams.length,
            exams,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Student ke liye Exam ke Questions (sahi jawab ke baghair)
const getStudentExamQuestions = async (req, res) => {
    try {
        const exam = await Exam.findOne({
            _id: req.params.id,
            isPublished: true,
            isActive: true,
        })
            .populate("classId", "name")
            .populate("subjectId", "name");

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: "Exam nahi mila ya publish nahi hai",
            });
        }

        const questions = await Question.find({
            examId: exam._id,
            isActive: true,
        })
            .select("-correctOption")
            .sort({ createdAt: 1 });

        res.status(200).json({
            success: true,
            exam,
            count: questions.length,
            questions,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    createExam,
    getAllExams,
    getExamById,
    updateExam,
    deleteExam,
    getStudentExams,
    getStudentExamQuestions,
};