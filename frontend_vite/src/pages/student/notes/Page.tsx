

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Download, ArrowLeft, School } from "lucide-react";

export default function StudentNotes() {
    const navigate = useNavigate();
    const [notes, setNotes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // In a real app we'd get these from user profile
        // For MVP, hardcoding or we'd assume student data is in localStorage or fetch it
        // Let's fetch 'Computer Science' '1st Year' as default for now or pick from a selector
        fetchNotes("Computer Science", "1st Year");
    }, []);

    const fetchNotes = async (dept: string, year: string) => {
        try {
            const res = await fetch(`http://127.0.0.1:5000/api/student/notes?department=${dept}&year=${year}`);
            const data = await res.json();
            if (data.success) setNotes(data.notes);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <nav className="bg-white border-b px-6 py-4 flex items-center gap-4 shadow-sm">
                <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full">
                    <ArrowLeft className="w-5 h-5 text-slate-600" />
                </button>
                <div className="flex items-center gap-2">
                    <FileText className="w-6 h-6 text-amber-600" />
                    <h1 className="text-xl font-bold text-slate-800">Study Materials</h1>
                </div>
            </nav>

            <main className="p-6 max-w-5xl mx-auto">
                {/* Filters could go here */}

                {loading ? (
                    <div className="text-center py-10">Loading...</div>
                ) : notes.length === 0 ? (
                    <div className="text-center py-20 text-slate-500">
                        No notes available for your department yet.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {notes.map(note => (
                            <div key={note._id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all">
                                <div className="flex justify-between items-start mb-4">
                                    <span className="bg-amber-50 text-amber-700 px-3 py-1 rounded-full text-xs font-bold uppercase">
                                        {note.subject}
                                    </span>
                                    <span className="text-xs text-slate-400">{note.date_str}</span>
                                </div>
                                <h3 className="text-lg font-bold text-slate-800 mb-2">{note.title}</h3>
                                <div className="p-4 bg-slate-50 rounded-xl mb-4 text-sm text-slate-600 break-words">
                                    {note.content}
                                </div>
                                <div className="flex items-center justify-between text-xs text-slate-500">
                                    <span>By: {note.teacher_email}</span>
                                    {/* If content is URL, show download/open link */}
                                    {note.content.startsWith('http') && (
                                        <a href={note.content} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-blue-600 font-semibold hover:underline">
                                            <Download className="w-4 h-4" />
                                            Open Resource
                                        </a>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
