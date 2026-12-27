import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, GraduationCap, Mail, Hash, Lock } from "lucide-react";
import api from "../services/api";
import logo from "../assets/logo.png";
import "../styles/Login.css";

function Login() {
    const navigate = useNavigate();

    const [role, setRole] = useState("admin");
    const [email, setEmail] = useState("");
    const [rollNumber, setRollNumber] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const changeRole = (newRole) => {
        setRole(newRole);
        setError("");
        setPassword("");
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            let response;

            if (role === "admin") {
                response = await api.post("/auth/login", { email, password });
            } else {
                response = await api.post("/students/login", { rollNumber, password });
            }

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("role", role);
            localStorage.setItem(
                "user",
                JSON.stringify(response.data.admin || response.data.student)
            );

            if (role === "admin") {
                navigate("/admin/dashboard");
            } else {
                navigate("/student/dashboard");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Login nahi ho saka, backend check karen"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-left">
                <img src={logo} alt="Eurekains Inn Coaching System" />
                <h1>Eurekains Inn</h1>
                <p>Coaching System - Online Exam Portal</p>

                <div className="login-features">
                    <span>Online Exams</span>
                    <span>Instant Result</span>
                    <span>Class Wise Tests</span>
                </div>
            </div>

            <div className="login-right">
                <form className="login-card" onSubmit={handleLogin}>
                    <h2>Welcome Back</h2>
                    <p className="subtitle">
                        {role === "admin"
                            ? "Enter Your Admin Acount Number"
                            : "Enter Your Student Roll Number"}
                    </p>

                    <div className="login-tabs">
                        <button
                            type="button"
                            className={role === "admin" ? "active" : ""}
                            onClick={() => changeRole("admin")}
                        >
                            <ShieldCheck size={18} /> Admin
                        </button>
                        <button
                            type="button"
                            className={role === "student" ? "active" : ""}
                            onClick={() => changeRole("student")}
                        >
                            <GraduationCap size={18} /> Student
                        </button>
                    </div>

                    {error && <div className="login-error">{error}</div>}

                    {role === "admin" ? (
                        <div className="login-field">
                            <label>Email Address</label>
                            <div className="login-input">
                                <Mail size={19} />
                                <input
                                    type="email"
                                    placeholder="admin@eurekains.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="login-field">
                            <label>Roll Number</label>
                            <div className="login-input">
                                <Hash size={19} />
                                <input
                                    type="text"
                                    placeholder="001"
                                    value={rollNumber}
                                    onChange={(e) => setRollNumber(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                    )}

                    <div className="login-field">
                        <label>Password</label>
                        <div className="login-input">
                            <Lock size={19} />
                            <input
                                type="password"
                                placeholder="Enter Your Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button className="login-button" disabled={loading}>
                        {loading ? "Login on working..." : "Login"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Login;