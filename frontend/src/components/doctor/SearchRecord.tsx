"use client";

import { useState } from "react";
import { Search, Loader2, FileText, User, ChevronRight, Share2, History, FlaskConical, AlertTriangle } from "lucide-react";

interface Patient {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
}

interface PatientDetails {
    user: Patient;
    documents: any[];
    consultations: any[];
    lab_results: any[];
}

export default function SearchRecord({ onSelectPatient }: { onSelectPatient: (p: any) => void }) {
    const [query, setQuery] = useState("");
    const [searchResults, setSearchResults] = useState<Patient[]>([]);
    const [selectedDetails, setSelectedDetails] = useState<PatientDetails | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSearch = async () => {
        if (!query) return;
        setLoading(true);
        setError("");
        setSearchResults([]);
        setSelectedDetails(null);

        try {
            const token = localStorage.getItem("medichain_token");
            const res = await fetch(`http://localhost:8000/patients/search?name=${query}`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setSearchResults(data);
                if (data.length === 0) setError("Aucun patient trouvé.");
            }
        } catch (err) {
            setError("Erreur de recherche.");
        } finally {
            setLoading(false);
        }
    };

    const fetchDetails = async (patient: Patient) => {
        setLoading(true);
        try {
            const token = localStorage.getItem("medichain_token");
            const res = await fetch(`http://localhost:8000/patients/${patient.id}/details`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            setSelectedDetails(data);
        } catch (err) {
            setError("Impossible de charger le dossier.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-8 rounded-[40px] shadow-xl border border-slate-100 flex flex-col h-full">
            <h3 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-2">
                <Search className="w-7 h-7 text-emerald-600" />
                Recherche Dossier Médical
            </h3>

            <div className="relative mb-6">
                <input 
                    type="text" 
                    placeholder="Nom du patient (ex: Salihi)..." 
                    className="w-full bg-slate-50 border-2 border-slate-100 p-5 rounded-[25px] pr-14 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none font-medium"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                />
                <button 
                    onClick={handleSearch}
                    disabled={loading}
                    className="absolute right-3 top-3 p-3 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 active:scale-95 disabled:opacity-50"
                >
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Search className="w-6 h-6" />}
                </button>
            </div>

            {error && <p className="text-rose-500 text-sm font-bold text-center mb-4">{error}</p>}

            <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
                {/* Search Results List */}
                {searchResults.length > 0 && !selectedDetails && searchResults.map((p) => (
                    <div 
                        key={p.id} 
                        onClick={() => fetchDetails(p)}
                        className="p-4 bg-slate-50 border border-slate-100 rounded-3xl flex items-center justify-between cursor-pointer hover:bg-emerald-50 hover:border-emerald-200 transition-all group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-emerald-600 shadow-sm">
                                <User className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="font-bold text-slate-800">{p.first_name} {p.last_name}</p>
                                <p className="text-xs text-slate-500">{p.email}</p>
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                    </div>
                ))}

                {/* Patient Dossier View */}
                {selectedDetails && (
                    <div className="animate-fade-in space-y-6 pb-4">
                        <div className="flex items-center justify-between">
                            <button onClick={() => setSelectedDetails(null)} className="text-xs font-bold text-slate-400 hover:text-emerald-600 underline">
                                Retour à la recherche
                            </button>
                            <button 
                                onClick={() => onSelectPatient(selectedDetails.user)}
                                className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg shadow-emerald-100"
                            >
                                Nouvelle Consultation
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-emerald-50/50 p-6 rounded-[30px] border border-emerald-100">
                                <h4 className="text-sm font-black text-emerald-800 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <FileText className="w-4 h-4" /> Documents IPFS
                                </h4>
                                <div className="space-y-3">
                                    {selectedDetails.documents.length > 0 ? selectedDetails.documents.map((doc) => (
                                        <div key={doc.id} className="bg-white p-3 rounded-2xl border border-emerald-50 shadow-sm break-all">
                                            <p className="font-bold text-slate-800 text-sm mb-1">{doc.title}</p>
                                            <p className="font-mono text-[10px] text-emerald-600 bg-emerald-50/50 p-2 rounded-lg">{doc.ipfs_hash}</p>
                                        </div>
                                    )) : <p className="text-xs text-slate-400 italic text-center">Aucun document IPFS.</p>}
                                </div>
                            </div>
                            
                            <div className="bg-blue-50/50 p-6 rounded-[30px] border border-blue-100">
                                <h4 className="text-sm font-black text-blue-800 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <FlaskConical className="w-4 h-4" /> Analyses Labo
                                </h4>
                                <div className="space-y-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                                    {selectedDetails.lab_results && selectedDetails.lab_results.length > 0 ? selectedDetails.lab_results.map((lab) => (
                                        <div key={lab.id} className="bg-white p-3 rounded-2xl border border-blue-50 shadow-sm break-words">
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-[10px] text-blue-400 font-bold">{lab.uploaded_at.split('T')[0] || lab.uploaded_at.split(' ')[0]}</span>
                                            </div>
                                            <p className="font-medium text-slate-700 text-sm whitespace-pre-wrap">{lab.result_data}</p>
                                        </div>
                                    )) : <p className="text-xs text-slate-400 italic text-center">Aucune analyse.</p>}
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-50 p-6 rounded-[30px] border border-slate-100 mt-6">
                            <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <History className="w-4 h-4" /> Historique consultations
                            </h4>
                            <div className="space-y-3">
                                {selectedDetails.consultations.length > 0 ? selectedDetails.consultations.map((c) => (
                                    <div key={c.id} className={`bg-white p-4 rounded-2xl border shadow-sm ${c.ai_alert ? 'border-rose-200 shadow-rose-100' : 'border-slate-100'}`}>
                                        <div className="flex justify-between items-center mb-1">
                                            <p className="font-bold text-slate-800 text-sm">{c.diagnosis}</p>
                                            <span className="text-[10px] text-slate-400 font-bold">{c.date.split(' ')[0]}</span>
                                        </div>
                                        <p className="text-[10px] text-slate-500 line-clamp-2 italic mb-3">{c.notes}</p>
                                        
                                        {c.ai_alert && (
                                            <div className="bg-rose-50 text-rose-700 p-2.5 rounded-xl text-xs font-bold flex flex-col gap-1 mt-2 border border-rose-100">
                                                <div className="flex items-center gap-1.5 text-rose-600">
                                                    <AlertTriangle className="w-4 h-4" />
                                                    <span className="uppercase tracking-wider text-[10px]">Alerte IA Détectée</span>
                                                </div>
                                                <span className="text-[11px] leading-relaxed">{c.ai_analysis_result}</span>
                                            </div>
                                        )}
                                    </div>
                                )) : <p className="text-xs text-slate-400 italic text-center">Aucun historique.</p>}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
