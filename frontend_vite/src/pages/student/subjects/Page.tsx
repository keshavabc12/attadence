

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, ArrowLeft, CheckCircle } from "lucide-react";

export default function StudentSubjects() {
    const navigate = useNavigate();
    const [subjects, setSubjects] = useState<any[]>([]);

    useEffect(() => {
        const sid = localStorage.getItem("studentId");
        if (sid) fetchSubjects(sid);
    }, []);

    const fetchSubjects = async (sid: string) => {
        try {
            const res = await fetch(`http://localhost:5001/api/student/subjects?studentId=${sid}`);
            const data = await res.json();
            if (data.success) setSubjects(data.subjects);
        } catch (e) { console.error(e); }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <nav className="bg-white border-b px-6 py-4 flex items-center gap-4 shadow-sm">
                <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full">
                    <ArrowLeft className="w-5 h-5 text-slate-600" />
                </button>
                <div className="flex items-center gap-2">
                    <BookOpen className="w-6 h-6 text-purple-600" />
                    <h1 className="text-xl font-bold text-slate-800">My Subjects</h1>
                </div>
            </nav>

            <main className="p-6 max-w-4xl mx-auto">
                {subjects.length === 0 ? (
                    <div className="text-center py-20 text-slate-500">
                        No subjects enrolled yet. Ask your teacher to enroll you.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {subjects.map((sub, idx) => (
                            <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="bg-purple-100 p-3 rounded-xl">
                                        <BookOpen className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-800">{sub.subject}</h3>
                                        <p className="text-sm text-slate-500">Enrolled by {sub.teacher_email || "Admin"}</p>
                                    </div>
                                </div>
                                <div className="text-green-600 flex items-center gap-2 text-sm font-medium bg-green-50 px-3 py-1 rounded-full">
                                    <CheckCircle className="w-4 h-4" />
                                    Active
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
