import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import api from "../services/api";
import "../styles/AdminPages.css";

function AdminStudents() {
    const [students, setStudents] = useState([]);
    const [classes, setClasses] = useState([]);
    const [showForm, setShowForm] = useState(false);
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

    const handleAddStudent = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            await api.post("/students", form);
            setSuccess("Student added successfully.");
            setShowForm(false);
            setForm({
                name: "",
                rollNumber: "",
                email: "",
                password: "",
                phone: "",
                className: classes[0]?.name || "",
            });
            loadStudents();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to add student.");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (student) => {
        const confirmDelete = window.confirm(
            `Kya aap ${student.name} Are you sure you want to delete?`
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/students/${student._id}`);
            setSuccess("Student delete Succesfully");
            loadStudents();
        } catch (err) {
            setError(err.response?.data?.message || "Failed To delete Student");
        }
    };

    return (
        <div>
            <div className="page-top">
                <div>
                    <h1>Students</h1>
                    <p>Total {students.length} students available.</p>
                </div>
                <button className="primary-button" onClick={() => setShowForm(!showForm)}>
                    <Plus size={19} /> Add Student
                </button>
            </div>

            {error && <div className="page-error">{error}</div>}
            {success && <div className="page-success">{success}</div>}

            {showForm && (
                <form className="form-card" onSubmit={handleAddStudent}>
                    <h2>Add New Student</h2>

                    <div className="form-grid">
                        <div className="form-field">
                            <label>Student Name</label>
                            <input name="name" value={form.name} onChange={handleChange} placeholder="Enter Stuednt Name" required />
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
                            <label>Password</label>
                            <input type="text" name="password" value={form.password} onChange={handleChange} placeholder="student123" required />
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
                            {loading ? "Adding..." : "Save Student"}
                        </button>
                        <button type="button" className="cancel-button" onClick={() => setShowForm(false)}>
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            <div className="table-card">
                {students.length === 0 ? (
                    <p className="empty-text">No student available yet..</p>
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
                                        <button className="delete-button" onClick={() => handleDelete(student)}>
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