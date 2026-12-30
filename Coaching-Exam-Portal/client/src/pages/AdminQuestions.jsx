import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, CheckCircle2, Pencil } from "lucide-react";
import api from "../services/api";
import "../styles/AdminPages.css";

function AdminQuestions() {
    const { examId } = useParams();
    const navigate = useNavigate();

    const [exam, setExam] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        questionText: "",
        options: ["", "", "", ""],
        correctOption: 0,
        marks: 5,
    });

    const loadExam = async () => {
        try {
            const response = await api.get(`/exams/${examId}`);
            setExam(response.data.exam);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load exam.");
        }
    };

    const loadQuestions = async () => {
        try {
            const response = await api.get(`/questions/exam/${examId}`);
            setQuestions(response.data.questions || []);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load questions.");
        }
    };

    useEffect(() => {
        loadExam();
        loadQuestions();
    }, [examId]);

    const handleOptionChange = (index, value) => {
        const newOptions = [...form.options];
        newOptions[index] = value;
        setForm({ ...form, options: newOptions });
    };

    const resetForm = () => {
        setEditingQuestion(null);
        setShowForm(false);
        setForm({
            questionText: "",
            options: ["", "", "", ""],
            correctOption: 0,
            marks: 5,
        });
    };

    const handleAddClick = () => {
        if (showForm && !editingQuestion) {
            resetForm();
        } else {
            setEditingQuestion(null);
            setForm({
                questionText: "",
                options: ["", "", "", ""],
                correctOption: 0,
                marks: 5,
            });
            setShowForm(true);
        }
    };

    const handleEdit = (question) => {
        setEditingQuestion(question);
        setError("");
        setSuccess("");
        setForm({
            questionText: question.questionText || "",
            options: [...question.options],
            correctOption: question.correctOption,
            marks: question.marks,
        });
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            if (editingQuestion) {
                await api.put(`/questions/${editingQuestion._id}`, {
                    questionText: form.questionText,
                    options: form.options,
                    correctOption: Number(form.correctOption),
                    marks: Number(form.marks),
                });

                setSuccess("Question updated successfully.");
            } else {
                await api.post("/questions", {
                    examId,
                    questionText: form.questionText,
                    options: form.options,
                    correctOption: Number(form.correctOption),
                    marks: Number(form.marks),
                });

                setSuccess("Question added successfully.");
            }

            resetForm();
            loadQuestions();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                (editingQuestion ? "Failed to update question." : "Failed to add question.")
            );
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (question) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this question?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/questions/${question._id}`);
            setSuccess("Question deleted successfully.");
            loadQuestions();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete question.");
        }
    };

    const totalQuestionMarks = questions.reduce(
        (total, question) => total + question.marks,
        0
    );

    return (
        <div>
            <button className="back-button" onClick={() => navigate("/admin/exams")}>
                <ArrowLeft size={19} /> Back to Exams
            </button>

            <div className="page-top">
                <div>
                    <h1>{exam ? exam.title : "Questions"}</h1>
                    <p>
                        Total {questions.length} questions, {totalQuestionMarks} marks
                        {exam ? ` / Exam total ${exam.totalMarks} marks` : ""}
                    </p>
                </div>
                <button className="primary-button" onClick={handleAddClick}>
                    <Plus size={19} /> Add Question
                </button>
            </div>

            {error && <div className="page-error">{error}</div>}
            {success && <div className="page-success">{success}</div>}

            {showForm && (
                <form className="form-card" onSubmit={handleSubmit}>
                    <h2>{editingQuestion ? "Edit Question" : "Add New Question"}</h2>

                    <div className="form-field" style={{ marginBottom: "18px" }}>
                        <label>Question</label>
                        <textarea
                            rows="3"
                            value={form.questionText}
                            onChange={(e) =>
                                setForm({ ...form, questionText: e.target.value })
                            }
                            placeholder="2 + 2 = ?"
                            required
                        />
                    </div>

                    <div className="form-grid">
                        {form.options.map((option, index) => (
                            <div className="form-field" key={index}>
                                <label>Option {index + 1}</label>
                                <input
                                    value={option}
                                    onChange={(e) =>
                                        handleOptionChange(index, e.target.value)
                                    }
                                    placeholder={`Enter Option ${index + 1}`}
                                    required
                                />
                                <label className="correct-radio">
                                    <input
                                        type="radio"
                                        name="correctOption"
                                        checked={Number(form.correctOption) === index}
                                        onChange={() =>
                                            setForm({ ...form, correctOption: index })
                                        }
                                    />
                                    This is the correct answer.
                                </label>
                            </div>
                        ))}

                        <div className="form-field">
                            <label>Marks</label>
                            <input
                                type="number"
                                value={form.marks}
                                onChange={(e) =>
                                    setForm({ ...form, marks: e.target.value })
                                }
                                required
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button className="primary-button" disabled={loading}>
                            {loading
                                ? editingQuestion ? "Updating..." : "Adding..."
                                : editingQuestion ? "Update Question" : "Save Question"}
                        </button>
                        <button
                            type="button"
                            className="cancel-button"
                            onClick={resetForm}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {questions.length === 0 ? (
                <div className="table-card">
                    <p className="empty-text">No questions in this exam yet.</p>
                </div>
            ) : (
                questions.map((question, questionIndex) => (
                    <div className="question-card" key={question._id}>
                        <div className="question-top">
                            <h3>
                                Q{questionIndex + 1}. {question.questionText}
                            </h3>
                            <div className="action-buttons">
                                <span className="badge">{question.marks} Marks</span>
                                <button
                                    className="delete-button"
                                    style={{ color: "#7a0c24" }}
                                    onClick={() => handleEdit(question)}
                                    title="Edit Question"
                                >
                                    <Pencil size={18} />
                                </button>
                                <button
                                    className="delete-button"
                                    onClick={() => handleDelete(question)}
                                    title="Delete Question"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>

                        <div className="options-grid">
                            {question.options.map((option, optionIndex) => (
                                <div
                                    key={optionIndex}
                                    className={
                                        optionIndex === question.correctOption
                                            ? "option-box option-correct"
                                            : "option-box"
                                    }
                                >
                                    {String.fromCharCode(65 + optionIndex)}. {option}
                                    {optionIndex === question.correctOption && (
                                        <> <CheckCircle2 size={17} /></>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}

export default AdminQuestions;