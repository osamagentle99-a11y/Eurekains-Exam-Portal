import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    GraduationCap,
    School,
    BookOpen,
    FileQuestion,
    Trophy,
    LogOut,
} from "lucide-react";
import logo from "../assets/logo.png";
import "../styles/Dashboard.css";

function AdminLayout() {
    const navigate = useNavigate();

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
                    <NavLink to="/admin/dashboard">
                        <LayoutDashboard size={20} /> Dashboard
                    </NavLink>
                    <NavLink to="/admin/students">
                        <GraduationCap size={20} /> Students
                    </NavLink>
                    <NavLink to="/admin/classes">
                        <School size={20} /> Classes
                    </NavLink>
                    <NavLink to="/admin/subjects">
                        <BookOpen size={20} /> Subjects
                    </NavLink>
                    <NavLink to="/admin/exams">
                        <FileQuestion size={20} /> Exams
                    </NavLink>
                    <NavLink to="/admin/results">
                        <Trophy size={20} /> Results
                    </NavLink>
                </nav>

                <button className="logout-button" onClick={handleLogout}>
                    <LogOut size={19} /> Logout
                </button>
            </aside>

            <main className="dashboard-main">
                <Outlet />
            </main>
        </div>
    );
}

export default AdminLayout;