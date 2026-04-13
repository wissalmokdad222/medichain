"use client";

import { useState } from "react";
import { X, Send, ClipboardPen, Loader2, BrainCircuit, AlertTriangle, CheckCircle2 } from "lucide-react";

interface Patient {
    id: number;
    first_name: string;
    last_name: string;
}

export default function CreateConsultationModal({ 
    patient, 
    onClose, 
    onSuccess 
}: { 
    patient: Patient; 
    onClose: () => void; 
    onSuccess: () => void;
}) {
    const [notes, setNotes] = useState("");
    const [diagnosis, setDiagnosis] = useState("");
    const [prescription, setPrescription] = useState("");
    const [loading, setLoading] = useState(false);
    const [aiResult, setAiResult] = useState<{ is_critical: boolean, message: string } | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const token = localStorage.getItem("medichain_token");
            const res = await fetch("http://localhost:8000/doctor/consultations", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}` 
                },
                body: JSON.stringify({
                    patient_id: patient.id,
                    notes,
                    diagnosis,
                    prescription
                })
            });
            if (res.ok) {
                const data = await res.json();
                setAiResult({
                    is_critical: data.alert,
                    message: data.analysis_result || "Consultation enregistrée avec succès."
                });
                onSuccess(); // Trigger refresh in background
            }
        } catch (err) {
            console.error("Consultation error:", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[150] p-4 animate-fade-in">
            <div className="bg-white rounded-[40px] shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 animate-slide-up">
                <div className={`p-8 border-b ${aiResult ? (aiResult.is_critical ? 'bg-rose-50 border-rose-100' : 'bg-emerald-50 border-emerald-100') : 'bg-slate-50 border-slate-50'} flex justify-between items-center`}>
                    <div className="flex items-center gap-4">
                        {aiResult ? (
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${aiResult.is_critical ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
                                <CheckCircle2 className="w-6 h-6" />
                            </div>
                        ) : null}
                        <div>
                            <h2 className="text-2xl font-black text-slate-800">
                                {aiResult ? 'Confirmation' : 'Nouvelle Consultation'}
                            </h2>
                            <p className={`${aiResult ? (aiResult.is_critical ? 'text-rose-500 font-bold' : 'text-emerald-500 font-bold') : 'text-slate-500 font-medium'}`}>
                                Patient: {patient.first_name} {patient.last_name}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 bg-white text-slate-400 hover:text-slate-600 rounded-2xl shadow-sm transition-all border border-slate-100 hover:rotate-90">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                
                {aiResult ? (
                    <div className="p-8 space-y-6 text-center animate-fade-in">
                        {aiResult.is_critical ? (
                            <div className="bg-rose-50 border-2 border-rose-100 p-6 rounded-3xl">
                                <AlertTriangle className="w-16 h-16 text-rose-500 mx-auto mb-4" />
                                <h3 className="text-xl font-black text-rose-700 uppercase tracking-widest mb-2">Alerte Critique</h3>
                                <p className="text-slate-700 font-medium">{aiResult.message}</p>
                            </div>
                        ) : (
                            <div className="bg-emerald-50 border-2 border-emerald-100 p-6 rounded-3xl">
                                <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                                <h3 className="text-xl font-black text-emerald-700 uppercase tracking-widest mb-2">Succès</h3>
                                <p className="text-slate-700 font-medium">{aiResult.message}</p>
                            </div>
                        )}
                        <button 
                            onClick={onClose}
                            className={`w-full py-4 rounded-2xl text-white font-black shadow-xl hover:opacity-90 transition-all ${aiResult.is_critical ? 'bg-rose-600 shadow-rose-200' : 'bg-emerald-600 shadow-emerald-200'}`}
                        >
                            Terminer et Fermer
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="p-8 space-y-5 max-h-[70vh] overflow-y-auto custom-scrollbar">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 ml-1">Notes Cliniques</label>
                            <textarea 
                                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl min-h-[100px] focus:ring-2 focus:ring-blue-500 transition-all outline-none text-slate-800 focus:bg-white"
                                placeholder="Décrivez les symptômes..."
                                required
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 ml-1">Diagnostic Proposé</label>
                            <input 
                                type="text"
                                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all outline-none text-slate-800 focus:bg-white"
                                placeholder="Nom de la pathologie..."
                                required
                                value={diagnosis}
                                onChange={(e) => setDiagnosis(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 ml-1 font-black text-blue-600">Prescription Médicale</label>
                            <textarea 
                                className="w-full bg-blue-50/50 border border-blue-100 p-4 rounded-2xl min-h-[100px] focus:ring-2 focus:ring-blue-500 transition-all outline-none text-slate-800 focus:bg-white"
                                placeholder="Médicaments et posologie..."
                                required
                                value={prescription}
                                onChange={(e) => setPrescription(e.target.value)}
                            />
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl text-lg shadow-xl shadow-blue-200 flex items-center justify-center gap-2 hover:bg-blue-700 transition-all disabled:opacity-50 active:scale-95"
                        >
                            {loading ? (
                                <Loader2 className="w-6 h-6 animate-spin" />
                            ) : (
                                <>
                                    <Send className="w-5 h-5" />
                                    Enregistrer la Consultation
                                </>
                            )}
                        </button>

                        <p className="text-center text-xs text-slate-400 font-medium px-6">
                            La consultation sera sécurisée et accessible via le portefeuille Web3 du patient.
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
}
