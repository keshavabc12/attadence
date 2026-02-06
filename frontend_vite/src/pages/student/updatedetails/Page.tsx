

import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Users,
  Home,
  Filter,
  Trash2,
  Edit3,
  GraduationCap,
  Camera,
  X,
  CheckCircle2,
  AlertCircle,
  IdCard
} from "lucide-react";
import MultiCameraCapture from "../../../components/MultiCameraCapture";

interface Student {
  _id: string;
  studentId: string;
  studentName: string;
  department: string;
  year: string;
  division: string;
  semester: string;
  email: string;
  phoneNumber: string;
  fatherName?: string;
  motherName?: string;
  address?: string;
  face_registered: boolean;
}

interface FilterOptions {
  department: string;
  year: string;
  division: string;
  studentId: string;
  search: string;
}

export default function UpdateStudentDetails() {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [status, setStatus] = useState("");
  const [isAuthed, setIsAuthed] = useState<boolean | null>(null);
  const [userType, setUserType] = useState<"student" | "teacher">("student");
  const [userEmail, setUserEmail] = useState("");
  const [showFaceModal, setShowFaceModal] = useState(false);

  // Teacher filter states
  const [filters, setFilters] = useState<FilterOptions>({
    department: "",
    year: "",
    division: "",
    studentId: "",
    search: ""
  });

  // Role-aware dashboard path
  const dashboardPath = useMemo(
    () => (userType === "teacher" ? "/teacher/dashboard" : "/dashboard"),
    [userType]
  );

  const departments = [
    "Computer Science", "Information Technology", "Electronics",
    "Mechanical", "Civil", "Electrical", "Chemical", "Biotechnology"
  ];
  const years = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
  const divisions = ["A", "B", "C", "D"];
  const semesters = ["1", "2", "3", "4", "5", "6", "7", "8"];

  useEffect(() => {
    // Auth + role check
    try {
      const loggedIn = localStorage.getItem("isLoggedIn") === "true";
      const email = localStorage.getItem("userEmail") || "";
      const utype = (localStorage.getItem("userType") as "student" | "teacher") || "student";

      setUserType(utype);
      setUserEmail(email);

      if (!loggedIn || !email) {
        setIsAuthed(false);
        navigate("/signin");
        return;
      }

      setIsAuthed(true);
      fetchStudents(email, utype);
    } catch {
      setIsAuthed(false);
      navigate("/signin");
    }
  }, [navigate]);

  const fetchStudents = async (email: string, type: "student" | "teacher") => {
    try {
      let url = "http://127.0.0.1:5000/api/students";
      let headers: Record<string, string> = {
        "Content-Type": "application/json",
        "X-User-Type": type
      };

      if (type === "student") {
        // For students: only get their own record
        headers["X-User-Email"] = email;
      } else {
        // For teachers: get all students (admin access)
        url = "http://127.0.0.1:5000/api/admin/students";
        headers["X-User-Email"] = email;
      }

      const res = await fetch(url, { headers });
      const data = await res.json();

      if (data.success) {
        setStudents(data.students);
        if (type === "teacher") {
          setAllStudents(data.students); // Keep original list for filtering
        }

        // Auto-select if single student result (Student View)
        if (data.students.length === 1 && type === "student") {
          setSelectedStudent(data.students[0]);
        }

        if (data.students.length === 0 && type === "student") {
          setStatus("No student record found for your email. Please register first.");
        }
      } else {
        setStatus(data.error || "Error fetching student records");
      }
    } catch (error) {
      setStatus("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  // Teacher: Apply filters to student list
  useEffect(() => {
    if (userType === "teacher" && allStudents.length > 0) {
      let filtered = allStudents;

      if (filters.department) {
        filtered = filtered.filter(s => s.department === filters.department);
      }
      if (filters.year) {
        filtered = filtered.filter(s => s.year === filters.year);
      }
      if (filters.division) {
        filtered = filtered.filter(s => s.division === filters.division);
      }
      if (filters.studentId) {
        filtered = filtered.filter(s => s.studentId.toLowerCase().includes(filters.studentId.toLowerCase()));
      }
      if (filters.search) {
        filtered = filtered.filter(s =>
          s.studentName.toLowerCase().includes(filters.search.toLowerCase()) ||
          s.email.toLowerCase().includes(filters.search.toLowerCase())
        );
      }

      setStudents(filtered);
    }
  }, [filters, allStudents, userType]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const clearFilters = () => {
    setFilters({
      department: "",
      year: "",
      division: "",
      studentId: "",
      search: ""
    });
  };

  const handleStudentSelect = (student: Student) => {
    setSelectedStudent({ ...student });
    setStatus("");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (selectedStudent) {
      setSelectedStudent({ ...selectedStudent, [name]: value });
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;

    setUpdating(true);
    setStatus("Updating student details...");

    try {
      let headers: Record<string, string> = {
        "Content-Type": "application/json",
        "X-User-Type": userType
      };

      // For students, include their email for authorization
      if (userType === "student") {
        headers["X-User-Email"] = userEmail;
      } else {
        // For teachers, include teacher email for audit trail
        headers["X-User-Email"] = userEmail;
      }

      const res = await fetch(`http://127.0.0.1:5000/api/students/${selectedStudent._id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          studentName: selectedStudent.studentName,
          studentId: selectedStudent.studentId, // If null/empty, backend will generate
          department: selectedStudent.department,
          year: selectedStudent.year,
          division: selectedStudent.division,
          semester: selectedStudent.semester,
          email: selectedStudent.email,
          phoneNumber: selectedStudent.phoneNumber,
          user_email: userEmail, // Backup authorization
          fatherName: selectedStudent.fatherName,
          motherName: selectedStudent.motherName,
          address: selectedStudent.address
        }),
      });

      const data = await res.json();

      if (data.success) {
        setStatus(`✅ ${userType === "teacher" ? "Student" : "Your"} details updated successfully!`);

        // Update local state with generated ID if provided
        if (data.studentId) {
          setSelectedStudent(prev => prev ? ({ ...prev, studentId: data.studentId }) : null);
        }

        fetchStudents(userEmail, userType); // Refresh data
      } else {
        if (res.status === 403) {
          setStatus("❌ Unauthorized: You can only update permitted records");
        } else {
          setStatus(`❌ ${data.error}`);
        }
      }
    } catch (err) {
      setStatus("❌ Error connecting to server");
    } finally {
      setUpdating(false);
    }
  };

  const handleFaceUpdate = async (images: string[]) => {
    setStatus("Updating face data...");
    setShowFaceModal(false);

    try {
      const res = await fetch("http://127.0.0.1:5000/api/student/update-face", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-Email": userEmail,
          "X-User-Type": "student"
        },
        body: JSON.stringify({ images })
      });

      const data = await res.json();

      if (data.success) {
        setStatus("✅ Face data updated successfully!");
        fetchStudents(userEmail, userType); // Refresh to update status
      } else {
        setStatus(`❌ ${data.error}`);
      }
    } catch (e) {
      setStatus("❌ Error connecting to server");
    }
  };

  const handleDelete = async (studentId: string, studentName: string) => {
    const confirmMessage = userType === "teacher"
      ? `Are you sure you want to delete ${studentName}? This action cannot be undone.`
      : `Are you sure you want to delete your student record (${studentName})? This action cannot be undone.`;

    if (!confirm(confirmMessage)) {
      return;
    }

    try {
      const res = await fetch(`http://127.0.0.1:5000/api/students/${studentId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "X-User-Email": userEmail,
          "X-User-Type": userType
        }
      });

      const data = await res.json();

      if (data.success) {
        setStatus(`✅ Student ${studentName} deleted successfully!`);
        fetchStudents(userEmail, userType); // Refresh list
        if (selectedStudent?._id === studentId) {
          setSelectedStudent(null); // Clear selection if deleted student was selected
        }
      } else {
        if (res.status === 403) {
          setStatus("❌ Unauthorized: You can only delete permitted records");
        } else {
          setStatus(`❌ ${data.error}`);
        }
      }
    } catch (err) {
      setStatus("❌ Error connecting to server");
    }
  };

  if (isAuthed === null) {
    return (
      <div className="flex items-center justify-center w-full h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-700">Checking access...</p>
        </div>
      </div>
    );
  }

  if (isAuthed === false) {
    return null;
  }

  return (
    <div className="min-h-screen">
      {/* Animated Background - Removed to let global BG show, kept transparency */}

      {/* Header */}
      <header className="bg-white/90 backdrop-blur-lg border-b border-white/20 sticky top-0 z-20 shadow-md">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-gradient-to-r from-blue-100 to-purple-100 rounded-xl">
                <Edit3 className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                  {userType === "teacher" ? "Manage Student Details" : "Update Student Details"}
                </h1>
                <p className="text-gray-600 text-sm">
                  {userType === "teacher"
                    ? "View and update student information"
                    : "Update your student information"
                  }
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate(dashboardPath)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Home className="w-5 h-5" />
              <span>Dashboard</span>
            </button>
          </div>
        </div>
      </header>

      <main className="p-3 h-[calc(100vh-80px)] overflow-hidden relative z-10">
        <div className="max-w-7xl mx-auto h-full flex flex-col gap-3">
          {/* Teacher Filters */}
          {userType === "teacher" && (
            <div className="bg-white/70 backdrop-blur-lg rounded-xl p-4 border border-white/20 shadow-lg flex-shrink-0">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <Filter className="w-5 h-5 text-blue-600" />
                  Filter Students
                </h3>
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-lg transition-all duration-300 shadow-lg text-sm"
                >
                  Clear All Filters
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <select
                    name="department"
                    value={filters.department}
                    onChange={handleFilterChange}
                    className="w-full bg-white/60 border border-gray-200 rounded-lg px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  >
                    <option value="">All Departments</option>
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <select
                    name="year"
                    value={filters.year}
                    onChange={handleFilterChange}
                    className="w-full bg-white/60 border border-gray-200 rounded-lg px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  >
                    <option value="">All Years</option>
                    {years.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <select
                    name="division"
                    value={filters.division}
                    onChange={handleFilterChange}
                    className="w-full bg-white/60 border border-gray-200 rounded-lg px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  >
                    <option value="">All Divisions</option>
                    {divisions.map(div => (
                      <option key={div} value={div}>Division {div}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <input
                    name="studentId"
                    type="text"
                    placeholder="Search by Student ID"
                    value={filters.studentId}
                    onChange={handleFilterChange}
                    className="w-full bg-white/60 border border-gray-200 rounded-lg px-3 py-2 text-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  />
                </div>
                <div>
                  <input
                    name="search"
                    type="text"
                    placeholder="Search by name or email"
                    value={filters.search}
                    onChange={handleFilterChange}
                    className="w-full bg-white/60 border border-gray-200 rounded-lg px-3 py-2 text-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  />
                </div>
              </div>
              <div className="mt-4 text-sm text-gray-600 flex items-center gap-2">
                <Users className="w-4 h-4 text-green-600" />
                Showing {students.length} of {allStudents.length} students
              </div>
            </div>
          )}

          <div className="flex-1 overflow-hidden h-full">
            {userType === "student" ? (
              /* STUDENT VIEW: 2 Columns (Details | Face) */
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full overflow-y-auto pb-4 pr-2">
                {/* Left: Details Form */}
                <div className="bg-white/90 backdrop-blur-xl rounded-xl p-6 border border-white/40 shadow-xl flex flex-col h-fit">
                  <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2 border-b border-gray-200 pb-4">
                    <User className="w-6 h-6 text-blue-700" />
                    My Profile
                  </h3>
                  {selectedStudent ? (
                    <form onSubmit={handleUpdate} className="space-y-6">
                      <div className="bg-white/80 rounded-xl p-4 border border-gray-300 shadow-sm">
                        <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                          <IdCard className="w-4 h-4 text-blue-700" />
                          Personal Details
                        </h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-gray-800 text-sm font-bold mb-1">Full Name</label>
                            <input name="studentName" type="text" value={selectedStudent.studentName} onChange={handleInputChange} className="w-full bg-white border-2 border-gray-200 rounded-lg px-4 py-2 text-gray-900 font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none" required />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-gray-800 text-sm font-bold mb-1">Father's Name</label>
                              <input name="fatherName" type="text" value={selectedStudent.fatherName || ''} onChange={handleInputChange} className="w-full bg-white border-2 border-gray-200 rounded-lg px-4 py-2 text-gray-900 font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none" placeholder="Father's Name" />
                            </div>
                            <div>
                              <label className="block text-gray-800 text-sm font-bold mb-1">Mother's Name</label>
                              <input name="motherName" type="text" value={selectedStudent.motherName || ''} onChange={handleInputChange} className="w-full bg-white border-2 border-gray-200 rounded-lg px-4 py-2 text-gray-900 font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none" placeholder="Mother's Name" />
                            </div>
                          </div>

                          <div>
                            <label className="block text-gray-800 text-sm font-bold mb-1">Address</label>
                            <textarea name="address" value={selectedStudent.address || ''} onChange={handleInputChange} className="w-full bg-white border-2 border-gray-200 rounded-lg px-4 py-2 text-gray-900 font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none resize-none h-20" placeholder="Permanent Address"></textarea>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-gray-800 text-sm font-bold mb-1">Student ID</label>
                              <input name="studentId" type="text" value={selectedStudent.studentId} onChange={handleInputChange} className="w-full bg-gray-50 border-2 border-gray-200 rounded-lg px-4 py-2 text-gray-600 font-medium cursor-not-allowed" readOnly />
                            </div>
                            <div>
                              <label className="block text-gray-800 text-sm font-bold mb-1">Phone</label>
                              <input name="phoneNumber" type="tel" value={selectedStudent.phoneNumber} onChange={handleInputChange} className="w-full bg-white border-2 border-gray-200 rounded-lg px-4 py-2 text-gray-900 font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none" required />
                            </div>
                          </div>
                          <div>
                            <label className="block text-gray-800 text-sm font-bold mb-1">Email</label>
                            <input name="email" type="email" value={selectedStudent.email} onChange={handleInputChange} className="w-full bg-gray-50 border-2 border-gray-200 rounded-lg px-4 py-2 text-gray-600 font-medium cursor-not-allowed" readOnly />
                          </div>
                        </div>
                      </div>

                      <div className="bg-white/80 rounded-xl p-4 border border-gray-300 shadow-sm">
                        <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-purple-700" />
                          Academic Details
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-gray-800 text-sm font-bold mb-1">Department</label>
                            <select name="department" value={selectedStudent.department || ""} onChange={handleInputChange} className="w-full bg-white border-2 border-gray-200 rounded-lg px-3 py-2 text-gray-900 font-medium focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none" required>
                              {departments.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="block text-gray-800 text-sm font-bold mb-1">Year</label>
                            <select name="year" value={selectedStudent.year || ""} onChange={handleInputChange} className="w-full bg-white border-2 border-gray-200 rounded-lg px-3 py-2 text-gray-900 font-medium focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none" required>
                              {years.map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="block text-gray-800 text-sm font-bold mb-1">Division</label>
                            <select name="division" value={selectedStudent.division || ""} onChange={handleInputChange} className="w-full bg-white border-2 border-gray-200 rounded-lg px-3 py-2 text-gray-900 font-medium focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none" required>
                              {divisions.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="block text-gray-800 text-sm font-bold mb-1">Semester</label>
                            <select name="semester" value={selectedStudent.semester || ""} onChange={handleInputChange} className="w-full bg-white border-2 border-gray-200 rounded-lg px-3 py-2 text-gray-900 font-medium focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none" required>
                              {semesters.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </div>
                        </div>
                      </div>

                      <button type="submit" disabled={updating} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:transform-none">
                        {updating ? "Saving Changes..." : "Save My Details"}
                      </button>
                    </form>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                      <p>Loading profile...</p>
                    </div>
                  )}
                </div>

                {/* Right: Face Registration */}
                <div className="flex flex-col gap-6">
                  <div className="bg-white/90 backdrop-blur-xl rounded-xl p-6 border-2 border-purple-200 shadow-xl flex flex-col h-full bg-gradient-to-b from-white to-purple-50">
                    <h3 className="text-xl font-bold text-purple-900 mb-4 flex items-center gap-2">
                      <Camera className="w-6 h-6 text-purple-700" />
                      Face Registration
                    </h3>
                    <p className="text-gray-700 mb-6 leading-relaxed">
                      To ensure seamless attendance tracking, please register your face. You need to capture 5 clear photos.
                      <br /><br />
                      <span className="font-semibold text-purple-800">Instructions:</span>
                    </p>
                    <ul className="list-disc list-inside mt-2 text-sm space-y-1 text-gray-600 mb-6">
                      <li>Ensure good lighting (no shadows).</li>
                      <li>Remove glasses or accessories.</li>
                      <li>Look straight at the camera.</li>
                    </ul>

                    {selectedStudent && (
                      <div className={`p-4 rounded-xl border-2 mb-6 ${selectedStudent.face_registered ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"}`}>
                        <div className="flex items-center gap-3 mb-2">
                          {selectedStudent.face_registered ? <CheckCircle2 className="w-6 h-6 text-green-600" /> : <AlertCircle className="w-6 h-6 text-amber-600" />}
                          <span className={`text-lg font-bold ${selectedStudent.face_registered ? "text-green-800" : "text-amber-800"}`}>
                            {selectedStudent.face_registered ? "Face Registered" : "Not Registered"}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 ml-9">
                          {selectedStudent.face_registered ? "You are all set! Re-register only if your appearance changes significantly." : "Action Required: Please register your face for attendance."}
                        </p>
                      </div>
                    )}

                    <div className="mt-auto">
                      <button
                        onClick={() => setShowFaceModal(true)}
                        className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2"
                      >
                        <Camera className="w-5 h-5" />
                        {selectedStudent?.face_registered ? "Update Face Photos" : "Start Registration"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* TEACHER VIEW: Listing + Form */
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 h-full overflow-hidden">
                {/* Student List */}
                <div className="bg-white/70 backdrop-blur-lg rounded-xl p-4 border border-white/20 shadow-lg flex flex-col h-full overflow-hidden">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2 flex-shrink-0">
                    <Users className="w-5 h-5 text-blue-600" />
                    Students
                  </h3>
                  {loading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading student records...</p>
                    </div>
                  ) : students.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="text-4xl mb-4 text-gray-500">📚</div>
                      <p className="text-gray-600 mb-4">No students found.</p>
                    </div>
                  ) : (
                    <div className="space-y-2 overflow-y-auto flex-1 pr-1">
                      {students.map(student => (
                        <div
                          key={student._id}
                          className={`p-3 rounded-lg cursor-pointer transition-all duration-300 relative hover:shadow-md group hover:-translate-y-0.5 ${selectedStudent?._id === student._id
                            ? "bg-blue-50 border-2 border-blue-500"
                            : "bg-white/50 hover:bg-white/70 border border-gray-200"
                            }`}
                        >
                          <div onClick={() => handleStudentSelect(student)} className="flex-1">
                            <div className="font-medium text-gray-800 group-hover:text-blue-700 transition-colors">{student.studentName}</div>
                            <div className="text-sm text-gray-600">ID: {student.studentId} | {student.department}</div>
                            <div className="text-xs text-gray-500">{student.year} - {student.division}</div>
                          </div>
                          {/* Delete Button - Teacher Only */}
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDelete(student._id, student.studentName); }}
                            className="absolute top-3 right-3 p-1 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Update Form (Teacher) */}
                <div className="bg-white/90 backdrop-blur-xl rounded-xl p-4 border border-white/40 shadow-xl flex flex-col h-full overflow-hidden">
                  <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2 flex-shrink-0">
                    <Edit3 className="w-5 h-5 text-green-700" />
                    Update Student Details
                  </h3>
                  {selectedStudent ? (
                    <form onSubmit={handleUpdate} className="space-y-4 flex-1 overflow-y-auto pr-2">
                      <div className="bg-white/80 rounded-lg p-3 border border-gray-300 shadow-sm">
                        <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2 text-sm">Personal Info</h4>
                        <div className="space-y-3">
                          <input name="studentName" value={selectedStudent.studentName} onChange={handleInputChange} className="w-full p-2 border rounded" placeholder="Name" required />
                          <input name="studentId" value={selectedStudent.studentId} onChange={handleInputChange} className="w-full p-2 border rounded" placeholder="ID" required />
                          <input name="fatherName" value={selectedStudent.fatherName || ''} onChange={handleInputChange} className="w-full p-2 border rounded" placeholder="Father's Name" />
                          <input name="motherName" value={selectedStudent.motherName || ''} onChange={handleInputChange} className="w-full p-2 border rounded" placeholder="Mother's Name" />
                          <textarea name="address" value={selectedStudent.address || ''} onChange={handleInputChange} className="w-full p-2 border rounded resize-none" placeholder="Address" rows={2} />
                          <input name="email" value={selectedStudent.email} onChange={handleInputChange} className="w-full p-2 border rounded" placeholder="Email" required />
                        </div>
                      </div>
                      <div className="bg-white/80 rounded-lg p-3 border border-gray-300 shadow-sm">
                        <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2 text-sm">Academic Info</h4>
                        <div className="space-y-3">
                          <select name="department" value={selectedStudent.department || ""} onChange={handleInputChange} className="w-full p-2 border rounded">{departments.map(d => <option key={d} value={d}>{d}</option>)}</select>
                          <select name="year" value={selectedStudent.year || ""} onChange={handleInputChange} className="w-full p-2 border rounded">{years.map(y => <option key={y} value={y}>{y}</option>)}</select>
                          <select name="division" value={selectedStudent.division || ""} onChange={handleInputChange} className="w-full p-2 border rounded">{divisions.map(d => <option key={d} value={d}>{d}</option>)}</select>
                        </div>
                      </div>
                      <button type="submit" disabled={updating} className="w-full py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700">
                        {updating ? "Updating..." : "Update Student"}
                      </button>
                    </form>
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">Select a student to edit</div>
                  )}
                </div>
              </div>
            )}
          </div>


          {/* Status Display */}
          {status && (
            <div className={`mt-6 p-4 rounded-lg text-center border transition-all duration-300 ${status.includes("✅")
              ? "bg-green-100 text-green-800 border-green-300"
              : "bg-red-100 text-red-800 border-red-300"
              }`}>
              {status}
            </div>
          )}
        </div>
      </main>

      {/* Face Registration Modal */}
      {
        showFaceModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Update Face Data</h2>
                <button onClick={() => setShowFaceModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>
              <div className="p-6">
                <p className="mb-6 text-gray-600 text-center">
                  Please capture 5 clear photos of your face. Ensure good lighting and look directly at the camera.
                </p>
                <MultiCameraCapture onCapture={handleFaceUpdate} />
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
}