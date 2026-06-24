
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ClipboardList, CheckCircle, XCircle, Calendar, BookOpen, TrendingUp } from "lucide-react";

interface AttendanceRecord {
  studentId: string;
  studentName: string;
  date: string;
  time?: string;
  markedAt?: string;
  subject: string;
  department: string;
  year: string;
  division: string;
  status: "present" | "absent";
  confidence?: number;
}

export default function ViewAttendance() {
  const navigate = useNavigate();
  const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [stats, setStats] = useState<any>({
    totalClasses: 0,
    present: 0,
    absent: 0,
    attendanceRate: 0,
  });

  const userType = localStorage.getItem("userType");
  const studentId = localStorage.getItem("studentId");
  const studentName = localStorage.getItem("username") || "Student";

  useEffect(() => {
    if (userType === "student") {
      if (!studentId) {
        setError("Student ID not found. Please log out and log in again.");
        setLoading(false);
        return;
      }
      fetchAttendanceHistory(studentId);
    } else {
      // Non-student: show empty state
      setLoading(false);
    }
  }, []);

  const fetchAttendanceHistory = async (sid: string) => {
    setLoading(true);
    setError("");
    try {
      let url = `http://127.0.0.1:5001/api/attendance?student_id=${encodeURIComponent(sid)}`;
      if (filterSubject) url += `&subject=${encodeURIComponent(filterSubject)}`;

      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        setAttendanceData(data.attendance || []);
        if (data.stats) setStats(data.stats);
      } else {
        setError(data.error || "Failed to load attendance records.");
        setAttendanceData([]);
      }
    } catch (err) {
      console.error(err);
      setError("Network error. Could not connect to server.");
      setAttendanceData([]);
    } finally {
      setLoading(false);
    }
  };

  // Group attendance by subject for summary
  const subjectSummary = attendanceData.reduce((acc: any, rec) => {
    const sub = rec.subject || "General";
    if (!acc[sub]) acc[sub] = { present: 0, total: 0 };
    acc[sub].total++;
    if (rec.status === "present") acc[sub].present++;
    return acc;
  }, {});

  const uniqueSubjects = Object.keys(subjectSummary);
  const filteredData = filterSubject
    ? attendanceData.filter(r => r.subject === filterSubject)
    : attendanceData;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "—";
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", {
        day: "2-digit", month: "short", year: "numeric"
      });
    } catch { return dateStr; }
  };

  const formatTime = (rec: AttendanceRecord) => {
    return rec.markedAt || rec.time || "—";
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="bg-white border-b px-6 py-4 flex items-center gap-4 shadow-sm sticky top-0 z-10">
        <button
          onClick={() => navigate("/student/dashboard")}
          className="p-2 hover:bg-slate-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div className="flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-blue-600" />
          <h1 className="text-xl font-bold text-slate-800">My Attendance</h1>
        </div>
        <span className="ml-auto text-sm text-slate-500">{studentName}</span>
      </nav>

      <main className="p-6 max-w-5xl mx-auto">

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6 flex items-center gap-3">
            <XCircle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-slate-500">Loading your attendance records...</p>
          </div>
        ) : !error && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 text-center">
                <div className="text-3xl font-bold text-blue-600 mb-1">{stats.totalClasses ?? attendanceData.length}</div>
                <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">Total Classes</div>
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 text-center">
                <div className="text-3xl font-bold text-emerald-600 mb-1">{stats.present ?? attendanceData.filter(r => r.status === "present").length}</div>
                <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">Present</div>
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 text-center">
                <div className="text-3xl font-bold text-red-500 mb-1">{stats.absent ?? attendanceData.filter(r => r.status === "absent").length}</div>
                <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">Absent</div>
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 text-center">
                <div className="text-3xl font-bold text-purple-600 mb-1">{stats.attendanceRate ?? 0}%</div>
                <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">Rate</div>
              </div>
            </div>

            {/* Subject Summary */}
            {uniqueSubjects.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-6">
                <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  Subject-wise Summary
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {uniqueSubjects.map(sub => {
                    const { present, total } = subjectSummary[sub];
                    const rate = total > 0 ? Math.round((present / total) * 100) : 0;
                    const color = rate >= 75 ? "bg-emerald-500" : rate >= 50 ? "bg-amber-500" : "bg-red-500";
                    return (
                      <button
                        key={sub}
                        onClick={() => setFilterSubject(filterSubject === sub ? "" : sub)}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${filterSubject === sub ? "border-blue-400 bg-blue-50" : "border-slate-100 hover:border-slate-200"}`}
                      >
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-semibold text-slate-800 text-sm truncate">{sub}</span>
                          <span className={`text-xs font-bold text-white px-2 py-0.5 rounded-full ${color}`}>{rate}%</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-1.5">
                          <div className={`h-1.5 rounded-full ${color}`} style={{ width: `${rate}%` }}></div>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{present}/{total} classes attended</p>
                      </button>
                    );
                  })}
                </div>
                {filterSubject && (
                  <button
                    onClick={() => setFilterSubject("")}
                    className="mt-3 text-sm text-blue-600 hover:underline"
                  >
                    ✕ Clear filter — showing all subjects
                  </button>
                )}
              </div>
            )}

            {/* Attendance Records */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-bold text-slate-800 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  {filterSubject ? `${filterSubject} — Attendance Log` : "All Attendance Records"}
                </h2>
                <span className="text-sm text-slate-500">{filteredData.length} records</span>
              </div>

              {filteredData.length === 0 ? (
                <div className="py-16 text-center text-slate-500">
                  <ClipboardList className="w-12 h-12 mx-auto text-slate-200 mb-4" />
                  <h3 className="font-semibold text-slate-600 mb-1">No Records Found</h3>
                  <p className="text-sm">
                    {attendanceData.length === 0
                      ? "Your attendance hasn't been recorded yet. Attend classes to see records here."
                      : "No records for the selected subject."}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {filteredData.map((record, idx) => (
                    <div key={idx} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition-colors">
                      <div className={`p-2 rounded-full shrink-0 ${record.status === "present" ? "bg-emerald-100" : "bg-red-100"}`}>
                        {record.status === "present"
                          ? <CheckCircle className="w-5 h-5 text-emerald-600" />
                          : <XCircle className="w-5 h-5 text-red-500" />
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-slate-800">{formatDate(record.date)}</span>
                          {record.subject && record.subject !== "General" && (
                            <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                              <BookOpen className="w-3 h-3" />
                              {record.subject}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {formatTime(record)}
                          {record.department && record.department !== "N/A" && ` · ${record.department}`}
                        </p>
                      </div>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full shrink-0 ${record.status === "present" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"}`}>
                        {record.status === "present" ? "Present" : "Absent"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
