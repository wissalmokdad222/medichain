"use client";

import { useEffect, useState } from "react";
import { ClipboardList, Stethoscope, AlertCircle, Calendar } from "lucide-react";

interface Consultation {
    id: number;
    notes: string;
    diagnosis: string;
    prescription: string; // Added field
    ai_alert: boolean;
    ai_analysis_result: string;
    date: string;
    doctor?: {
        first_name: string;
        last_name: string;
    }
}

export default function HistoryTimeline() {
    const [history, setHistory] = useState<Consultation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const token = localStorage.getItem("medichain_token");
                const res = await fetch("http://localhost:8000/patient/records", {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const data = await res.json();
                setHistory(data);
            } catch (err) {
                console.error("Error fetching history:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    if (loading) return <div className="p-10 text-center animate-pulse">Chargement de votre historique...</div>;

    return (
        <div className="bg-white p-8 rounded-[40px] shadow-xl border border-slate-100">
            <h2 className="text-3xl font-black text-slate-800 mb-10 flex items-center gap-3">
                <ClipboardList className="w-8 h-8 text-blue-600" />
                Mon Historique Médical
            </h2>

            <div className="space-y-12 relative before:absolute before:left-6 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-100">
                {history.length > 0 ? history.map((item, index) => (
                    <div key={item.id} className="relative pl-16 group">
                        <div className={`absolute left-0 top-1 w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 ${item.ai_alert ? 'bg-rose-600 text-white shadow-rose-200' : 'bg-blue-600 text-white shadow-blue-200'}`}>
                            {item.ai_alert ? <AlertCircle className="w-6 h-6" /> : <Stethoscope className="w-6 h-6" />}
                        </div>
                        
                        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 group-hover:bg-white group-hover:shadow-xl group-hover:border-blue-100 transition-all">
                            <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-2">
                                <h4 className="text-xl font-bold text-slate-800">Consultation avec Dr. {item.doctor?.last_name}</h4>
                                <span className="text-sm font-bold text-slate-400 flex items-center gap-1">
                                    <Calendar className="w-4 h-4" />
                                    {item.date}
                                </span>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Observations</p>
                                    <p className="text-slate-600 text-sm leading-relaxed">{item.notes}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Diagnostic</p>
                                    <p className="text-blue-700 font-bold">{item.diagnosis}</p>
                                </div>
                            </div>

                            {item.prescription && (
                                <div className="mt-4 p-4 bg-blue-50 border border-blue-100 rounded-2xl">
                                    <p className="text-xs font-black text-blue-500 uppercase tracking-widest mb-1 flex items-center gap-1">
                                        📄 Ordonnance / Prescription
                                    </p>
                                    <p className="text-slate-700 text-sm font-semibold">{item.prescription}</p>
                                </div>
                            )}

                            {item.ai_alert && (
                                <div className="mt-4 p-4 bg-rose-50 border border-rose-100 rounded-2xl">
                                    <p className="text-xs font-black text-rose-500 uppercase tracking-widest mb-1">Analyse IA Critique</p>
                                    <p className="text-rose-700 text-sm font-medium">{item.ai_analysis_result}</p>
                                </div>
                            )}
                        </div>
                    </div>
                )) : (
                    <div className="text-center p-12 text-slate-400 italic">
                        Aucune consultation enregistrée pour le moment.
                    </div>
                )}
            </div>
        </div>
    );
}
