const mongoose = require("mongoose");

const examSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        classId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Class",
            required: true
        },

        subjectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subject",
            required: true
        },

        totalMarks: {
            type: Number,
            required: true
        },

        passingMarks: {
            type: Number,
            required: true
        },

        duration: {
            type: Number,
            required: true
        },

        instructions: {
            type: String,
            trim: true
        },

        isPublished: {
            type: Boolean,
            default: false
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Exam", examSchema);