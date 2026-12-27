import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Trophy, LogOut } from "lucide-react";
import logo from "../assets/logo.png";
import "../styles/Dashboard.css";

function StudentLayout() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <div className="dashboard-layout">
            <aside className="sidebar">
                <div className="sidebar-logo">
                    <img src={logo} alt="Eurekains Inn" />
                    <div>
                        <h2>Eurekains Inn</h2>
                        <p>Coaching System</p>
                    </div>
                </div>

                <nav className="sidebar-menu">
                    <NavLink to="/student/dashboard">
                        <LayoutDashboard size={20} /> My Exams
                    </NavLink>
                    <NavLink to="/student/results">
                        <Trophy size={20} /> My Results
                    </NavLink>
                </nav>

                <div style={{ marginTop: "auto" }}>
                    <p style={{ color: "#f3d7de", marginBottom: "13px", lineHeight: "1.55" }}>
                        <strong style={{ color: "white" }}>{user.name}</strong>
                        <br />
                        Roll No: {user.rollNumber}
                        <br />
                        {user.className}
                    </p>
                    <button className="logout-button" onClick={handleLogout} style={{ width: "100%" }}>
                        <LogOut size={19} /> Logout
                    </button>
                </div>
            </aside>

            <main className="dashboard-main">
                <Outlet />
            </main>
        </div>
    );
}

export default StudentLayout;