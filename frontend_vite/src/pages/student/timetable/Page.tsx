

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, ArrowLeft, Clock } from "lucide-react";

export default function StudentTimeTable() {
    const navigate = useNavigate();
    const [timetable, setTimetable] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Attempt to get student details from localStorage
        const studentData = localStorage.getItem("student");
        if (studentData) {
            try {
                const parsed = JSON.parse(studentData);
                // Use department and year from student profile if available
                // Adjust keys based on actual storage format (e.g. department vs dept)
                const dept = parsed.department || "Computer Science";
                const year = parsed.year || "1st Year";
                fetchTimeTable(dept, year);
            } catch (e) {
                console.error("Error parsing student data", e);
                fetchTimeTable("Computer Science", "1st Year");
            }
        } else {
            // Fallback for demo/testing without login
            fetchTimeTable("Computer Science", "1st Year");
        }
    }, []);

    const fetchTimeTable = async (dept: string, year: string) => {
        try {
            const res = await fetch(`http://localhost:5000/api/student/timetable?department=${encodeURIComponent(dept)}&year=${encodeURIComponent(year)}`);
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
                    <div className="text-center py-10">Loading...</div>
                ) : !timetable ? (
                    <div className="text-center py-20 text-slate-500 bg-white rounded-2xl border border-dashed">
                        No timetable uploaded for your class yet.
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="grid grid-cols-7 border-b bg-slate-50 divide-x">
                            <div className="p-4 font-bold text-slate-500 text-sm uppercase tracking-wider">Day / Time</div>
                            {/* Assuming fixed periods for simplicity, or we map dynamically. Let's map dynamically if structure allows.
                                Actually the timetable structure is Day -> List of Periods.
                                Let's list days vertically or horizontally. Horizontal is standard.
                            */}
                            {[1, 2, 3, 4, 5, 6].map(p => (
                                <div key={p} className="p-4 font-bold text-slate-700 text-center">Period {p}</div>
                            ))}
                        </div>

                        <div className="divide-y relative">
                            {days.map(day => (
                                <div key={day} className="grid grid-cols-7 divide-x hover:bg-slate-50 transition-colors">
                                    <div className="p-4 font-bold text-slate-700 bg-slate-50/50 flex items-center justify-center">
                                        {day}
                                    </div>
                                    {/* Helper to find period data */}
                                    {[1, 2, 3, 4, 5, 6].map(p => {
                                        const periods = timetable.schedule[day] || [];
                                        const periodData = periods.find((x: any) => x.period === p);
                                        return (
                                            <div key={p} className="p-3 min-h-[80px] flex flex-col items-center justify-center text-center">
                                                {periodData ? (
                                                    <>
                                                        <span className="font-bold text-indigo-700 text-sm">{periodData.subject}</span>
                                                        <span className="text-xs text-slate-500 mt-1">{periodData.teacher}</span>
                                                    </>
                                                ) : (
                                                    <span className="text-slate-300 text-xs italic">Free</span>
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
