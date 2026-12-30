import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil } from "lucide-react";
import api from "../services/api";
import "../styles/AdminPages.css";

function AdminStudents() {
    const [students, setStudents] = useState([]);
    const [classes, setClasses] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        name: "",
        rollNumber: "",
        email: "",
        password: "",
        phone: "",
        className: "",
    });

    const loadStudents = async () => {
        try {
            const response = await api.get("/students");
            setStudents(response.data.students || []);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load students.");
        }
    };

    const loadClasses = async () => {
        try {
            const response = await api.get("/classes");
            const classList = response.data.classes || [];
            setClasses(classList);

            if (classList.length > 0) {
                setForm((oldForm) => ({ ...oldForm, className: classList[0].name }));
            }
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        loadStudents();
        loadClasses();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const resetForm = () => {
        setEditingStudent(null);
        setShowForm(false);
        setForm({
            name: "",
            rollNumber: "",
            email: "",
            password: "",
            phone: "",
            className: classes[0]?.name || "",
        });
    };

    const handleAddClick = () => {
        if (showForm && !editingStudent) {
            resetForm();
        } else {
            setEditingStudent(null);
            setForm({
                name: "",
                rollNumber: "",
                email: "",
                password: "",
                phone: "",
                className: classes[0]?.name || "",
            });
            setShowForm(true);
        }
    };

    const handleEdit = (student) => {
        setEditingStudent(student);
        setError("");
        setSuccess("");
        setForm({
            name: student.name || "",
            rollNumber: student.rollNumber || "",
            email: student.email || "",
            password: "",
            phone: student.phone || "",
            className: student.className || classes[0]?.name || "",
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
            if (editingStudent) {
                const updateData = { ...form };

                if (!updateData.password) {
                    delete updateData.password;
                }

                await api.put(`/students/${editingStudent._id}`, updateData);
                setSuccess("Student updated successfully.");
            } else {
                await api.post("/students", form);
                setSuccess("Student added successfully.");
            }

            resetForm();
            loadStudents();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                (editingStudent ? "Failed to update student." : "Failed to add student.")
            );
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (student) => {
        const confirmDelete = window.confirm(
            `Are you sure you want to delete ${student.name}?`
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/students/${student._id}`);
            setSuccess("Student deleted successfully.");
            loadStudents();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete student.");
        }
    };

    return (
        <div>
            <div className="page-top">
                <div>
                    <h1>Students</h1>
                    <p>Total {students.length} students available.</p>
                </div>
                <button className="primary-button" onClick={handleAddClick}>
                    <Plus size={19} /> Add Student
                </button>
            </div>

            {error && <div className="page-error">{error}</div>}
            {success && <div className="page-success">{success}</div>}

            {showForm && (
                <form className="form-card" onSubmit={handleSubmit}>
                    <h2>{editingStudent ? "Edit Student" : "Add New Student"}</h2>

                    <div className="form-grid">
                        <div className="form-field">
                            <label>Student Name</label>
                            <input name="name" value={form.name} onChange={handleChange} placeholder="Enter Student Name" required />
                        </div>

                        <div className="form-field">
                            <label>Roll Number</label>
                            <input name="rollNumber" value={form.rollNumber} onChange={handleChange} placeholder="Roll Number" required />
                        </div>

                        <div className="form-field">
                            <label>Email</label>
                            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="student@email.com" required />
                        </div>

                        <div className="form-field">
                            <label>{editingStudent ? "New Password (Optional)" : "Password"}</label>
                            <input
                                type="text"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder={editingStudent ? "Leave blank to keep old password" : "student123"}
                                required={!editingStudent}
                            />
                        </div>

                        <div className="form-field">
                            <label>Phone Number</label>
                            <input name="phone" value={form.phone} onChange={handleChange} placeholder="00000000000" />
                        </div>

                        <div className="form-field">
                            <label>Class</label>
                            <select name="className" value={form.className} onChange={handleChange} required>
                                {classes.map((classItem) => (
                                    <option key={classItem._id} value={classItem.name}>
                                        {classItem.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button className="primary-button" disabled={loading}>
                            {loading
                                ? editingStudent ? "Updating..." : "Adding..."
                                : editingStudent ? "Update Student" : "Save Student"}
                        </button>
                        <button type="button" className="cancel-button" onClick={resetForm}>
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            <div className="table-card">
                {students.length === 0 ? (
                    <p className="empty-text">No student available yet.</p>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Roll No</th>
                                <th>Name</th>
                                <th>Class</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map((student) => (
                                <tr key={student._id}>
                                    <td><span className="badge">{student.rollNumber}</span></td>
                                    <td><strong>{student.name}</strong></td>
                                    <td>{student.className}</td>
                                    <td>{student.email}</td>
                                    <td>{student.phone || "-"}</td>
                                    <td>
                                        <button
                                            className="delete-button"
                                            style={{ marginRight: "8px", color: "#7a0c24" }}
                                            onClick={() => handleEdit(student)}
                                            title="Edit Student"
                                        >
                                            <Pencil size={18} />
                                        </button>
                                        <button className="delete-button" onClick={() => handleDelete(student)} title="Delete Student">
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

export default AdminStudents;