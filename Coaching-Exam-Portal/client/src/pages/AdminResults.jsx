import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import api from "../services/api";
import "../styles/AdminPages.css";

function AdminResults() {
    const [results, setResults] = useState([]);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadResults = async () => {
        try {
            const response = await api.get("/results");
            setResults(response.data.results || []);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load results.");
        }
    };

    useEffect(() => {
        loadResults();
    }, []);

    const handleDelete = async (result) => {
        const confirmDelete = window.confirm(
            `Kya aap ${result.studentId?.name} Are you sure you want to delete this student's result? After this, the student will be able to attempt the exam again.`
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/results/${result._id}`);
            setSuccess("Result deleted successfully, student can attempt the exam again.");
            loadResults();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete result.");
        }
    };

    const passedCount = results.filter((result) => result.isPassed).length;
    const failedCount = results.length - passedCount;

    return (
        <div>
            <div className="page-top">
                <div>
                    <h1>Results</h1>
                    <p>
                        Total {results.length} result, {passedCount} Pass, {failedCount} Fail.
                    </p>
                </div>
            </div>

            {error && <div className="page-error">{error}</div>}
            {success && <div className="page-success">{success}</div>}

            <div className="table-card">
                {results.length === 0 ? (
                    <p className="empty-text">No student has attempted an exam yet..</p>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Roll No</th>
                                <th>Class</th>
                                <th>Exam</th>
                                <th>Subject</th>
                                <th>Marks</th>
                                <th>Percentage</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {results.map((result) => (
                                <tr key={result._id}>
                                    <td><strong>{result.studentId?.name || "-"}</strong></td>
                                    <td>{result.studentId?.rollNumber || "-"}</td>
                                    <td>{result.studentId?.className || "-"}</td>
                                    <td>{result.examId?.title || "-"}</td>
                                    <td>{result.examId?.subjectId?.name || "-"}</td>
                                    <td>
                                        <strong>{result.obtainedMarks}</strong> / {result.totalMarks}
                                    </td>
                                    <td>{result.percentage}%</td>
                                    <td>
                                        <span className={result.isPassed ? "badge badge-green" : "badge badge-red"}>
                                            {result.isPassed ? "Pass" : "Fail"}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            className="delete-button"
                                            onClick={() => handleDelete(result)}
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

export default AdminResults;