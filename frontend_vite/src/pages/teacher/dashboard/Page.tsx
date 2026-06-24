

import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Search,
  Camera,
  CheckCircle,
  XCircle,
  School,
  Loader2,
  FileText,
  LogOut,
  Calendar
} from "lucide-react";

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const [students, setStudents] = useState<any[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [assignedSubjects, setAssignedSubjects] = useState<string[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("");

  // Verification Modal State
  const [verifyingStudent, setVerifyingStudent] = useState<any | null>(null);
  const [isGroupMode, setIsGroupMode] = useState(false);
  const [groupResults, setGroupResults] = useState<any[]>([]);
  // Notes State
  const [activeTab, setActiveTab] = useState("attendance"); // 'attendance' or 'notes'
  const [notes, setNotes] = useState<any[]>([]);
  const [noteForm, setNoteForm] = useState({
    title: "",
    subject: "",
    content: "", // This will be the link or text content for now
    department: "Computer Science",
    year: "1st Year"
  });
  const [noteStatus, setNoteStatus] = useState("");


  const [verificationStatus, setVerificationStatus] = useState<"idle" | "capturing" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  // Attendance History Modal
  const [viewingAttendance, setViewingAttendance] = useState<any | null>(null);
  const [attendanceHistory, setAttendanceHistory] = useState<any[]>([]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Verify Teacher Access
    const userType = localStorage.getItem("userType");
    if (userType !== "teacher") {
      navigate("/signin");
      return;
    }
    setTeacherName(localStorage.getItem("username") || "Teacher");

    const fetchSubjects = async () => {
      const email = localStorage.getItem('userEmail');

      if (!email) {
        console.error("No email in localStorage");
        return;
      }

      try {
        const url = `http://localhost:5001/api/teacher/subjects?email=${email}`;
        const res = await fetch(url);
        const data = await res.json();

        if (data.success) {
          setAssignedSubjects(data.subjects);
          if (data.subjects.length > 0) {
            if (!selectedSubject) setSelectedSubject(data.subjects[0]);
          }
        } else {
          console.error("API Error", data.error);
        }
      } catch (e: any) {
        console.error("Fetch Error", e.message);
      }
    };

    fetchSubjects();
  }, []);

  // Fetch students when selectedSubject or filters change
  useEffect(() => {
    fetchStudents();
  }, [selectedSubject]);

  useEffect(() => {
    if (search.trim() === "") {
      setFilteredStudents(students);
    } else {
      const lower = search.toLowerCase();
      setFilteredStudents(students.filter(s =>
        s.studentName.toLowerCase().includes(lower) ||
        s.studentId.toLowerCase().includes(lower) ||
        (s.department && s.department.toLowerCase().includes(lower))
      ));
    }
  }, [search, students]);



  const fetchNotes = async () => {
    const email = localStorage.getItem('userEmail');
    if (!email) return;
    try {
      const res = await fetch(`http://localhost:5001/api/teacher/notes?email=${email}`);
      const data = await res.json();
      if (data.success) setNotes(data.notes);
    } catch (e) { console.error(e); }
  };

  const handleUploadNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setNoteStatus("Uploading...");
    try {
      const res = await fetch("http://localhost:5001/api/teacher/upload-note", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...noteForm,
          teacherEmail: localStorage.getItem('userEmail')
        })
      });
      const data = await res.json();
      if (data.success) {
        setNoteStatus("Note Uploaded!");
        setNoteForm({ ...noteForm, title: "", content: "" });
        fetchNotes();
      } else {
        setNoteStatus("Error: " + data.error);
      }
    } catch (e) { setNoteStatus("Failed to upload"); }
  };

  useEffect(() => {
    if (activeTab === 'notes') fetchNotes();
  }, [activeTab]);

  const fetchStudents = async () => {
    const email = localStorage.getItem('userEmail');
    let url = "http://localhost:5001/api/teacher/students";
    const params = new URLSearchParams();
    if (selectedSubject) params.append('subject', selectedSubject);
    if (email) params.append('email', email);

    try {
      const res = await fetch(`${url}?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setStudents(data.students);
        setFilteredStudents(data.students);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAttendanceHistory = async (studentId: string) => {
    try {
      const res = await fetch(`http://localhost:5001/api/teacher/student-attendance?studentId=${studentId}&subject=${selectedSubject}`);
      const data = await res.json();
      if (data.success) {
        setAttendanceHistory(data.history);
      }
    } catch (e) { console.error(e); }
  };

  const openAttendanceModal = (student: any) => {
    setViewingAttendance(student);
    fetchAttendanceHistory(student.studentId);
  };

  const startVerification = (student: any) => {
    setVerifyingStudent(student);
    setIsGroupMode(false);

    setVerificationStatus("idle");
    setStatusMessage("");
    // Delay camera start slightly to allow modal to render
    setTimeout(startCamera, 100);
  };

  const startGroupMode = () => {
    setVerifyingStudent(null);
    setIsGroupMode(true);
    setGroupResults([]);

    setVerificationStatus("idle");
    setStatusMessage("");
    setTimeout(startCamera, 100);
  };

  const startCamera = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera API not available. Use localhost or HTTPS.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      setVerificationStatus("error");
      setStatusMessage(err.message || "Failed to access camera");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
    }

  };

  const closeVerification = () => {
    stopCamera();
    setVerifyingStudent(null);
    setIsGroupMode(false);
  };

  const captureAndVerify = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setVerificationStatus("capturing");

    // Draw frame to canvas
    const ctx = canvasRef.current.getContext("2d");
    if (ctx) {
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      ctx.drawImage(videoRef.current, 0, 0);

      // Get base64 string
      const imageBase64 = canvasRef.current.toDataURL("image/jpeg");

      try {
        let url = "http://localhost:5001/api/teacher/verify-attendance";
        let body: any = {
          image: imageBase64,
          subject: selectedSubject,
          teacherEmail: localStorage.getItem("userEmail")
        };

        if (!selectedSubject) {
          setVerificationStatus("error");
          setStatusMessage("Please select a subject first");
          return;
        }

        if (isGroupMode) {
          url = "http://localhost:5001/api/teacher/mark-group-attendance";
        } else {
          body.studentId = verifyingStudent.studentId;
        }

        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });

        const data = await res.json();

        if (data.success) {
          setVerificationStatus("success");

          if (isGroupMode) {
            setGroupResults(data.marked_students);
            setStatusMessage(`Scanned ${data.total_faces_detected} faces. Marked ${data.marked_students.length} students.`);
          } else {
            setStatusMessage("Attendance Marked! Confidence: " + data.confidence + "%");
            setTimeout(closeVerification, 2000); // Close after success
          }
        } else {
          setVerificationStatus("error");
          setStatusMessage(data.error || "Verification Failed");
        }
      } catch (err) {
        setVerificationStatus("error");
        setStatusMessage("Network Error");
      }
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/signin");
  };

  return (
    <div className="min-h-screen flex flex-col bg-cover bg-center bg-fixed" style={{ backgroundImage: "url('/rural-school-bg.png')" }}>
      {/* Navbar */}
      <nav className="bg-white border-b px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-100 p-2 rounded-lg">
            <School className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">Teacher Portal</h1>
            <p className="text-xs text-slate-500">Welcome, {teacherName}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/teacher/timetable")}
            className="flex items-center gap-2 text-slate-500 hover:text-purple-600 transition-colors mr-4"
          >
            <Calendar className="w-5 h-5" />
            <span className="hidden md:inline">My Timetable</span>
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-slate-500 hover:text-red-500 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="hidden md:inline">Sign Out</span>
          </button>
        </div>
      </nav>

      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        {/* Actions Bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          {/* Subject Dropdown */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 min-w-[250px]">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
              Current Subject ({localStorage.getItem('userEmail')})
            </label>
            <select
              className="w-full font-bold text-slate-800 bg-transparent outline-none cursor-pointer"
              value={selectedSubject}
              onChange={e => setSelectedSubject(e.target.value)}
            >
              {assignedSubjects.length === 0 && <option value="">No Subjects Found</option>}
              {assignedSubjects.map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex-1 flex items-center gap-4">
            <Search className="w-5 h-5 text-slate-400" />
            <input
              placeholder="Search by Name, Reg No, or Department..."
              className="flex-1 outline-none text-slate-700 bg-transparent"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <button
            onClick={startGroupMode}
            className="bg-indigo-600 text-white px-6 py-4 rounded-xl font-semibold hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-lg shadow-indigo-200"
          >
            <Users className="w-5 h-5" />
            Mark Group Attendance
          </button>
        </div>


        {/* TABS */}
        <div className="flex gap-4 mb-6 border-b">
          <button
            onClick={() => setActiveTab('attendance')}
            className={`py-2 px-4 font-medium border-b-2 transition-colors ${activeTab === 'attendance' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-indigo-600'}`}
          >
            Attendance Management
          </button>
          <button
            onClick={() => setActiveTab('notes')}
            className={`py-2 px-4 font-medium border-b-2 transition-colors ${activeTab === 'notes' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-indigo-600'}`}
          >
            Notes & Study Material
          </button>
        </div>

        {activeTab === 'attendance' ? (
          <>


            {/* Student List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStudents.map(student => (
                <div key={student._id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-lg text-slate-800">{student.studentName}</h3>
                      <p className="text-sm code text-purple-600 font-mono bg-purple-50 inline-block px-2 py-1 rounded mt-1">
                        {student.studentId}
                      </p>
                    </div>
                    <div className="bg-slate-100 p-2 rounded-full">
                      <Users className="w-5 h-5 text-slate-500" />
                    </div>
                  </div>

                  <div className="text-sm text-slate-500 mb-6 space-y-1">
                    <p>Dept: {student.department || "N/A"}</p>
                    <p>Year: {student.year || "N/A"}</p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => openAttendanceModal(student)}
                      className="flex-1 bg-white border border-slate-200 text-slate-600 py-3 rounded-xl font-semibold hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <FileText className="w-5 h-5" />
                      History
                    </button>
                    <button
                      onClick={() => startVerification(student)}
                      className="flex-1 bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <Camera className="w-5 h-5" />
                      Verify
                    </button>
                  </div>
                </div>
              ))}

              {filteredStudents.length === 0 && (
                <div className="col-span-full text-center py-10 text-slate-500">
                  No students found matching your search.
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="animate-fadeIn">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Upload Form */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-800">
                  <FileText className="w-6 h-6 text-indigo-600" />
                  Upload Material
                </h2>
                {noteStatus && (
                  <div className={`mb-4 p-3 rounded-lg text-sm ${noteStatus.includes("Error") ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}>
                    {noteStatus}
                  </div>
                )}
                <form onSubmit={handleUploadNote} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1 text-slate-700">Subject</label>
                    <input
                      className="w-full p-3 border rounded-xl"
                      placeholder="e.g. Data Structures"
                      required
                      value={noteForm.subject}
                      onChange={e => setNoteForm({ ...noteForm, subject: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-slate-700">Title</label>
                    <input
                      className="w-full p-3 border rounded-xl"
                      placeholder="e.g. Unit 1 Notes"
                      required
                      value={noteForm.title}
                      onChange={e => setNoteForm({ ...noteForm, title: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1 text-slate-700">Department</label>
                      <select
                        className="w-full p-3 border rounded-xl bg-white"
                        value={noteForm.department}
                        onChange={e => setNoteForm({ ...noteForm, department: e.target.value })}
                      >
                        <option>Computer Science</option>
                        <option>Electronics</option>
                        <option>Mechanical</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1 text-slate-700">Year</label>
                      <select
                        className="w-full p-3 border rounded-xl bg-white"
                        value={noteForm.year}
                        onChange={e => setNoteForm({ ...noteForm, year: e.target.value })}
                      >
                        <option>1st Year</option>
                        <option>2nd Year</option>
                        <option>3rd Year</option>
                        <option>4th Year</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-slate-700">Content / Link</label>
                    <textarea
                      className="w-full p-3 border rounded-xl min-h-[100px]"
                      placeholder="Enter text content or paste a Drive/PDF link..."
                      required
                      value={noteForm.content}
                      onChange={e => setNoteForm({ ...noteForm, content: e.target.value })}
                    />
                  </div>
                  <button className="w-full bg-indigo-600 text-white p-3 rounded-xl font-semibold hover:bg-indigo-700 transition-all">
                    Upload Note
                  </button>
                </form>
              </div>

              {/* Notes List */}
              <div className="lg:col-span-2 space-y-4">
                <h2 className="text-xl font-bold mb-4 text-slate-800">Uploaded Materials</h2>
                {notes.length === 0 ? (
                  <div className="text-center p-10 text-slate-500 bg-slate-50 rounded-xl">
                    No notes uploaded yet.
                  </div>
                ) : (
                  notes.map(note => (
                    <div key={note._id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded text-xs font-bold uppercase tracking-wide">
                            {note.subject}
                          </span>
                          <span className="text-slate-400 text-xs">{note.date_str}</span>
                        </div>
                        <h3 className="font-bold text-lg text-slate-800 mb-1">{note.title}</h3>
                        <p className="text-slate-600 text-sm line-clamp-2">{note.content}</p>
                        <div className="mt-3 flex gap-2 text-xs text-slate-500">
                          <span>Target: {note.department}</span>
                          <span>•</span>
                          <span>{note.year}</span>
                        </div>
                      </div>
                      <button className="p-2 text-slate-400 hover:text-red-500">
                        {/* Delete logic could go here */}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* VERIFICATION MODAL */}
      {(verifyingStudent || isGroupMode) && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
            <div className="p-4 border-b flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg">
                {isGroupMode ? "Classroom Attendance Mode" : `Verifying: ${verifyingStudent.studentName}`}
              </h3>
              <button onClick={closeVerification} className="text-slate-400 hover:text-slate-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 flex flex-col items-center overflow-y-auto">

              {/* Subject Selection (ReadOnly in Individual Mode since filtered by main dropdown) */}
              <div className="w-full mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-1">Attendance For Subject</label>
                <div className="w-full p-2 border rounded-lg bg-slate-100 text-slate-600 font-medium">
                  {selectedSubject || "No Subject Selected"}
                </div>
              </div>

              {/* Camera View */}
              <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden mb-6 group shrink-0">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  className="w-full h-full object-cover transform scale-x-[-1]" // Mirror effect
                />
                <canvas ref={canvasRef} className="hidden" />

                {verificationStatus === "capturing" && (
                  <div className="absolute inset-0 bg-white/50 flex items-center justify-center">
                    <Loader2 className="w-10 h-10 animate-spin text-emerald-600" />
                  </div>
                )}
              </div>

              {/* Status Messages */}
              {statusMessage && (
                <div className={`mb-6 p-3 rounded-lg w-full text-center font-medium ${verificationStatus === "success" ? "bg-green-100 text-green-700" :
                  verificationStatus === "error" ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"
                  }`}>
                  {verificationStatus === "success" && <CheckCircle className="w-5 h-5 inline mr-2" />}
                  {verificationStatus === "error" && <XCircle className="w-5 h-5 inline mr-2" />}
                  {statusMessage}
                </div>
              )}

              {/* Group Results List */}
              {isGroupMode && groupResults.length > 0 && (
                <div className="w-full mb-6 bg-slate-50 rounded-xl p-4 max-h-40 overflow-y-auto">
                  <h4 className="font-bold text-slate-700 mb-2 text-sm uppercase">Marked Present:</h4>
                  <ul className="space-y-2">
                    {groupResults.map((res, idx) => (
                      <li key={idx} className="flex justify-between text-sm p-2 bg-white rounded border">
                        <span className="font-bold text-slate-900">{res.studentName}</span>
                        <span className="text-green-600">{res.status} ({Math.round(res.confidence)}%)</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Action Button */}
              {(!isGroupMode && verificationStatus === "success") ? null : (
                <button
                  onClick={captureAndVerify}
                  disabled={verificationStatus === "capturing" || verificationStatus === "error"}
                  className="w-full py-4 bg-emerald-600 text-white rounded-xl font-bold text-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl active:scale-95 shrink-0"
                >
                  {verificationStatus === "capturing" ? "Processing..." : (isGroupMode ? "Capture Class & Mark All" : "Capture & Verify Face")}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ATTENDANCE HISTORY MODAL */}
      {viewingAttendance && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl h-[80vh] flex flex-col">
            <div className="p-4 border-b flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="font-bold text-lg">{viewingAttendance.studentName}</h3>
                <p className="text-xs text-slate-500">{viewingAttendance.studentId} • {selectedSubject}</p>
              </div>
              <button onClick={() => setViewingAttendance(null)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {attendanceHistory.length === 0 ? (
                <div className="text-center py-10 text-slate-500">
                  No attendance records found for this subject.
                </div>
              ) : (
                <div className="space-y-3">
                  {attendanceHistory.map((record, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="bg-green-100 p-2 rounded-full">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-700">{record.date}</p>
                          <p className="text-xs text-slate-500">{record.time}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold uppercase">
                          Present
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
