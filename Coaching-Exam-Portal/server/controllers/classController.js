const ClassModel = require("../models/Class");

// Class Add karna (sirf Admin)
const createClass = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Class ka naam zaroori hai",
            });
        }

        const classExists = await ClassModel.findOne({ name });

        if (classExists) {
            return res.status(400).json({
                success: false,
                message: "Ye class pehle se hai",
            });
        }

        const newClass = await ClassModel.create({
            name,
            description,
        });

        res.status(201).json({
            success: true,
            message: "Class add ho gayi",
            class: newClass,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Sari Classes dekhna (sirf Admin)
const getAllClasses = async (req, res) => {
    try {
        const classes = await ClassModel.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: classes.length,
            classes,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Ek Class dekhna (sirf Admin)
const getClassById = async (req, res) => {
    try {
        const singleClass = await ClassModel.findById(req.params.id);

        if (!singleClass) {
            return res.status(404).json({
                success: false,
                message: "Class nahi mili",
            });
        }

        res.status(200).json({
            success: true,
            class: singleClass,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Class Update karna (sirf Admin)
const updateClass = async (req, res) => {
    try {
        const { name, description, isActive } = req.body;

        const updatedClass = await ClassModel.findByIdAndUpdate(
            req.params.id,
            { name, description, isActive },
            { new: true, runValidators: true }
        );

        if (!updatedClass) {
            return res.status(404).json({
                success: false,
                message: "Class nahi mili",
            });
        }

        res.status(200).json({
            success: true,
            message: "Class update ho gayi",
            class: updatedClass,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Class Delete karna (sirf Admin)
const deleteClass = async (req, res) => {
    try {
        const deletedClass = await ClassModel.findByIdAndDelete(req.params.id);

        if (!deletedClass) {
            return res.status(404).json({
                success: false,
                message: "Class nahi mili",
            });
        }

        res.status(200).json({
            success: true,
            message: "Class delete ho gayi",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    createClass,
    getAllClasses,
    getClassById,
    updateClass,
    deleteClass,
};