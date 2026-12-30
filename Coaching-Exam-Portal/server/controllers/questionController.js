const Question = require("../models/Question");
const Exam = require("../models/Exam");

// Add Question (Admin only)
const createQuestion = async (req, res) => {
    try {
        const { examId, questionText, options, correctOption, marks } = req.body;

        if (!examId || !questionText || !options || correctOption === undefined) {
            return res.status(400).json({
                success: false,
                message: "ExamId, questionText, options and correctOption are required",
            });
        }

        if (!Array.isArray(options) || options.length !== 4) {
            return res.status(400).json({
                success: false,
                message: "Every question must have 4 options",
            });
        }

        if (correctOption < 0 || correctOption > 3) {
            return res.status(400).json({
                success: false,
                message: "Correct option must be between 0 and 3",
            });
        }

        const examExists = await Exam.findById(examId);

        if (!examExists) {
            return res.status(404).json({
                success: false,
                message: "Exam not found",
            });
        }

        const question = await Question.create({
            examId,
            questionText,
            options,
            correctOption,
            marks,
        });

        res.status(201).json({
            success: true,
            message: "Question added successfully",
            question,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get all Questions of an Exam (Admin only)
const getQuestionsByExam = async (req, res) => {
    try {
        const questions = await Question.find({ examId: req.params.examId })
            .sort({ createdAt: 1 });

        res.status(200).json({
            success: true,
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

// Get one Question (Admin only)
const getQuestionById = async (req, res) => {
    try {
        const question = await Question.findById(req.params.id);

        if (!question) {
            return res.status(404).json({
                success: false,
                message: "Question not found",
            });
        }

        res.status(200).json({
            success: true,
            question,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Question (Admin only)
const updateQuestion = async (req, res) => {
    try {
        const { questionText, options, correctOption, marks, isActive } = req.body;

        if (options && options.length !== 4) {
            return res.status(400).json({
                success: false,
                message: "Every question must have 4 options",
            });
        }

        if (correctOption !== undefined && (correctOption < 0 || correctOption > 3)) {
            return res.status(400).json({
                success: false,
                message: "Correct option must be between 0 and 3",
            });
        }

        const question = await Question.findByIdAndUpdate(
            req.params.id,
            { questionText, options, correctOption, marks, isActive },
            { returnDocument: "after", runValidators: true }
        );

        if (!question) {
            return res.status(404).json({
                success: false,
                message: "Question not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Question updated successfully",
            question,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Question (Admin only)
const deleteQuestion = async (req, res) => {
    try {
        const question = await Question.findByIdAndDelete(req.params.id);

        if (!question) {
            return res.status(404).json({
                success: false,
                message: "Question not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Question deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    createQuestion,
    getQuestionsByExam,
    getQuestionById,
    updateQuestion,
    deleteQuestion,
};