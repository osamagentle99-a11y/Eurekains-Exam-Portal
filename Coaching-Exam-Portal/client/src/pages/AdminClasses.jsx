import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import api from "../services/api";
import "../styles/AdminPages.css";

function AdminClasses() {
    const [classes, setClasses] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        name: "",
        description: "",
    });

    const loadClasses = async () => {
        try {
            const response = await api.get("/classes");
            setClasses(response.data.classes || []);
        } catch (err) {
            setError(err.response?.data?.message || "Classes load nahi hui");
        }
    };

    useEffect(() => {
        loadClasses();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleAddClass = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            await api.post("/classes", form);
            setSuccess("Class add Sucessfully");
            setShowForm(false);
            setForm({ name: "", description: "" });
            loadClasses();
        } catch (err) {
            setError(err.response?.data?.message || "Class add nahi ho saki");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (classItem) => {
        const confirmDelete = window.confirm(
            `Kya aap ${classItem.name} Sure You Want to Delete?`
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/classes/${classItem._id}`);
            setSuccess("Class delete Succesfully");
            loadClasses();
        } catch (err) {
            setError(err.response?.data?.message || "Class delete Failed");
        }
    };

    return (
        <div>
            <div className="page-top">
                <div>
                    <h1>Classes</h1>
                    <p>Total {classes.length} Classes available.</p>
                </div>
                <button className="primary-button" onClick={() => setShowForm(!showForm)}>
                    <Plus size={19} /> Add Class
                </button>
            </div>

            {error && <div className="page-error">{error}</div>}
            {success && <div className="page-success">{success}</div>}

            {showForm && (
                <form className="form-card" onSubmit={handleAddClass}>
                    <h2>Add New Class</h2>

                    <div className="form-grid">
                        <div className="form-field">
                            <label>Class Name</label>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Class 9"
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label>Description</label>
                            <input
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Science group"
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button className="primary-button" disabled={loading}>
                            {loading ? "Working..." : "Save Class"}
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
                {classes.length === 0 ? (
                    <p className="empty-text">No class available yet..</p>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Class Name</th>
                                <th>Description</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {classes.map((classItem) => (
                                <tr key={classItem._id}>
                                    <td><strong>{classItem.name}</strong></td>
                                    <td>{classItem.description || "-"}</td>
                                    <td>
                                        <span className="badge badge-green">
                                            {classItem.isActive ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            className="delete-button"
                                            onClick={() => handleDelete(classItem)}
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

export default AdminClasses;