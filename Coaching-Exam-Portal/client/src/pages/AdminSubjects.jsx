import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import api from "../services/api";
import "../styles/AdminPages.css";

function AdminSubjects() {
    const [subjects, setSubjects] = useState([]);
    const [classes, setClasses] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        name: "",
        classId: "",
        description: "",
    });

    const loadSubjects = async () => {
        try {
            const response = await api.get("/subjects");
            setSubjects(response.data.subjects || []);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load subjects.");
        }
    };

    const loadClasses = async () => {
        try {
            const response = await api.get("/classes");
            const classList = response.data.classes || [];
            setClasses(classList);

            if (classList.length > 0) {
                setForm((oldForm) => ({ ...oldForm, classId: classList[0]._id }));
            }
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        loadSubjects();
        loadClasses();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleAddSubject = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            await api.post("/subjects", form);
            setSuccess("Subject added successfully.");
            setShowForm(false);
            setForm({ name: "", classId: classes[0]?._id || "", description: "" });
            loadSubjects();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to add subject.");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (subject) => {
        const confirmDelete = window.confirm(
            `Kya aap ${subject.name} Are you sure you want to delete?`
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/subjects/${subject._id}`);
            setSuccess("Subject deleted successfully.");
            loadSubjects();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete subject.");
        }
    };

    return (
        <div>
            <div className="page-top">
                <div>
                    <h1>Subjects</h1>
                    <p>Total {subjects.length} subjects available.</p>
                </div>
                <button className="primary-button" onClick={() => setShowForm(!showForm)}>
                    <Plus size={19} /> Add Subject
                </button>
            </div>

            {error && <div className="page-error">{error}</div>}
            {success && <div className="page-success">{success}</div>}

            {showForm && (
                <form className="form-card" onSubmit={handleAddSubject}>
                    <h2>Add New Subject</h2>

                    <div className="form-grid">
                        <div className="form-field">
                            <label>Subject Name</label>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Math"
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label>Class</label>
                            <select
                                name="classId"
                                value={form.classId}
                                onChange={handleChange}
                                required
                            >
                                {classes.map((classItem) => (
                                    <option key={classItem._id} value={classItem._id}>
                                        {classItem.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-field">
                            <label>Description</label>
                            <input
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Class 9 ka Math"
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button className="primary-button" disabled={loading}>
                            {loading ? "Adding..." : "Save Subject"}
                        </button>
                        <button
                            type="button"
                            className="cancel-button"
                            onClick={() => setShowForm(false)}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            <div className="table-card">
                {subjects.length === 0 ? (
                    <p className="empty-text">No subject available yet..</p>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Subject Name</th>
                                <th>Class</th>
                                <th>Description</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {subjects.map((subject) => (
                                <tr key={subject._id}>
                                    <td><strong>{subject.name}</strong></td>
                                    <td>
                                        <span className="badge">
                                            {subject.classId?.name || "-"}
                                        </span>
                                    </td>
                                    <td>{subject.description || "-"}</td>
                                    <td>
                                        <span className="badge badge-green">
                                            {subject.isActive ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            className="delete-button"
                                            onClick={() => handleDelete(subject)}
                                        >
                                            <Trash2 size={18} />
                                        </button>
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

export default AdminSubjects;