const Result = require("../models/Result");
const Exam = require("../models/Exam");
const Question = require("../models/Question");

// Exam Submit karna (sirf Student)
const submitExam = async (req, res) => {
    try {
        const { examId, answers } = req.body;

        if (!examId || !answers || !Array.isArray(answers) || answers.length === 0) {
            return res.status(400).json({
                success: false,
                message: "ExamId aur answers zaroori hain",
            });
        }

        const exam = await Exam.findOne({
            _id: examId,
            isPublished: true,
            isActive: true,
        });

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: "Exam nahi mila ya publish nahi hai",
            });
        }

        const alreadySubmitted = await Result.findOne({
            studentId: req.student._id,
            examId: exam._id,
        });

        if (alreadySubmitted) {
            return res.status(400).json({
                success: false,
                message: "Aap ye exam pehle hi de chuke hain",
            });
        }

        const questions = await Question.find({
            examId: exam._id,
            isActive: true,
        });

        let obtainedMarks = 0;
        const checkedAnswers = [];

        for (const answer of answers) {
            const question = questions.find(
                (q) => q._id.toString() === answer.questionId
            );

            if (!question) {
                continue;
            }

            const isCorrect = question.correctOption === answer.selectedOption;
            const marksObtained = isCorrect ? question.marks : 0;

            obtainedMarks += marksObtained;

            checkedAnswers.push({
                questionId: question._id,
                selectedOption: answer.selectedOption,
                isCorrect,
                marksObtained,
            });
        }

        const percentage = (obtainedMarks / exam.totalMarks) * 100;
        const isPassed = obtainedMarks >= exam.passingMarks;

        const result = await Result.create({
            studentId: req.student._id,
            examId: exam._id,
            answers: checkedAnswers,
            totalMarks: exam.totalMarks,
            obtainedMarks,
            percentage: Number(percentage.toFixed(2)),
            isPassed,
        });

        res.status(201).json({
            success: true,
            message: "Exam submit ho gaya",
            result,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Apne Results dekhna (sirf Student)
const getStudentResults = async (req, res) => {
    try {
        const results = await Result.find({ studentId: req.student._id })
            .populate({
                path: "examId",
                select: "title totalMarks passingMarks",
                populate: [
                    { path: "classId", select: "name" },
                    { path: "subjectId", select: "name" },
                ],
            })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: results.length,
            results,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Sare Results dekhna (sirf Admin)
const getAllResults = async (req, res) => {
    try {
        const results = await Result.find()
            .populate("studentId", "name rollNumber className")
            .populate({
                path: "examId",
                select: "title totalMarks passingMarks",
                populate: [
                    { path: "classId", select: "name" },
                    { path: "subjectId", select: "name" },
                ],
            })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: results.length,
            results,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Ek Exam ke sare Results dekhna (sirf Admin)
const getResultsByExam = async (req, res) => {
    try {
        const results = await Result.find({ examId: req.params.examId })
            .populate("studentId", "name rollNumber className")
            .populate("examId", "title totalMarks passingMarks")
            .sort({ obtainedMarks: -1 });

        res.status(200).json({
            success: true,
            count: results.length,
            results,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Result Delete karna (sirf Admin, taake student dobara exam de sake)
const deleteResult = async (req, res) => {
    try {
        const result = await Result.findByIdAndDelete(req.params.id);

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Result nahi mila",
            });
        }

        res.status(200).json({
            success: true,
            message: "Result delete ho gaya, student dobara exam de sakta hai",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    submitExam,
    getStudentResults,
    getAllResults,
    getResultsByExam,
    deleteResult,
};