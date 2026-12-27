import { useEffect, useState } from "react";
import { GraduationCap, School, BookOpen, FileQuestion, Trophy } from "lucide-react";
import api from "../services/api";

function AdminDashboard() {
    const [stats, setStats] = useState({
        students: 0,
        classes: 0,
        subjects: 0,
        exams: 0,
        results: 0,
    });

    useEffect(() => {
        const loadStats = async () => {
            const requests = await Promise.allSettled([
                api.get("/students"),
                api.get("/classes"),
                api.get("/subjects"),
                api.get("/exams"),
                api.get("/results"),
            ]);

            const getCount = (result) =>
                result.status === "fulfilled" ? result.value.data.count || 0 : 0;

            setStats({
                students: getCount(requests[0]),
                classes: getCount(requests[1]),
                subjects: getCount(requests[2]),
                exams: getCount(requests[3]),
                results: getCount(requests[4]),
            });
        };

        loadStats();
    }, []);

    const cards = [
        { title: "Total Students", value: stats.students, icon: <GraduationCap size={28} /> },
        { title: "Total Classes", value: stats.classes, icon: <School size={28} /> },
        { title: "Total Subjects", value: stats.subjects, icon: <BookOpen size={28} /> },
        { title: "Total Exams", value: stats.exams, icon: <FileQuestion size={28} /> },
        { title: "Total Results", value: stats.results, icon: <Trophy size={28} /> },
    ];

    return (
        <div>
            <div className="dashboard-header">
                <h1>Admin Dashboard</h1>
                <p>Complete record of Eurekains Inn Coaching System is available here.</p>
            </div>

            <div className="stats-grid">
                {cards.map((card) => (
                    <div className="stat-card" key={card.title}>
                        <div className="stat-icon">{card.icon}</div>
                        <div>
                            <h3>{card.value}</h3>
                            <p>{card.title}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="dashboard-panel">
                <h2>Welcome to Eurekains Inn</h2>
                <p>
                    Manage Students, Classes, Subjects and Exams from the left menu.
                    When a student submits an exam, the result will automatically
                    appear here in Results.
                </p>
            </div>
        </div>
    );
}

export default AdminDashboard;