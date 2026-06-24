
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, ArrowLeft, Loader2 } from "lucide-react";

export default function TeacherTimetable() {
    const navigate = useNavigate();
    const [schedule, setSchedule] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const teacherEmail = localStorage.getItem("userEmail");
        const teacherName = localStorage.getItem("username");

        if (!teacherEmail && !teacherName) {
            setError("Teacher details not found. Please login again.");
            setLoading(false);
            return;
        }

        fetchSchedule(teacherEmail || "", teacherName || "");
    }, []);

    const fetchSchedule = async (email: string, name: string) => {
        try {
            const params = new URLSearchParams();
            if (email) params.append("email", email);
            if (name) params.append("name", name);

            const res = await fetch(`http://localhost:5001/api/teacher-timetable?${params.toString()}`);
            const data = await res.json();

            if (data.success) {
                setSchedule(data.schedule);
            } else {
                setError(data.error || "Failed to load schedule");
            }
        } catch (e) {
            console.error(e);
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    return (
        <div className="min-h-screen bg-slate-50">
            <nav className="bg-white border-b px-6 py-4 flex items-center gap-4 shadow-sm sticky top-0 z-10">
                <button onClick={() => navigate("/teacher/dashboard")} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                    <ArrowLeft className="w-5 h-5 text-slate-600" />
                </button>
                <div className="flex items-center gap-2">
                    <Calendar className="w-6 h-6 text-purple-600" />
                    <h1 className="text-xl font-bold text-slate-800">My Class Schedule</h1>
                </div>
            </nav>

            <main className="p-6 max-w-7xl mx-auto">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 className="w-10 h-10 text-purple-600 animate-spin mb-4" />
                        <p className="text-slate-500">Loading your schedule...</p>
                    </div>
                ) : error ? (
                    <div className="bg-red-50 text-red-700 p-6 rounded-xl border border-red-200 text-center">
                        <p className="font-semibold">{error}</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="mt-4 px-4 py-2 bg-white border border-red-200 rounded-lg hover:bg-red-50 text-sm"
                        >
                            Retry
                        </button>
                    </div>
                ) : !schedule ? (
                    <div className="text-center py-20 text-slate-500 bg-white rounded-2xl border border-dashed border-slate-300">
                        <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                        <p>No schedule found assigned to you.</p>
                    </div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
                        {days.map(day => {
                            const periods = schedule[day] || [];
                            if (periods.length === 0) return null; // Hide empty days or show them differently?

                            return (
                                <div key={day} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
                                    <div className="bg-purple-50 px-6 py-4 border-b border-purple-100 flex justify-between items-center">
                                        <h3 className="font-bold text-purple-900">{day}</h3>
                                        <span className="text-xs bg-white text-purple-700 px-2 py-1 rounded-full font-medium shadow-sm">
                                            {periods.length} Classes
                                        </span>
                                    </div>
                                    <div className="divide-y divide-slate-50 flex-1">
                                        {periods.length > 0 ? periods.map((p: any, idx: number) => (
                                            <div key={idx} className="p-4 hover:bg-slate-50 transition-colors group">
                                                <div className="flex justify-between items-start mb-1">
                                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                                        Period {p.period}
                                                    </span>
                                                    <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                                                        {p.time || "Time N/A"}
                                                    </span>
                                                </div>
                                                <div className="font-semibold text-slate-800 text-lg mb-1">
                                                    {p.subject}
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                                    <span className="w-2 h-2 rounded-full bg-green-400"></span>
                                                    {p.class}
                                                </div>
                                            </div>
                                        )) : (
                                            <div className="p-8 text-center text-slate-400 italic text-sm">
                                                No classes scheduled
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}

                        {/* Show message if all days are empty */}
                        {Object.values(schedule).every((d: any) => d.length === 0) && (
                            <div className="col-span-full text-center py-20 text-slate-500 bg-white rounded-2xl border border-dashed border-slate-300">
                                <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                                <p>You have no classes scheduled for this week.</p>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}
