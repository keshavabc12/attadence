

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, ArrowLeft, Clock } from "lucide-react";

export default function StudentTimeTable() {
    const navigate = useNavigate();
    const [timetable, setTimetable] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Try to get department/year from localStorage (set at sign-in)
        const dept = localStorage.getItem("studentDepartment");
        const year = localStorage.getItem("studentYear");
        const division = localStorage.getItem("studentDivision") || "";

        if (dept && year) {
            fetchTimeTable(dept, year, division);
        } else {
            // Fallback: fetch student profile from API to get department/year
            const email = localStorage.getItem("userEmail");
            if (email) {
                fetch(`http://localhost:5001/api/students?user_email=${encodeURIComponent(email)}`)
                    .then(r => r.json())
                    .then(data => {
                        if (data.success && data.students && data.students.length > 0) {
                            const s = data.students[0];
                            const d = s.department || "Computer Science";
                            const y = s.year || "1st Year";
                            const div = s.division || "";
                            // Cache for future use
                            localStorage.setItem("studentDepartment", d);
                            localStorage.setItem("studentYear", y);
                            if (div) localStorage.setItem("studentDivision", div);
                            fetchTimeTable(d, y, div);
                        } else {
                            fetchTimeTable("Computer Science", "1st Year", "");
                        }
                    })
                    .catch(() => fetchTimeTable("Computer Science", "1st Year", ""));
            } else {
                fetchTimeTable("Computer Science", "1st Year", "");
            }
        }
    }, []);

    const fetchTimeTable = async (dept: string, year: string, division: string) => {
        try {
            let url = `http://localhost:5001/api/student/timetable?department=${encodeURIComponent(dept)}&year=${encodeURIComponent(year)}`;
            if (division) {
                url += `&division=${encodeURIComponent(division)}`;
            }
            const res = await fetch(url);
            const data = await res.json();
            if (data.success) {
                setTimetable(data.timetable);
            } else {
                setTimetable(null);
            }
        } catch (e) { console.error(e); setTimetable(null); }
        finally { setLoading(false); }
    };

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    return (
        <div className="min-h-screen bg-slate-50">
            <nav className="bg-white border-b px-6 py-4 flex items-center gap-4 shadow-sm">
                <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full">
                    <ArrowLeft className="w-5 h-5 text-slate-600" />
                </button>
                <div className="flex items-center gap-2">
                    <Calendar className="w-6 h-6 text-emerald-600" />
                    <h1 className="text-xl font-bold text-slate-800">Class Timetable</h1>
                </div>
            </nav>

            <main className="p-6 max-w-6xl mx-auto overflow-x-auto">
                {loading ? (
                    <div className="text-center py-20">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                        <p className="text-slate-500">Fetching your class timetable...</p>
                    </div>
                ) : !timetable ? (
                    <div className="text-center py-20 text-slate-500 bg-white rounded-2xl border border-dashed border-slate-300">
                        <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                        <h3 className="text-lg font-medium text-slate-700">No Timetable Available</h3>
                        <p className="mt-2">It seems your class schedule hasn't been uploaded yet.</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-4 border-b bg-emerald-50/50 flex justify-between items-center">
                            <div>
                                <h2 className="font-bold text-slate-800 text-lg">
                                    {timetable.department} <span className="text-slate-400 mx-2">|</span> {timetable.division ? `Division ${timetable.division}` : ""} {timetable.year}
                                </h2>
                            </div>
                            <div className="text-sm text-slate-500 flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                {new Date().toLocaleDateString(undefined, { weekday: 'long' })}
                            </div>
                        </div>
                        <div className="grid grid-cols-7 border-b bg-slate-50 text-slate-500 font-bold text-sm">
                            <div className="p-4 uppercase tracking-wider">Day / Period</div>
                            {[1, 2, 3, 4, 5, 6].map(p => (
                                <div key={p} className="p-4 text-center">Period {p}</div>
                            ))}
                        </div>

                        <div className="divide-y relative">
                            {days.map(day => (
                                <div key={day} className="grid grid-cols-7 divide-x hover:bg-slate-50 transition-colors">
                                    <div className="p-4 font-bold text-slate-700 bg-slate-50/50 flex items-center justify-center">
                                        {day}
                                    </div>
                                    {[1, 2, 3, 4, 5, 6].map(p => {
                                        const periods = timetable.schedule[day] || [];
                                        const periodData = periods.find((x: any) => x.period === p);
                                        return (
                                            <div key={p} className="p-3 min-h-[100px] flex flex-col items-center justify-center text-center">
                                                {periodData ? (
                                                    <>
                                                        <span className="font-bold text-emerald-700 text-sm pointer-events-none select-none">{periodData.subject}</span>
                                                        <span className="text-xs text-slate-500 mt-1">{periodData.teacher}</span>
                                                        <span className="text-[10px] text-slate-400 mt-1 bg-slate-100 px-1.5 rounded">{periodData.time || "1hr"}</span>
                                                    </>
                                                ) : (
                                                    <span className="text-slate-200 text-xs italic">-</span>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
