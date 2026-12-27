import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/AdminPages.css";
import "../styles/Student.css";

function StudentResults() {
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const [results, setResults] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadResults = async () => {
            try {
                const response = await api.get("/results/student/my-results");
                setResults(response.data.results || []);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to load results.");
            }
        };

        loadResults();
    }, []);

    const passedCount = results.filter((result) => result.isPassed).length;
    const failedCount = results.length - passedCount;

    return (
        <div>
            <div className="student-welcome">
                <h1>{user.name} - My Results</h1>
                <p>
                    Roll No: {user.rollNumber} - {user.className}
                    <br />
                    Total {results.length} exams attempted, {passedCount} Pass, {failedCount} Fail.
                </p>
            </div>

            {error && (
                <div className="page-error" style={{ marginTop: "22px" }}>
                    {error}
                </div>
            )}

            <div className="table-card" style={{ marginTop: "24px" }}>
                {results.length === 0 ? (
                    <p className="empty-text">You have not attempted any exam yet.</p>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Exam</th>
                                <th>Subject</th>
                                <th>Class</th>
                                <th>Marks</th>
                                <th>Percentage</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {results.map((result) => (
                                <tr key={result._id}>
                                    <td>
                                        <strong>{user.name}</strong>
                                        <br />
                                        <span style={{ color: "#888", fontSize: "13px" }}>
                                            Roll No: {user.rollNumber}
                                        </span>
                                    </td>
                                    <td><strong>{result.examId?.title || "-"}</strong></td>
                                    <td>{result.examId?.subjectId?.name || "-"}</td>
                                    <td>{result.examId?.classId?.name || "-"}</td>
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
                                        {new Date(result.createdAt).toLocaleDateString("en-GB")}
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

export default StudentResults;