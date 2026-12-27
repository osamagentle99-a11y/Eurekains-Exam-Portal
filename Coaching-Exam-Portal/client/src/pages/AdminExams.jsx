import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import api from "../services/api";
import "../styles/AdminPages.css";

function AdminExams() {
    const navigate = useNavigate();

    const [exams, setExams] = useState([]);
    const [classes, setClasses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        title: "",
        classId: "",
        subjectId: "",
        totalMarks: "",
        passingMarks: "",
        duration: "",
        instructions: "",
    });

    const loadExams = async () => {
        try {
            const response = await api.get("/exams");
            setExams(response.data.exams || []);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load exams.");
        }
    };

    const loadClassesAndSubjects = async () => {
        try {
            const [classResponse, subjectResponse] = await Promise.all([
                api.get("/classes"),
                api.get("/subjects"),
            ]);

            const classList = classResponse.data.classes || [];
            const subjectList = subjectResponse.data.subjects || [];

            setClasses(classList);
            setSubjects(subjectList);

            if (classList.length > 0) {
                const firstClassSubjects = subjectList.filter(
                    (subject) => subject.classId?._id === classList[0]._id
                );

                setForm((oldForm) => ({
                    ...oldForm,
                    classId: classList[0]._id,
                    subjectId: firstClassSubjects[0]?._id || "",
                }));
            }
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        loadExams();
        loadClassesAndSubjects();
    }, []);

    const filteredSubjects = subjects.filter(
        (subject) => subject.classId?._id === form.classId
    );

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === "classId") {
            const classSubjects = subjects.filter(
                (subject) => subject.classId?._id === value
            );

            setForm({
                ...form,
                classId: value,
                subjectId: classSubjects[0]?._id || "",
            });
        } else {
            setForm({ ...form, [name]: value });
        }
    };

    const handleAddExam = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!form.subjectId) {
            setError("Please add a subject for this class first.");
            return;
        }

        setLoading(true);

        try {
            await api.post("/exams", {
                ...form,
                totalMarks: Number(form.totalMarks),
                passingMarks: Number(form.passingMarks),
                duration: Number(form.duration),
            });

            setSuccess("Exam added successfully, now add questions to it.");
            setShowForm(false);
            setForm({
                title: "",
                classId: classes[0]?._id || "",
                subjectId: "",
                totalMarks: "",
                passingMarks: "",
                duration: "",
                instructions: "",
            });
            loadExams();
            loadClassesAndSubjects();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to add exam.");
        } finally {
            setLoading(false);
        }
    };

    const handlePublish = async (exam) => {
        try {
            await api.put(`/exams/${exam._id}`, {
                title: exam.title,
                classId: exam.classId?._id,
                subjectId: exam.subjectId?._id,
                totalMarks: exam.totalMarks,
                passingMarks: exam.passingMarks,
                duration: exam.duration,
                instructions: exam.instructions,
                isPublished: !exam.isPublished,
                isActive: exam.isActive,
            });

            setSuccess(
                exam.isPublished
                    ? "Exam unpublished, students will not be able to see it."
                    : "Exam published, students will be able to see it."
            );
            loadExams();
        } catch (err) {
            setError(err.response?.data?.message || "Exam update nahi ho saka");
        }
    };

    const handleDelete = async (exam) => {
        const confirmDelete = window.confirm(
            `Kya aap "${exam.title}" sure you want to Delete?`
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/exams/${exam._id}`);
            setSuccess("Exam delete Succesfully");
            loadExams();
        } catch (err) {
            setError(err.response?.data?.message || "Exam delete failed");
        }
    };

    return (
        <div>
            <div className="page-top">
                <div>
                    <h1>Exams</h1>
                    <p>Total {exams.length} exam mojood hain.</p>
                </div>
                <button className="primary-button" onClick={() => setShowForm(!showForm)}>
                    <Plus size={19} /> Add Exam
                </button>
            </div>

            {error && <div className="page-error">{error}</div>}
            {success && <div className="page-success">{success}</div>}

            {showForm && (
                <form className="form-card" onSubmit={handleAddExam}>
                    <h2>Create New Exam</h2>

                    <div className="form-grid">
                        <div className="form-field">
                            <label>Exam Title</label>
                            <input name="title" value={form.title} onChange={handleChange} placeholder="Math Chapter 1 Test" required />
                        </div>

                        <div className="form-field">
                            <label>Class</label>
                            <select name="classId" value={form.classId} onChange={handleChange} required>
                                {classes.map((classItem) => (
                                    <option key={classItem._id} value={classItem._id}>
                                        {classItem.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-field">
                            <label>Subject</label>
                            <select name="subjectId" value={form.subjectId} onChange={handleChange} required>
                                {filteredSubjects.length === 0 && (
                                    <option value="">No subject available for this class.</option>
                                )}
                                {filteredSubjects.map((subject) => (
                                    <option key={subject._id} value={subject._id}>
                                        {subject.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-field">
                            <label>Total Marks</label>
                            <input type="number" name="totalMarks" value={form.totalMarks} onChange={handleChange} placeholder="15" required />
                        </div>

                        <div className="form-field">
                            <label>Passing Marks</label>
                            <input type="number" name="passingMarks" value={form.passingMarks} onChange={handleChange} placeholder="10" required />
                        </div>

                        <div className="form-field">
                            <label>Duration (Minutes)</label>
                            <input type="number" name="duration" value={form.duration} onChange={handleChange} placeholder="60" required />
                        </div>

                        <div className="form-field">
                            <label>Instructions</label>
                            <input name="instructions" value={form.instructions} onChange={handleChange} placeholder="Sare sawal lazmi hain" />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button className="primary-button" disabled={loading}>
                            {loading ? "Ban raha hai..." : "Save Exam"}
                        </button>
                        <button type="button" className="cancel-button" onClick={() => setShowForm(false)}>
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            <div className="table-card">
                {exams.length === 0 ? (
                    <p className="empty-text">No exam available yet..</p>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Exam</th>
                                <th>Class</th>
                                <th>Subject</th>
                                <th>Marks</th>
                                <th>Time</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {exams.map((exam) => (
                                <tr key={exam._id}>
                                    <td><strong>{exam.title}</strong></td>
                                    <td>{exam.classId?.name || "-"}</td>
                                    <td>{exam.subjectId?.name || "-"}</td>
                                    <td>{exam.passingMarks} / {exam.totalMarks}</td>
                                    <td>{exam.duration} min</td>
                                    <td>
                                        <span className={exam.isPublished ? "badge badge-green" : "badge"}>
                                            {exam.isPublished ? "Published" : "Draft"}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                className="small-button"
                                                onClick={() => navigate(`/admin/exams/${exam._id}/questions`)}
                                            >
                                                Questions
                                            </button>
                                            <button
                                                className={exam.isPublished ? "small-button" : "small-button small-button-green"}
                                                onClick={() => handlePublish(exam)}
                                            >
                                                {exam.isPublished ? "Unpublish" : "Publish"}
                                            </button>
                                            <button className="delete-button" onClick={() => handleDelete(exam)}>
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default AdminExams;