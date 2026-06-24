

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Users,
    UserPlus,
    BookOpen,
    LogOut,
    BarChart3,

    School,
    Briefcase,
    Trash2,
    Calendar
} from "lucide-react";

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("overview");
    const [stats, setStats] = useState({ students: 0, teachers: 0 });
    const [teachers, setTeachers] = useState<any[]>([]);

    // Create Teacher Form
    const [teacherForm, setTeacherForm] = useState({
        username: "",
        email: "",
        password: "",
        employeeId: "",
        department: "Class 1", // Changed default to Class 1
        schoolId: ""
    });

    // Assign Subject Form
    const [assignSubject, setAssignSubject] = useState({
        teacherEmail: "",
        subjectName: ""
    });

    const [status, setStatus] = useState("");



    // Enroll Student Form (for School Admin)
    const [enrollForm, setEnrollForm] = useState({
        studentId: "",
        subjectName: "",
        teacherEmail: ""
    });

    // Class Allocation Form
    const [allocationForm, setAllocationForm] = useState({
        className: "10",
        division: "A",
        subject: "",
        teacherEmail: ""
    });
    const [allocations, setAllocations] = useState<any[]>([]);

    // Timetable State
    const [timetableForm, setTimetableForm] = useState({
        className: "Class 10",
        division: "A"
    });
    const [periodForm, setPeriodForm] = useState({
        day: "Monday",
        period: 1,
        subject: "",
        teacher: ""
    });
    const [workingSchedule, setWorkingSchedule] = useState<any>({
        Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [], Saturday: []
    });

    const handleAddPeriod = () => {
        if (!periodForm.subject || !periodForm.teacher) {
            setStatus("Subject and Teacher are required for a period");
            return;
        }
        setWorkingSchedule((prev: any) => {
            const daySchedule = prev[periodForm.day] || [];
            // Remove existing period if any
            const filtered = daySchedule.filter((p: any) => p.period !== periodForm.period);
            // Add new
            const newPeriod = {
                period: periodForm.period,
                subject: periodForm.subject,
                teacher: periodForm.teacher,
                time: "09:00 - 10:00" // Placeholder
            };
            // Sort by period
            const updated = [...filtered, newPeriod].sort((a, b) => a.period - b.period);
            return { ...prev, [periodForm.day]: updated };
        });
    };

    const handleSaveTimetable = async () => {
        setStatus("Saving Timetable...");
        try {
            const payload = {
                department: timetableForm.className,
                division: timetableForm.division,
                schedule: workingSchedule
            };
            const res = await fetch("http://localhost:5001/api/admin/create-timetable", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.success) {
                setStatus("Timetable Saved Successfully!");
            } else {
                setStatus("Error: " + data.error);
            }
        } catch (e) { setStatus("Failed to save timetable"); }
    };

    const fetchTimetableForEdit = async () => {
        setStatus("Loading Timetable...");
        try {
            const res = await fetch(`http://localhost:5001/api/admin/timetable?department=${encodeURIComponent(timetableForm.className)}&division=${encodeURIComponent(timetableForm.division)}`);
            const data = await res.json();
            if (data.success && data.timetable) {
                setWorkingSchedule(data.timetable.schedule || {
                    Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [], Saturday: []
                });
                setStatus("Timetable Loaded");
            } else {
                // Reset if not found
                setWorkingSchedule({
                    Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [], Saturday: []
                });
                setStatus("No existing timetable found. Create new.");
            }
        } catch (e) { console.error(e); setStatus("Failed to load"); }
    };


    useEffect(() => {
        // Verify Admin Access
        const userType = localStorage.getItem("userType");
        if (userType !== "admin") {
            navigate("/signin");
            return;
        }

        const initDashboard = async () => {
            // Get Role and School Info from localStorage (stored during login)
            let sid = localStorage.getItem("schoolId");

            // Fetch schools to validate context
            try {
                const res = await fetch("http://localhost:5001/api/admin/schools");
                const data = await res.json();

                if (data.success && data.schools.length > 0) {
                    // Check if current sid is valid
                    const isValid = sid && data.schools.find((s: any) => s._id === sid);

                    if (!isValid) {
                        // Default to first school if invalid or missing
                        sid = data.schools[0]._id;
                        console.log("Super Admin/Context Update: Defaulting to school", data.schools[0].name);
                        localStorage.setItem("schoolId", sid);
                    }
                }
            } catch (e) {
                console.error("Failed to fetch schools for default context", e);
            }

            // Fallback for types
            const finalSid = sid || "";

            fetchStats(finalSid);
            fetchTeachers(finalSid);
            fetchStudents(finalSid);
            fetchAllocations(finalSid);
        };

        initDashboard();
    }, []);



    const handleEnrollStudent = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus("Enrolling Student...");
        try {
            const res = await fetch("http://localhost:5001/api/admin/enroll-student", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(enrollForm)
            });
            const data = await res.json();
            if (data.success) {
                setStatus("Student Enrolled!");
                setEnrollForm({ studentId: "", subjectName: "", teacherEmail: "" });
            } else {
                setStatus("Error: " + data.error);
            }
        } catch (e) { setStatus("Failed"); }
    };

    const fetchStats = async (sid?: string) => {
        try {
            let url = "http://localhost:5001/api/admin/stats";
            if (sid) url += `?schoolId=${sid}`;
            const res = await fetch(url);
            const data = await res.json();
            if (data.success) setStats(data.stats);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchTeachers = async (sid?: string) => {
        try {
            let url = "http://localhost:5001/api/admin/teachers";
            if (sid) url += `?schoolId=${sid}`;
            const res = await fetch(url);
            const data = await res.json();
            if (data.success) setTeachers(data.teachers);
        } catch (err) {
            console.error(err);
        }
    };

    // New: Fetch Students for Admin
    const [allStudents, setAllStudents] = useState<any[]>([]);
    const fetchStudents = async (sid?: string) => {
        try {
            console.log("Fetching students with School ID:", sid);
            let url = "http://localhost:5001/api/admin/students";
            if (sid) url += `?schoolId=${sid}`;

            const res = await fetch(url);
            const data = await res.json();
            console.log("Students API Response:", data);

            if (data.success) {
                setAllStudents(data.students);
            } else {
                console.error("Failed to fetch students:", data.error);
            }
        } catch (err) {
            console.error("Fetch error:", err);
        }
    };

    const fetchAllocations = async (sid?: string) => {
        try {
            let url = "http://localhost:5001/api/admin/allocations";
            if (sid) url += `?schoolId=${sid}`;
            const res = await fetch(url);
            const data = await res.json();
            if (data.success) setAllocations(data.allocations);
        } catch (err) { console.error(err); }
    };

    const handleAllocateClassSubject = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus("Allocating Subject...");
        const sid = localStorage.getItem("schoolId") || "";
        console.log("Submitting Allocation:", { ...allocationForm, schoolId: sid }); // Debug log

        try {
            const res = await fetch("http://localhost:5001/api/admin/allocate-class-subject", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...allocationForm, schoolId: sid })
            });
            const data = await res.json();
            if (data.success) {
                setStatus("Allocation Successful!");
                fetchAllocations(sid);
                setAllocationForm({ ...allocationForm, subject: "" }); // Reset subject but keep class info
            } else {
                setStatus("Error: " + data.error);
            }
        } catch (err) { setStatus("Failed to connect"); }
    };

    const handleCreateTeacher = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus("Creating teacher...");
        try {
            const res = await fetch("http://localhost:5001/api/admin/create-teacher", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(teacherForm)
            });
            const data = await res.json();
            if (data.success) {
                setStatus("Teacher created successfully!");
                setTeacherForm({ username: "", email: "", password: "", employeeId: "", department: "Class 1", schoolId: "" });
                fetchTeachers();
            } else {
                setStatus("Error: " + data.error);
            }
        } catch (err) {
            setStatus("Failed to connect");
        }
    };

    const handleAssignSubject = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus("Assigning subject...");
        try {
            const res = await fetch("http://localhost:5001/api/admin/assign-subject", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(assignSubject)
            });
            const data = await res.json();
            if (data.success) {
                setStatus(data.message);
                setAssignSubject({ teacherEmail: "", subjectName: "" });
                fetchTeachers(); // Refresh list to see updates if we display them
            } else {
                setStatus("Error: " + data.error);
            }
        } catch (err) {
            setStatus("Failed to connect");
        }
    };

    const handleDeleteTeacher = async (id: string) => {
        if (!confirm("Are you sure you want to delete this teacher?")) return;
        const sid = localStorage.getItem("schoolId") || "";
        try {
            const res = await fetch(`http://localhost:5001/api/admin/teachers/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setStatus("Teacher deleted successfully");
                fetchTeachers(sid);
            } else {
                setStatus("Failed to delete teacher");
            }
        } catch (e) {
            console.error(e);
            setStatus("Error deleting teacher");
        }
    };

    const handleDeleteStudent = async (id: string) => {
        if (!confirm("Are you sure you want to delete this student?")) return;
        const sid = localStorage.getItem("schoolId") || "";
        try {
            const res = await fetch(`http://localhost:5001/api/admin/students/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setStatus("Student deleted successfully");
                fetchStudents(sid);
            } else {
                setStatus("Failed to delete student");
            }
        } catch (e) {
            console.error(e);
            setStatus("Error deleting student");
        }
    };

    // Auto-refresh data when tabs change
    useEffect(() => {
        const sid = localStorage.getItem("schoolId") || "";
        if (activeTab === "students") fetchStudents(sid);
        if (activeTab === "teachers") fetchTeachers(sid);
        if (activeTab === "subjects") {
            fetchTeachers(sid);
            fetchAllocations(sid);
        }
    }, [activeTab]);

    const handleLogout = () => {
        localStorage.clear();
        navigate("/signin");
    };

    return (
        <div className="min-h-screen flex bg-cover bg-center bg-fixed" style={{ backgroundImage: "url('/rural-school-bg.png')" }}>
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 text-white p-6 hidden md:block">
                <div className="flex items-center gap-2 mb-10">
                    <div className="p-2 bg-blue-600 rounded-lg">
                        <School className="w-6 h-6" />
                    </div>
                    <span className="text-xl font-bold">Admin Panel</span>
                </div>

                <nav className="space-y-4">
                    <button
                        onClick={() => setActiveTab("overview")}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === "overview" ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800"
                            }`}
                    >
                        <BarChart3 className="w-5 h-5" />
                        Overview
                    </button>

                    <button
                        onClick={() => setActiveTab("teachers")}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === "teachers" ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800"
                            }`}
                    >
                        <Users className="w-5 h-5" />
                        Manage Teachers
                    </button>

                    <button
                        onClick={() => setActiveTab("students")}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === "students" ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800"
                            }`}
                    >
                        <Users className="w-5 h-5" />
                        Manage Students
                    </button>

                    <button
                        onClick={() => setActiveTab("subjects")}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === "subjects" ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800"
                            }`}
                    >
                        <BookOpen className="w-5 h-5" />
                        Subject Allocation
                    </button>

                    <button
                        onClick={() => setActiveTab("timetable")}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === "timetable" ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800"
                            }`}
                    >
                        <Calendar className="w-5 h-5" />
                        Manage Timetable
                    </button>



                </nav>

                <div className="mt-auto pt-10">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
                    >
                        <LogOut className="w-5 h-5" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-8 overflow-y-auto bg-slate-50/80">
                <div className="max-w-5xl mx-auto">
                    <header className="flex justify-between items-center mb-8">
                        <h1 className="text-2xl font-bold text-slate-800">
                            {activeTab === "overview" ? "Dashboard Overview" :
                                activeTab === "teachers" ? "Teacher Management" :
                                    activeTab === "students" ? "Student Management" :
                                        activeTab === "subjects" ? "Subject Assignment" : "Timetable Management"}
                        </h1>
                        <div className="bg-white p-2 rounded-full shadow-sm border md:hidden">
                            <School className="w-6 h-6 text-blue-600" />
                        </div>
                    </header>

                    {status && (
                        <div className={`mb-6 p-4 rounded-xl ${status.includes("successfully") || status.includes("Assigned")
                            ? "bg-green-100 text-green-800"
                            : status.includes("Error")
                                ? "bg-red-100 text-red-800"
                                : "bg-blue-100 text-blue-800"
                            }`}>
                            {status}
                        </div>
                    )}

                    {/* OVERVIEW TAB */}
                    {activeTab === "overview" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                                <div className="flex justify-between items-center mb-4">
                                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                                        <Users className="w-6 h-6" />
                                    </div>
                                    <span className="text-xs font-semibold bg-green-100 text-green-700 px-2 py-1 rounded-full">Active</span>
                                </div>
                                <h3 className="text-3xl font-bold text-slate-800">{stats.students}</h3>
                                <p className="text-slate-500 text-sm">Total Students</p>
                            </div>

                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                                <div className="flex justify-between items-center mb-4">
                                    <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                                        <Briefcase className="w-6 h-6" />
                                    </div>
                                    <span className="text-xs font-semibold bg-green-100 text-green-700 px-2 py-1 rounded-full">Active</span>
                                </div>
                                <h3 className="text-3xl font-bold text-slate-800">{stats.teachers}</h3>
                                <p className="text-slate-500 text-sm">Total Teachers</p>
                            </div>
                        </div>
                    )}

                    {/* TEACHERS TAB */}
                    {activeTab === "teachers" && (
                        <div className="space-y-8">
                            {/* Create Teacher Form */}
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                                <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                                    <UserPlus className="w-5 h-5 text-blue-600" />
                                    Add New Teacher
                                </h2>
                                <form onSubmit={handleCreateTeacher} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700">Full Name</label>
                                        <input
                                            placeholder="e.g. John Doe"
                                            required
                                            className="w-full p-3 border rounded-xl text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                            value={teacherForm.username}
                                            onChange={e => setTeacherForm({ ...teacherForm, username: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700">Email Address</label>
                                        <input
                                            placeholder="e.g. john@university.edu"
                                            type="email"
                                            required
                                            className="w-full p-3 border rounded-xl text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                            value={teacherForm.email}
                                            onChange={e => setTeacherForm({ ...teacherForm, email: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700">Password</label>
                                        <input
                                            placeholder="Create a secure password"
                                            type="password"
                                            required
                                            className="w-full p-3 border rounded-xl text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                            value={teacherForm.password}
                                            onChange={e => setTeacherForm({ ...teacherForm, password: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700">Employee ID</label>
                                        <input
                                            placeholder="e.g. EMP-2024-001"
                                            required
                                            className="w-full p-3 border rounded-xl text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                            value={teacherForm.employeeId}
                                            onChange={e => setTeacherForm({ ...teacherForm, employeeId: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2 md:col-span-2">
                                        <label className="text-sm font-medium text-slate-700">Class</label>
                                        <select
                                            className="w-full p-3 border border-slate-300 rounded-xl text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                            value={teacherForm.department}
                                            onChange={e => setTeacherForm({ ...teacherForm, department: e.target.value })}
                                        >
                                            {Array.from({ length: 10 }, (_, i) => i + 1).map(num => (
                                                <option key={num} value={`Class ${num}`}>Class {num}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <button
                                        type="submit"
                                        className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 md:col-span-2 font-medium shadow-lg hover:shadow-blue-500/30 transition-all"
                                    >
                                        Create Teacher Account
                                    </button>
                                </form>
                            </div>

                            {/* Teachers List */}
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                                <h2 className="text-lg font-semibold mb-6 text-slate-800">Staff List</h2>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-slate-50 text-slate-500 text-sm">
                                            <tr>
                                                <th className="p-3 text-left">Name</th>
                                                <th className="p-3 text-left">Email</th>
                                                <th className="p-3 text-left">Class</th>
                                                <th className="p-3 text-left">Emp ID</th>
                                                <th className="p-3 text-left">Subjects</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {teachers.map((t: any) => (
                                                <tr key={t._id}>
                                                    <td className="p-3 font-semibold text-slate-900">{t.username}</td>
                                                    <td className="p-3 text-slate-600">{t.email}</td>
                                                    <td className="p-3 text-slate-600">{t.department}</td>
                                                    <td className="p-3 text-slate-600">{t.employeeId}</td>
                                                    <td className="p-3 text-slate-600">
                                                        <div className="flex flex-wrap gap-1">
                                                            {t.assigned_subjects && t.assigned_subjects.map((sub: string) => (
                                                                <span key={sub} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                                                                    {sub}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </td>
                                                    <td className="p-3">
                                                        <button
                                                            onClick={() => handleDeleteTeacher(t._id)}
                                                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                            title="Delete Teacher"
                                                        >
                                                            <Trash2 className="w-5 h-5" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === "subjects" && (
                        <div className="space-y-8">
                            {/* Class Allocation Section */}
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 max-w-4xl">
                                <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                                    <BookOpen className="w-5 h-5 text-purple-600" />
                                    Allocate Subject to Class
                                </h2>
                                <form onSubmit={handleAllocateClassSubject} className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-slate-700">Class</label>
                                        <select
                                            className="w-full p-3 border rounded-xl text-slate-900 bg-white"
                                            value={allocationForm.className}
                                            onChange={e => setAllocationForm({ ...allocationForm, className: e.target.value })}
                                            required
                                        >
                                            <option value="">-- Select Class --</option>
                                            {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                                                <option key={num} value={`${num}`}>
                                                    Class {num}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-slate-700">Division</label>
                                        <input
                                            className="w-full p-3 border rounded-xl text-slate-900"
                                            value={allocationForm.division}
                                            onChange={e => setAllocationForm({ ...allocationForm, division: e.target.value })}
                                            placeholder="e.g. A"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-slate-700">Subject</label>
                                        <select
                                            className="w-full p-3 border rounded-xl text-slate-900 bg-white"
                                            value={allocationForm.subject}
                                            onChange={e => setAllocationForm({ ...allocationForm, subject: e.target.value })}
                                            required
                                        >
                                            <option value="">-- Select Subject --</option>
                                            <option value="Kannada">Kannada</option>
                                            <option value="English">English</option>
                                            <option value="Hindi">Hindi</option>
                                            <option value="Mathematics">Mathematics</option>
                                            <option value="Science">Science</option>
                                            <option value="Social Science">Social Science</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-slate-700">Teacher</label>
                                        <select
                                            className="w-full p-3 border rounded-xl bg-white text-slate-900"
                                            value={allocationForm.teacherEmail}
                                            onChange={e => setAllocationForm({ ...allocationForm, teacherEmail: e.target.value })}
                                            required
                                        >
                                            <option value="">-- Select Teacher --</option>
                                            {teachers.map((t: any) => (
                                                <option key={t._id} value={t.email}>{t.username} ({t.department})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <button
                                        type="submit"
                                        className="md:col-span-2 bg-purple-600 text-white p-3 rounded-xl hover:bg-purple-700 font-medium"
                                    >
                                        Allocate to Class
                                    </button>
                                </form>

                                <h3 className="text-md font-semibold mb-4 text-slate-700">Current Allocations</h3>
                                <div className="overflow-x-auto border rounded-xl">
                                    <table className="w-full">
                                        <thead className="bg-slate-50 text-slate-500 text-sm">
                                            <tr>
                                                <th className="p-3 text-left">Class</th>
                                                <th className="p-3 text-left">Subject</th>
                                                <th className="p-3 text-left">Teacher</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {allocations.map((a: any) => (
                                                <tr key={a._id}>
                                                    <td className="p-3 font-semibold text-slate-900">{a.className} - {a.division}</td>
                                                    <td className="p-3 text-slate-800">{a.subject}</td>
                                                    <td className="p-3 text-slate-600">{a.teacherName}</td>
                                                </tr>
                                            ))}
                                            {allocations.length === 0 && (
                                                <tr>
                                                    <td colSpan={3} className="p-4 text-center text-slate-400">No allocations yet.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Qualification Section (Old "Assign Subject") */}
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 max-w-4xl opacity-75 hover:opacity-100 transition-opacity">
                                <h2 className="text-lg font-semibold mb-6 flex items-center gap-2 text-slate-500">
                                    <BookOpen className="w-5 h-5" />
                                    Teacher Subject Qualification (Global)
                                </h2>
                                <form onSubmit={handleAssignSubject} className="flex gap-4 items-end">
                                    <div className="flex-1">
                                        <label className="block text-xs font-medium mb-1 text-slate-500">Teacher</label>
                                        <select
                                            className="w-full p-2 border rounded-lg bg-white text-sm"
                                            value={assignSubject.teacherEmail}
                                            onChange={e => setAssignSubject({ ...assignSubject, teacherEmail: e.target.value })}
                                        >
                                            <option value="">Select...</option>
                                            {teachers.map((t: any) => (
                                                <option key={t._id} value={t.email}>{t.username}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="flex-1">
                                        <label className="block text-xs font-medium mb-1 text-slate-500">Subject</label>
                                        <input
                                            className="w-full p-2 border rounded-lg text-sm"
                                            value={assignSubject.subjectName}
                                            onChange={e => setAssignSubject({ ...assignSubject, subjectName: e.target.value })}
                                        />
                                    </div>
                                    <button className="bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm hover:bg-slate-300">
                                        Add Tag
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}


                    {/* STUDENTS TAB */}
                    {activeTab === "students" && (
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-lg font-semibold text-slate-800">Registered Students</h2>
                                <div className="flex gap-4">
                                    {/* Search would go here */}
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-slate-50 text-slate-500 text-sm">
                                        <tr>
                                            <th className="p-3 text-left">Name</th>
                                            <th className="p-3 text-left">Student ID</th>
                                            <th className="p-3 text-left">Department</th>
                                            <th className="p-3 text-left">Class/Div</th>
                                            <th className="p-3 text-left">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {allStudents.map((s: any) => (
                                            <tr key={s._id}>
                                                <td className="p-3 font-semibold text-slate-900">{s.studentName}</td>
                                                <td className="p-3 text-slate-600 font-mono text-xs">{s.studentId}</td>
                                                <td className="p-3 text-slate-600">{s.department}</td>
                                                <td className="p-3 text-slate-600">{s.year} {s.division}</td>
                                                <td className="p-3 flex items-center gap-2">
                                                    <button
                                                        onClick={() => handleDeleteStudent(s._id)}
                                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Delete Student"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setEnrollForm(prev => ({ ...prev, studentId: s.studentId }));
                                                            setActiveTab("enroll"); // Switch to enroll tab
                                                        }}
                                                        className="text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full hover:bg-purple-200 font-medium"
                                                    >
                                                        Enroll Subject
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {allStudents.length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="p-4 text-center text-slate-400">No students found.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}



                    {/* ENROLL STUDENT TAB (Action View) */}
                    {activeTab === "enroll" && (
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 max-w-2xl">
                            <div className="flex items-center gap-4 mb-6">
                                <button onClick={() => setActiveTab('students')} className="text-slate-400 hover:text-slate-600">
                                    &larr; Back
                                </button>
                                <h2 className="text-lg font-semibold flex items-center gap-2">
                                    <Users className="w-5 h-5 text-purple-600" />
                                    Enroll Student to Subject
                                </h2>
                            </div>
                            <form onSubmit={handleEnrollStudent} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1 text-slate-700">Student ID</label>
                                    <input
                                        placeholder="e.g. 1SI20CS001"
                                        required
                                        className="w-full p-3 border rounded-xl text-slate-900 bg-white"
                                        value={enrollForm.studentId}
                                        onChange={e => setEnrollForm({ ...enrollForm, studentId: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1 text-slate-700">Subject Name</label>
                                    <input
                                        placeholder="e.g. Data Analysis"
                                        required
                                        className="w-full p-3 border rounded-xl text-slate-900 bg-white"
                                        value={enrollForm.subjectName}
                                        onChange={e => setEnrollForm({ ...enrollForm, subjectName: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1 text-slate-700">Assign Teacher</label>
                                    <select
                                        required
                                        className="w-full p-3 border rounded-xl bg-white text-slate-900"
                                        value={enrollForm.teacherEmail}
                                        onChange={e => setEnrollForm({ ...enrollForm, teacherEmail: e.target.value })}
                                    >
                                        <option value="">-- Select Teacher --</option>
                                        {teachers.map((t: any) => (
                                            <option key={t._id} value={t.email}>
                                                {t.username} ({t.department})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <button
                                    type="submit"
                                    className="w-full bg-purple-600 text-white p-3 rounded-xl hover:bg-purple-700 font-medium"
                                >
                                    Enroll Student & Assign Subject
                                </button>
                            </form>
                        </div>
                    )}

                    {/* TIMETABLE TAB */}
                    {activeTab === "timetable" && (
                        <div className="space-y-8">
                            {/* 1. Select Class & Load Timetable */}
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-wrap gap-4 items-end">
                                <div>
                                    <label className="block text-sm font-medium mb-1 text-slate-700">Class</label>
                                    <select
                                        className="p-3 border rounded-xl bg-white text-slate-900 min-w-[150px]"
                                        value={timetableForm.className}
                                        onChange={e => setTimetableForm({ ...timetableForm, className: e.target.value })}
                                    >
                                        {Array.from({ length: 10 }, (_, i) => i + 1).map(num => (
                                            <option key={num} value={`Class ${num}`}>Class {num}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1 text-slate-700">Division</label>
                                    <input
                                        className="p-3 border rounded-xl text-slate-900 w-24"
                                        value={timetableForm.division}
                                        onChange={e => setTimetableForm({ ...timetableForm, division: e.target.value })}
                                        placeholder="Div"
                                    />
                                </div>
                                <button
                                    onClick={fetchTimetableForEdit}
                                    className="bg-purple-600 text-white p-3 rounded-xl hover:bg-purple-700 font-medium"
                                >
                                    Load Timetable
                                </button>
                                <button
                                    onClick={handleSaveTimetable}
                                    className="bg-green-600 text-white p-3 rounded-xl hover:bg-green-700 font-medium ml-auto"
                                >
                                    Save Changes
                                </button>
                            </div>

                            {/* 2. Add Period Form */}
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-wrap gap-4 items-end">
                                <div>
                                    <label className="block text-sm font-medium mb-1 text-slate-700">Day</label>
                                    <select
                                        className="p-3 border rounded-xl bg-white text-slate-900"
                                        value={periodForm.day}
                                        onChange={e => setPeriodForm({ ...periodForm, day: e.target.value })}
                                    >
                                        {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(d => (
                                            <option key={d} value={d}>{d}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1 text-slate-700">Period By</label>
                                    <select
                                        className="p-3 border rounded-xl bg-white text-slate-900"
                                        value={periodForm.period}
                                        onChange={e => setPeriodForm({ ...periodForm, period: Number(e.target.value) })}
                                    >
                                        {[1, 2, 3, 4, 5, 6, 7, 8].map(p => (
                                            <option key={p} value={p}>Period {p}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex-1 min-w-[200px]">
                                    <label className="block text-sm font-medium mb-1 text-slate-700">Subject</label>
                                    <input
                                        className="p-3 border rounded-xl w-full text-slate-900"
                                        value={periodForm.subject}
                                        onChange={e => setPeriodForm({ ...periodForm, subject: e.target.value })}
                                        placeholder="Subject"
                                    />
                                </div>
                                <div className="flex-1 min-w-[200px]">
                                    <label className="block text-sm font-medium mb-1 text-slate-700">Teacher</label>
                                    <select
                                        className="p-3 border rounded-xl w-full bg-white text-slate-900"
                                        value={periodForm.teacher}
                                        onChange={e => setPeriodForm({ ...periodForm, teacher: e.target.value })}
                                    >
                                        <option value="">-- Select Teacher --</option>
                                        {teachers.map((t: any) => (
                                            <option key={t._id} value={t.username}>{t.username}</option>
                                        ))}
                                    </select>
                                </div>
                                <button
                                    onClick={handleAddPeriod}
                                    className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 font-medium"
                                >
                                    Add/Update Period
                                </button>
                            </div>

                            {/* 3. Timetable Grid View */}
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
                                <div className="min-w-[800px]">
                                    <div className="grid grid-cols-7 border-b bg-slate-50 text-slate-500 font-bold text-sm">
                                        <div className="p-4">Day / Period</div>
                                        {[1, 2, 3, 4, 5, 6].map(p => (
                                            <div key={p} className="p-4 text-center">Period {p}</div>
                                        ))}
                                    </div>
                                    <div className="divide-y">
                                        {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(day => (
                                            <div key={day} className="grid grid-cols-7 divide-x">
                                                <div className="p-4 font-semibold text-slate-700 bg-slate-50/50 flex items-center justify-center">
                                                    {day}
                                                </div>
                                                {[1, 2, 3, 4, 5, 6].map(p => {
                                                    const periods = workingSchedule[day] || [];
                                                    const periodData = periods.find((x: any) => x.period === p);
                                                    return (
                                                        <div key={p} className="p-2 min-h-[80px] flex flex-col items-center justify-center text-center hover:bg-slate-50 relative group">
                                                            {periodData ? (
                                                                <>
                                                                    <div className="font-bold text-indigo-700 text-sm">{periodData.subject}</div>
                                                                    <div className="text-xs text-slate-500">{periodData.teacher}</div>
                                                                    <button
                                                                        onClick={() => {
                                                                            setWorkingSchedule((prev: any) => ({
                                                                                ...prev,
                                                                                [day]: prev[day].filter((x: any) => x.period !== p)
                                                                            }));
                                                                        }}
                                                                        className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600"
                                                                        title="Remove Period"
                                                                    >
                                                                        <Trash2 className="w-3 h-3" />
                                                                    </button>
                                                                </>
                                                            ) : (
                                                                <span className="text-slate-200 text-xs">-</span>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}


                </div>
            </main>
        </div>
    );
}
