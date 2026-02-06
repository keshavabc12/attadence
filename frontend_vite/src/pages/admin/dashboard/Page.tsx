

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Users,
    UserPlus,
    BookOpen,
    LogOut,
    BarChart3,
    Search,
    School,
    Briefcase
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
        department: "Computer Science",
        schoolId: ""
    });

    // Assign Subject Form
    const [assignSubject, setAssignSubject] = useState({
        teacherEmail: "",
        subjectName: ""
    });

    const [status, setStatus] = useState("");

    // RBAC State
    const [adminRole, setAdminRole] = useState("super_admin"); // 'super_admin' or 'school_admin'
    const [mySchoolId, setMySchoolId] = useState("");

    // School State
    const [schools, setSchools] = useState<any[]>([]);
    const [schoolForm, setSchoolForm] = useState({
        name: "",
        address: "",
        code: ""
    });

    // School Admin Form
    const [adminForm, setAdminForm] = useState({
        username: "",
        email: "",
        password: "",
        schoolId: ""
    });

    // Enroll Student Form (for School Admin)
    const [enrollForm, setEnrollForm] = useState({
        studentId: "",
        subjectName: ""
    });

    useEffect(() => {
        // Verify Admin Access
        const userType = localStorage.getItem("userType");
        if (userType !== "admin") {
            navigate("/signin");
            return;
        }

        // Get Role and School Info from localStorage (stored during login)
        const role = localStorage.getItem("role") || "super_admin";
        const sid = localStorage.getItem("schoolId") || "";

        setAdminRole(role);
        setMySchoolId(sid);

        fetchStats(sid);

        if (role === 'super_admin') {
            fetchSchools();
        }

        // If school admin, automatically set schoolId for teacher creation
        if (sid) {
            setTeacherForm(prev => ({ ...prev, schoolId: sid }));
        }

        // Fetch teachers based on context (backend needs to support filtering, but for now we fetch all and filter in frontend or backend)
        fetchTeachers(sid);
    }, []);

    const fetchSchools = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/admin/schools");
            const data = await res.json();
            if (data.success) setSchools(data.schools);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreateSchool = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus("Creating school...");
        try {
            const res = await fetch("http://localhost:5000/api/admin/create-school", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(schoolForm)
            });
            const data = await res.json();
            if (data.success) {
                setStatus("School created successfully!");
                setSchoolForm({ name: "", address: "", code: "" });
                fetchSchools();
            } else {
                setStatus("Error: " + data.error);
            }
        } catch (err) {
            setStatus("Failed to connect");
        }
    };

    const handleCreateSchoolAdmin = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus("Creating School Admin...");
        try {
            const res = await fetch("http://localhost:5000/api/admin/create-school-admin", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(adminForm)
            });
            const data = await res.json();
            if (data.success) {
                setStatus("School Admin created!");
                setAdminForm({ username: "", email: "", password: "", schoolId: "" });
            } else {
                setStatus("Error: " + data.error);
            }
        } catch (err) { setStatus("Failed to connect"); }
    };

    const handleEnrollStudent = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus("Enrolling Student...");
        try {
            const res = await fetch("http://localhost:5000/api/admin/enroll-student", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(enrollForm)
            });
            const data = await res.json();
            if (data.success) {
                setStatus("Student Enrolled!");
                setEnrollForm({ studentId: "", subjectName: "" });
            } else {
                setStatus("Error: " + data.error);
            }
        } catch (e) { setStatus("Failed"); }
    };

    const fetchStats = async (sid?: string) => {
        try {
            let url = "http://localhost:5000/api/admin/stats";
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
            const res = await fetch("http://localhost:5000/api/admin/teachers");
            const data = await res.json();
            if (data.success) setTeachers(data.teachers);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreateTeacher = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus("Creating teacher...");
        try {
            const res = await fetch("http://localhost:5000/api/admin/create-teacher", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(teacherForm)
            });
            const data = await res.json();
            if (data.success) {
                setStatus("Teacher created successfully!");
                setTeacherForm({ username: "", email: "", password: "", employeeId: "", department: "Computer Science", schoolId: "" });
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
            const res = await fetch("http://localhost:5000/api/admin/assign-subject", {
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
                        onClick={() => setActiveTab("subjects")}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === "subjects" ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800"
                            }`}
                    >
                        <BookOpen className="w-5 h-5" />
                        Assign Subjects
                    </button>
                    <button
                        onClick={() => setActiveTab("schools")}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === "schools" ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800"
                            }`}
                    >
                        <School className="w-5 h-5" />
                        Manage Schools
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
                                activeTab === "teachers" ? "Teacher Management" : "Subject Assignment"}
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
                                        <label className="text-sm font-medium text-slate-700">Department</label>
                                        <select
                                            className="w-full p-3 border rounded-xl text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                            value={teacherForm.department}
                                            onChange={e => setTeacherForm({ ...teacherForm, department: e.target.value })}
                                        >
                                            <option>Computer Science</option>
                                            <option>Electronics</option>
                                            <option>Mechanical</option>
                                            <option>Information Technology</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2 md:col-span-2">
                                        <label className="text-sm font-medium text-slate-700">Assign School</label>
                                        <select
                                            className="w-full p-3 border rounded-xl text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                            value={teacherForm.schoolId}
                                            onChange={e => setTeacherForm({ ...teacherForm, schoolId: e.target.value })}
                                        >
                                            <option value="">-- Select School --</option>
                                            {schools.map((s: any) => (
                                                <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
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
                                <h2 className="text-lg font-semibold mb-6">Staff List</h2>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-slate-50 text-slate-500 text-sm">
                                            <tr>
                                                <th className="p-3 text-left">Name</th>
                                                <th className="p-3 text-left">Email</th>
                                                <th className="p-3 text-left">Dept</th>
                                                <th className="p-3 text-left">Emp ID</th>
                                                <th className="p-3 text-left">Subjects</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {teachers.map((t: any) => (
                                                <tr key={t._id}>
                                                    <td className="p-3 font-medium">{t.username}</td>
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
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* SUBJECTS TAB */}
                    {activeTab === "subjects" && (
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 max-w-2xl">
                            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                                <BookOpen className="w-5 h-5 text-purple-600" />
                                Assign Subject to Teacher
                            </h2>
                            <form onSubmit={handleAssignSubject} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1 text-slate-700">Select Teacher</label>
                                    <select
                                        className="w-full p-3 border rounded-xl bg-white text-slate-900"
                                        required
                                        value={assignSubject.teacherEmail}
                                        onChange={e => setAssignSubject({ ...assignSubject, teacherEmail: e.target.value })}
                                    >
                                        <option value="">-- Select Teacher --</option>
                                        {teachers.map((t: any) => (
                                            <option key={t._id} value={t.email}>
                                                {t.username} ({t.department})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-1 text-slate-700">Subject Name</label>
                                    <input
                                        placeholder="e.g. Data Structures"
                                        required
                                        className="w-full p-3 border rounded-xl text-slate-900 bg-white"
                                        value={assignSubject.subjectName}
                                        onChange={e => setAssignSubject({ ...assignSubject, subjectName: e.target.value })}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="w-full bg-purple-600 text-white p-3 rounded-xl hover:bg-purple-700 font-medium"
                                >
                                    Assign Subject
                                </button>
                            </form>
                        </div>
                    )}

                    {/* SCHOOLS TAB */}
                    {activeTab === "schools" && (
                        <div className="space-y-8">
                            {/* Create School Form */}
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                                <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                                    <School className="w-5 h-5 text-blue-600" />
                                    Add New School
                                </h2>
                                <form onSubmit={handleCreateSchool} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700">School Name</label>
                                        <input
                                            placeholder="e.g. Govt High School, Tumkur"
                                            required
                                            className="w-full p-3 border rounded-xl text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                            value={schoolForm.name}
                                            onChange={e => setSchoolForm({ ...schoolForm, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700">Address/Location</label>
                                        <input
                                            placeholder="e.g. Tumkur, Karnataka"
                                            required
                                            className="w-full p-3 border rounded-xl text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                            value={schoolForm.address}
                                            onChange={e => setSchoolForm({ ...schoolForm, address: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700">School Code</label>
                                        <input
                                            placeholder="e.g. GHS-001"
                                            required
                                            className="w-full p-3 border rounded-xl text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                            value={schoolForm.code}
                                            onChange={e => setSchoolForm({ ...schoolForm, code: e.target.value })}
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 md:col-span-2 font-medium shadow-lg hover:shadow-blue-500/30 transition-all"
                                    >
                                        Create School
                                    </button>
                                </form>
                            </div>

                            {/* Schools List */}
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                                <h2 className="text-lg font-semibold mb-6">Registered Schools</h2>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-slate-50 text-slate-500 text-sm">
                                            <tr>
                                                <th className="p-3 text-left">School Name</th>
                                                <th className="p-3 text-left">Code</th>
                                                <th className="p-3 text-left">Address</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {schools.map((s: any) => (
                                                <tr key={s._id}>
                                                    <td className="p-3 font-medium">{s.name}</td>
                                                    <td className="p-3 text-slate-600 font-mono text-xs bg-slate-100 rounded px-2">{s.code}</td>
                                                    <td className="p-3 text-slate-600">{s.address}</td>
                                                </tr>
                                            ))}
                                            {schools.length === 0 && (
                                                <tr>
                                                    <td colSpan={3} className="p-4 text-center text-slate-400">No schools registered yet.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                    {/* SCHOOL ADMINS TAB (Super Admin) */}
                    {activeTab === "school_admins" && (
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 max-w-2xl">
                            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                                <Users className="w-5 h-5 text-blue-600" />
                                Create School Admin
                            </h2>
                            <form onSubmit={handleCreateSchoolAdmin} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1 text-slate-700">School</label>
                                    <select
                                        className="w-full p-3 border rounded-xl bg-white text-slate-900"
                                        required
                                        value={adminForm.schoolId}
                                        onChange={e => setAdminForm({ ...adminForm, schoolId: e.target.value })}
                                    >
                                        <option value="">-- Select School --</option>
                                        {schools.map((s: any) => (
                                            <option key={s._id || s.schoolId} value={s._id || s.schoolId}>
                                                {s.name} ({s.code})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-slate-700">Username</label>
                                        <input
                                            required
                                            className="w-full p-3 border rounded-xl text-slate-900 bg-white"
                                            value={adminForm.username}
                                            onChange={e => setAdminForm({ ...adminForm, username: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-slate-700">Email</label>
                                        <input
                                            type="email"
                                            required
                                            className="w-full p-3 border rounded-xl text-slate-900 bg-white"
                                            value={adminForm.email}
                                            onChange={e => setAdminForm({ ...adminForm, email: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1 text-slate-700">Password</label>
                                    <input
                                        type="password"
                                        required
                                        className="w-full p-3 border rounded-xl text-slate-900 bg-white"
                                        value={adminForm.password}
                                        onChange={e => setAdminForm({ ...adminForm, password: e.target.value })}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="w-full bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 font-medium"
                                >
                                    Create School Admin
                                </button>
                            </form>
                        </div>
                    )}

                    {/* ENROLL STUDENT TAB (School Admin) */}
                    {activeTab === "enroll" && (
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 max-w-2xl">
                            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                                <Users className="w-5 h-5 text-purple-600" />
                                Enroll Student to Subject
                            </h2>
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
                                <button
                                    type="submit"
                                    className="w-full bg-purple-600 text-white p-3 rounded-xl hover:bg-purple-700 font-medium"
                                >
                                    Enroll Student
                                </button>
                            </form>
                        </div>
                    )}

                </div>
            </main>
        </div>
    );
}
