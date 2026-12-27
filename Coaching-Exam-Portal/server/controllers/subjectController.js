const Subject = require("../models/Subject");
const ClassModel = require("../models/Class");

// Subject Add karna (sirf Admin)
const createSubject = async (req, res) => {
    try {
        const { name, classId, description } = req.body;

        if (!name || !classId) {
            return res.status(400).json({
                success: false,
                message: "Subject ka naam aur classId zaroori hai",
            });
        }

        const classExists = await ClassModel.findById(classId);

        if (!classExists) {
            return res.status(404).json({
                success: false,
                message: "Ye class nahi mili",
            });
        }

        const subjectExists = await Subject.findOne({ name, classId });

        if (subjectExists) {
            return res.status(400).json({
                success: false,
                message: "Ye subject is class me pehle se hai",
            });
        }

        const subject = await Subject.create({
            name,
            classId,
            description,
        });

        res.status(201).json({
            success: true,
            message: "Subject add ho gaya",
            subject,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Sare Subjects dekhna (sirf Admin)
const getAllSubjects = async (req, res) => {
    try {
        const subjects = await Subject.find()
            .populate("classId", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: subjects.length,
            subjects,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Ek Class ke Subjects dekhna (sirf Admin)
const getSubjectsByClass = async (req, res) => {
    try {
        const subjects = await Subject.find({ classId: req.params.classId })
            .populate("classId", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: subjects.length,
            subjects,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Ek Subject dekhna (sirf Admin)
const getSubjectById = async (req, res) => {
    try {
        const subject = await Subject.findById(req.params.id).populate("classId", "name");

        if (!subject) {
            return res.status(404).json({
                success: false,
                message: "Subject nahi mila",
            });
        }

        res.status(200).json({
            success: true,
            subject,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Subject Update karna (sirf Admin)
const updateSubject = async (req, res) => {
    try {
        const { name, classId, description, isActive } = req.body;

        const subject = await Subject.findByIdAndUpdate(
            req.params.id,
            { name, classId, description, isActive },
            { new: true, runValidators: true }
        ).populate("classId", "name");

        if (!subject) {
            return res.status(404).json({
                success: false,
                message: "Subject nahi mila",
            });
        }

        res.status(200).json({
            success: true,
            message: "Subject update ho gaya",
            subject,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Subject Delete karna (sirf Admin)
const deleteSubject = async (req, res) => {
    try {
        const subject = await Subject.findByIdAndDelete(req.params.id);

        if (!subject) {
            return res.status(404).json({
                success: false,
                message: "Subject nahi mila",
            });
        }

        res.status(200).json({
            success: true,
            message: "Subject delete ho gaya",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    createSubject,
    getAllSubjects,
    getSubjectsByClass,
    getSubjectById,
    updateSubject,
    deleteSubject,
};