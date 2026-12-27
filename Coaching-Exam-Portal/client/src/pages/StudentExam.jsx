import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Send, Trophy } from "lucide-react";
import api from "../services/api";
import "../styles/AdminPages.css";
import "../styles/Student.css";

function StudentExam() {
    const { examId } = useParams();
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const [exam, setExam] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(null);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const submittedRef = useRef(false);

    useEffect(() => {
        const loadExam = async () => {
            try {
                const response = await api.get(`/exams/student/${examId}/questions`);
                setExam(response.data.exam);
                setQuestions(response.data.questions || []);
                setTimeLeft(response.data.exam.duration * 60);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to load exam.");
            }
        };

        loadExam();
    }, [examId]);

    const submitExam = async () => {
        if (submittedRef.current) return;
        submittedRef.current = true;
        setSubmitting(true);
        setError("");

        const answerList = Object.entries(answers).map(([questionId, selectedOption]) => ({
            questionId,
            selectedOption,
        }));

        if (answerList.length === 0) {
            answerList.push({
                questionId: questions[0]?._id,
                selectedOption: -1,
            });
        }

        try {
            const response = await api.post("/results/submit", {
                examId,
                answers: answerList,
            });

            setResult(response.data.result);
        } catch (err) {
            submittedRef.current = false;
            setError(err.response?.data?.message || "Failed to submit exam.");
        } finally {
            setSubmitting(false);
        }
    };

    useEffect(() => {
        if (timeLeft === null || result) return;

        if (timeLeft <= 0) {
            submitExam();
            return;
        }

        const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
        return () => clearTimeout(timer);
    }, [timeLeft, result]);

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
    };

    const handleSubmitClick = () => {
        const answeredCount = Object.keys(answers).length;

        const confirmSubmit = window.confirm(
            `Aap ne ${questions.length} me se ${answeredCount} questions. Do you want to submit the exam?`
        );

        if (confirmSubmit) {
            submitExam();
        }
    };

    if (result) {
        return (
            <div className="exam-page">
                <div className="final-result">
                    <Trophy size={58} color="#7a0c24" />
                    <h1>{result.isPassed ? "Mubarak Ho, Pass!" : "Exam Submit Ho Gaya"}</h1>
                    <p style={{ color: "#777", lineHeight: "1.7" }}>
                        <strong style={{ color: "#1a1a1a", fontSize: "19px" }}>{user.name}</strong>
                        <br />
                        Roll No: {user.rollNumber} - {user.className}
                        <br />
                        {exam?.title}
                    </p>

                    <div className="final-marks">
                        {result.obtainedMarks} / {result.totalMarks}
                    </div>

                    <p style={{ color: "#555", marginBottom: "28px" }}>
                        Percentage: <strong>{result.percentage}%</strong>
                        <br />
                        Status:{" "}
                        <strong style={{ color: result.isPassed ? "#137333" : "#b3261e" }}>
                            {result.isPassed ? "Pass" : "Fail"}
                        </strong>
                    </p>

                    <button
                        className="start-exam-button"
                        onClick={() => navigate("/student/dashboard")}
                    >
                        Back to My Exams
                    </button>
                </div>
            </div>
        );
    }

    if (error && !exam) {
        return (
            <div className="exam-page">
                <div className="final-result">
                    <h1>Exam Could Not Be Opened</h1>
                    <p style={{ color: "#777", marginBottom: "25px" }}>{error}</p>
                    <button
                        className="start-exam-button"
                        onClick={() => navigate("/student/dashboard")}
                    >
                        Back to My Exams
                    </button>
                </div>
            </div>
        );
    }

    if (!exam || questions.length === 0) {
        return (
            <div className="exam-page">
                <p className="empty-text">Loading exam...</p>
            </div>
        );
    }

    const question = questions[currentQuestion];

    return (
        <div className="exam-page">
            <div className="exam-header">
                <div>
                    <h1>{exam.title}</h1>
                    <p>
                        {exam.subjectId?.name} - {exam.classId?.name} - Total {exam.totalMarks} Marks
                    </p>
                </div>

                <div className={timeLeft <= 60 ? "timer-box timer-danger" : "timer-box"}>
                    <strong>{formatTime(timeLeft)}</strong>
                    <span>Time Remaining</span>
                </div>
            </div>

            {error && (
                <div className="page-error" style={{ maxWidth: "980px", margin: "0 auto 18px" }}>
                    {error}
                </div>
            )}

            <div className="exam-question-card">
                <p className="question-count">
                    Question {currentQuestion + 1} of {questions.length} - {question.marks} Marks
                </p>

                <h2>{question.questionText}</h2>

                <div className="answer-options">
                    {question.options.map((option, optionIndex) => (
                        <button
                            key={optionIndex}
                            className={
                                answers[question._id] === optionIndex
                                    ? "answer-option selected"
                                    : "answer-option"
                            }
                            onClick={() =>
                                setAnswers({ ...answers, [question._id]: optionIndex })
                            }
                        >
                            <span className="option-letter">
                                {String.fromCharCode(65 + optionIndex)}
                            </span>
                            {option}
                        </button>
                    ))}
                </div>

                <div className="exam-buttons">
                    <button
                        className="cancel-button"
                        disabled={currentQuestion === 0}
                        onClick={() => setCurrentQuestion(currentQuestion - 1)}
                    >
                        <ArrowLeft size={18} /> Previous
                    </button>

                    {currentQuestion < questions.length - 1 ? (
                        <button
                            className="primary-button"
                            onClick={() => setCurrentQuestion(currentQuestion + 1)}
                        >
                            Next <ArrowRight size={18} />
                        </button>
                    ) : (
                        <button
                            className="primary-button"
                            disabled={submitting}
                            onClick={handleSubmitClick}
                        >
                            <Send size={18} />
                            {submitting ? "Submitting..." : "Submit Exam"}
                        </button>
                    )}
                </div>

                <div className="question-numbers">
                    {questions.map((item, index) => (
                        <button
                            key={item._id}
                            className={`question-number ${
                                answers[item._id] !== undefined ? "answered" : ""
                            } ${index === currentQuestion ? "current" : ""}`}
                            onClick={() => setCurrentQuestion(index)}
                        >
                            {index + 1}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default StudentExam;