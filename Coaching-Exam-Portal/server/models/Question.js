const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
    {
        examId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Exam",
            required: true
        },

        questionText: {
            type: String,
            required: true,
            trim: true
        },

        options: {
            type: [String],
            required: true,
            validate: {
                validator: function (value) {
                    return value.length === 4;
                },
                message: "Har sawal ke 4 option hone chahiye"
            }
        },

        correctOption: {
            type: Number,
            required: true,
            min: 0,
            max: 3
        },

        marks: {
            type: Number,
            default: 1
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

module.exports = mongoose.model("Question", questionSchema);