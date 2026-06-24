

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    BookOpen,
    Calendar,
    FileText,
    User,
    LogOut,
    School,
    ClipboardList,
    Camera,
    AlertTriangle
} from "lucide-react";

export default function StudentDashboard() {
    const navigate = useNavigate();
    const [studentName, setStudentName] = useState("");
    const [studentId, setStudentId] = useState("");
    const [studentData, setStudentData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const userType = localStorage.getItem("userType");
        const email = localStorage.getItem("userEmail");

        if (userType !== "student") {
            navigate("/signin");
            return;
        }
        setStudentName(localStorage.getItem("username") || "Student");
        setStudentId(localStorage.getItem("studentId") || "");

        // Fetch student details to check face registration status
        const fetchStudentStatus = async () => {
            try {
                const response = await fetch(`http://127.0.0.1:5001/api/students?user_email=${encodeURIComponent(email || "")}`, {
                    headers: {
                        "X-User-Email": email || "",
                        "X-User-Type": userType
                    }
                });
                const data = await response.json();
                if (data.success && data.students && data.students.length > 0) {
                    setStudentData(data.students[0]);
                }
            } catch (error) {
                console.error("Error fetching student status:", error);
            } finally {
                setLoading(false);
            }
        };

        if (email) {
            fetchStudentStatus();
        } else {
            setLoading(false);
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.clear();
        navigate("/signin");
    };

    const menuItems = [
        {
            title: "View Attendance",
            description: "Check your daily attendance records",
            icon: <ClipboardList className="w-8 h-8 text-blue-600" />,
            link: "/student/view-attendance",
            color: "bg-blue-50"
        },
        {
            title: "My Subjects",
            description: "View enrolled subjects and course details",
            icon: <BookOpen className="w-8 h-8 text-purple-600" />,
            link: "/student/subjects",
            color: "bg-purple-50"
        },
        {
            title: "Class Timetable",
            description: "Weekly schedule and class timings",
            icon: <Calendar className="w-8 h-8 text-emerald-600" />,
            link: "/student/timetable",
            color: "bg-emerald-50"
        },
        {
            title: "Notes & Materials",
            description: "Download study materials shared by teachers",
            icon: <FileText className="w-8 h-8 text-amber-600" />,
            link: "/student/notes",
            color: "bg-amber-50"
        }
    ];

    return (
        <div className="min-h-screen flex flex-col bg-cover bg-center bg-fixed" style={{ backgroundImage: "url('/rural-school-bg.png')" }}>
            {/* Navbar */}
            <nav className="bg-white border-b px-6 py-4 flex justify-between items-center shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="bg-emerald-100 p-2 rounded-lg">
                        <School className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-800">Student Portal</h1>
                        <p className="text-xs text-slate-500">Welcome, {studentName} ({studentId})</p>
                    </div>
                </div>

                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-slate-500 hover:text-red-500 transition-colors"
                >
                    <LogOut className="w-5 h-5" />
                    <span className="hidden md:inline">Sign Out</span>
                </button>
            </nav>


            <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
                {/* Face Registration Alert Banner */}
                {!loading && studentData && !studentData.face_registered && (
                    <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-xl shadow-sm flex items-start gap-4 animate-fade-in-down">
                        <div className="bg-amber-100 p-2 rounded-lg shrink-0">
                            <AlertTriangle className="w-6 h-6 text-amber-600" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-bold text-amber-800 mb-1">Action Required: Register Your Face</h3>
                            <p className="text-amber-700 mb-3">
                                You have not registered your face for the attendance system yet. Please complete this step to ensure your attendance is marked correctly.
                            </p>
                            <button
                                onClick={() => navigate("/student/updatedetails")}
                                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold shadow-md transition-all flex items-center gap-2"
                            >
                                <Camera className="w-4 h-4" />
                                Register Face Now
                            </button>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8 mt-2">
                    {/* New Profile & Face Card */}
                    <button
                        onClick={() => navigate("/student/updatedetails")}
                        className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg transition-all text-left flex items-start gap-6 group relative overflow-hidden"
                    >
                        <div className={`p-4 rounded-xl bg-blue-50 group-hover:scale-110 transition-transform`}>
                            <User className="w-8 h-8 text-blue-600" />
                        </div>
                        <div className="z-10">
                            <h3 className="text-xl font-bold text-slate-800 mb-2">My Profile & Face</h3>
                            <p className="text-slate-500">Update personal details and manage face registration</p>
                        </div>
                        {studentData && !studentData.face_registered && (
                            <div className="absolute top-4 right-4">
                                <span className="flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                                </span>
                            </div>
                        )}
                    </button>

                    {menuItems.map((item, index) => (
                        <button
                            key={index}
                            onClick={() => navigate(item.link)}
                            className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg transition-all text-left flex items-start gap-6 group"
                        >
                            <div className={`p-4 rounded-xl ${item.color} group-hover:scale-110 transition-transform`}>
                                {item.icon}
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 mb-2">{item.title}</h3>
                                <p className="text-slate-500">{item.description}</p>
                            </div>
                        </button>
                    ))}
                </div>
            </main>
        </div>
    );
}
