import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PlayCircle } from "lucide-react";
import api from "../services/api";
import "../styles/AdminPages.css";
import "../styles/Student.css";

function StudentDashboard() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const [exams, setExams] = useState([]);
    const [results, setResults] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadData = async () => {
            try {
                const [examResponse, resultResponse] = await Promise.all([
                    api.get("/exams/student/list"),
                    api.get("/results/student/my-results"),
                ]);

                setExams(examResponse.data.exams || []);
                setResults(resultResponse.data.results || []);
            } catch (err) {
                setError(err.response?.data?.message || "Exams load nahi hue");
            }
        };

        loadData();
    }, []);

    const getResult = (examId) =>
        results.find((result) => result.examId?._id === examId);

    return (
        <div>
            <div className="student-welcome">
                <h1>Assalamualaikum, {user.name}</h1>
                <p>
                    {user.className} - Roll Number {user.rollNumber}. Your exams are given below.
                </p>
            </div>

            {error && <div className="page-error" style={{ marginTop: "22px" }}>{error}</div>}

            {exams.length === 0 ? (
                <div className="table-card" style={{ marginTop: "24px" }}>
                    <p className="empty-text">No exam has been published for your class yet.</p>
                </div>
            ) : (
                <div className="exam-grid">
                    {exams.map((exam) => {
                        const result = getResult(exam._id);

                        return (
                            <div className="exam-card" key={exam._id}>
                                <div className="exam-card-top">
                                    <span className="badge">{exam.subjectId?.name}</span>
                                    <span className="badge">{exam.classId?.name}</span>
                                </div>

                                <p style={{ color: "#7a0c24", fontWeight: "bold", marginBottom: "7px" }}>
                                    {user.name} - Roll No {user.rollNumber}
                                </p>

                                <h2>{exam.title}</h2>
                                <p className="instructions">
                                    {exam.instructions || "All questions are compulsory.."}
                                </p>

                                <div className="exam-info">
                                    <div>
                                        <strong>{exam.totalMarks}</strong>
                                        <span>Total Marks</span>
                                    </div>
                                    <div>
                                        <strong>{exam.passingMarks}</strong>
                                        <span>Passing</span>
                                    </div>
                                    <div>
                                        <strong>{exam.duration}</strong>
                                        <span>Minutes</span>
                                    </div>
                                </div>

                                {result ? (
                                    <div className={result.isPassed ? "result-box result-pass" : "result-box result-fail"}>
                                        {user.name} Exam attempted
                                        <br />
                                        {result.obtainedMarks} / {result.totalMarks} - {result.percentage}%
                                        <br />
                                        {result.isPassed ? "Pass" : "Fail"}
                                    </div>
                                ) : (
                                    <button
                                        className="start-exam-button"
                                        onClick={() => navigate(`/student/exam/${exam._id}`)}
                                    >
                                        <PlayCircle size={21} /> Start Exam
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default StudentDashboard;