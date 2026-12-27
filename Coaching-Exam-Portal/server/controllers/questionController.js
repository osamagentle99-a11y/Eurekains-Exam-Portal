const Question = require("../models/Question");
const Exam = require("../models/Exam");

// Question Add karna (sirf Admin)
const createQuestion = async (req, res) => {
    try {
        const { examId, questionText, options, correctOption, marks } = req.body;

        if (!examId || !questionText || !options || correctOption === undefined) {
            return res.status(400).json({
                success: false,
                message: "ExamId, questionText, options aur correctOption zaroori hai",
            });
        }

        if (!Array.isArray(options) || options.length !== 4) {
            return res.status(400).json({
                success: false,
                message: "Har sawal ke 4 option hone chahiye",
            });
        }

        if (correctOption < 0 || correctOption > 3) {
            return res.status(400).json({
                success: false,
                message: "Correct option 0 se 3 ke darmiyan hona chahiye",
            });
        }

        const examExists = await Exam.findById(examId);

        if (!examExists) {
            return res.status(404).json({
                success: false,
                message: "Ye exam nahi mila",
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
            message: "Question add ho gaya",
            question,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Ek Exam ke sare Questions dekhna (sirf Admin)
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

// Ek Question dekhna (sirf Admin)
const getQuestionById = async (req, res) => {
    try {
        const question = await Question.findById(req.params.id);

        if (!question) {
            return res.status(404).json({
                success: false,
                message: "Question nahi mila",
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

// Question Update karna (sirf Admin)
const updateQuestion = async (req, res) => {
    try {
        const { questionText, options, correctOption, marks, isActive } = req.body;

        if (options && options.length !== 4) {
            return res.status(400).json({
                success: false,
                message: "Har sawal ke 4 option hone chahiye",
            });
        }

        if (correctOption !== undefined && (correctOption < 0 || correctOption > 3)) {
            return res.status(400).json({
                success: false,
                message: "Correct option 0 se 3 ke darmiyan hona chahiye",
            });
        }

        const question = await Question.findByIdAndUpdate(
            req.params.id,
            { questionText, options, correctOption, marks, isActive },
            { new: true, runValidators: true }
        );

        if (!question) {
            return res.status(404).json({
                success: false,
                message: "Question nahi mila",
            });
        }

        res.status(200).json({
            success: true,
            message: "Question update ho gaya",
            question,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Question Delete karna (sirf Admin)
const deleteQuestion = async (req, res) => {
    try {
        const question = await Question.findByIdAndDelete(req.params.id);

        if (!question) {
            return res.status(404).json({
                success: false,
                message: "Question nahi mila",
            });
        }

        res.status(200).json({
            success: true,
            message: "Question delete ho gaya",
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