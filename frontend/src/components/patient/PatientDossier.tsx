"use client";

import { useEffect, useState } from "react";
import { 
    ClipboardList, 
    FileText, 
    Beaker, 
    Calendar, 
    User, 
    Search, 
    AlertCircle, 
    Download, 
    ArrowRight,
    X,
    LucideIcon,
    Loader2
} from "lucide-react";

interface RecordData {
    consultations: any[];
    documents: any[];
    lab_results: any[];
}

export default function PatientDossier({ onClose }: { onClose: () => void }) {
    const [activeTab, setActiveTab] = useState<"consultations" | "documents" | "analyses">("consultations");
    const [data, setData] = useState<RecordData>({ consultations: [], documents: [], lab_results: [] });
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("medichain_token");
            const res = await fetch("http://localhost:8000/patient/full-record", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const json = await res.json();
                setData(json);
            }
        } catch (err) {
            console.error("Fetch full record error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100]">
                <div className="bg-white rounded-[40px] p-20 shadow-2xl text-center">
                    <Loader2 className="w-12 h-12 animate-spin mx-auto text-emerald-600 mb-4" />
                    <p className="font-bold text-slate-400 capitalize tracking-widest text-sm">Chargement de votre dossier...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xl flex items-center justify-center z-[100] p-4 md:p-10 animate-fade-in">
            <div className="bg-slate-50 w-full h-full max-w-7xl rounded-[50px] shadow-2xl border border-white/20 overflow-hidden flex flex-col animate-slide-up">
                
                {/* Modal Header */}
                <header className="p-8 md:px-12 bg-white border-b border-slate-100 flex justify-between items-center shrink-0">
                    <div>
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Mon Dossier Médical</h2>
                        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Vision complète de votre état de santé</p>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-4 bg-slate-100 hover:bg-rose-500 hover:text-white rounded-2xl transition-all text-slate-500 shadow-sm"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </header>

                <div className="flex-1 overflow-y-auto p-8 md:p-12 space-y-10 custom-scrollbar">
                    {/* Tab Navigation */}
                    <div className="bg-white p-2 rounded-[30px] shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-wrap gap-2 sticky top-0 z-20">
                        <TabButton 
                            active={activeTab === "consultations"} 
                            onClick={() => setActiveTab("consultations")} 
                            icon={ClipboardList} 
                            label="Consultations" 
                            count={data.consultations.length}
                        />
                        <TabButton 
                            active={activeTab === "documents"} 
                            onClick={() => setActiveTab("documents")} 
                            icon={FileText} 
                            label="Documents IPFS" 
                            count={data.documents.length}
                        />
                        <TabButton 
                            active={activeTab === "analyses"} 
                            onClick={() => setActiveTab("analyses")} 
                            icon={Beaker} 
                            label="Analyses Labo" 
                            count={data.lab_results.length}
                        />
                    </div>

                    {/* Content Area */}
                    <div className="min-h-[400px]">
                        {activeTab === "consultations" && (
                            <div className="space-y-6">
                                {data.consultations.length === 0 ? <EmptyState icon={ClipboardList} msg="Aucune consultation enregistrée." /> : 
                                    data.consultations.map((c, i) => (
                                        <ConsultationCard key={i} consultation={c} />
                                    ))
                                }
                            </div>
                        )}

                        {activeTab === "documents" && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {data.documents.length === 0 ? <div className="col-span-3"><EmptyState icon={FileText} msg="Aucun document IPFS trouvé." /></div> : 
                                    data.documents.map((d, i) => (
                                        <DocumentCard key={i} doc={d} />
                                    ))
                                }
                            </div>
                        )}

                        {activeTab === "analyses" && (
                            <div className="space-y-6">
                                {data.lab_results.length === 0 ? <EmptyState icon={Beaker} msg="Aucun résultat d'analyse pour le moment." /> : 
                                    data.lab_results.map((l, i) => (
                                        <LabResultCard key={i} result={l} />
                                    ))
                                }
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function TabButton({ active, onClick, icon: Icon, label, count }: { active: boolean, onClick: () => void, icon: LucideIcon, label: string, count: number }) {
    return (
        <button 
            onClick={onClick}
            className={`flex items-center gap-3 px-8 py-4 rounded-[22px] font-black transition-all group ${
                active 
                ? "bg-slate-900 text-white shadow-xl shadow-slate-900/20" 
                : "text-slate-500 hover:bg-slate-50"
            }`}
        >
            <Icon className={`w-5 h-5 ${active ? "text-emerald-400" : "text-slate-300 group-hover:text-slate-500"}`} />
            {label}
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-400"}`}>
                {count}
            </span>
        </button>
    );
}

function ConsultationCard({ consultation }: { consultation: any }) {
    return (
        <div className="bg-white rounded-[35px] p-8 shadow-xl shadow-slate-100 border border-slate-50 group hover:border-emerald-200 transition-all">
            <div className="flex flex-col md:flex-row justify-between gap-6 mb-6">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <Calendar className="w-4 h-4 text-emerald-500" />
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{consultation.date}</span>
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 group-hover:text-emerald-700 transition-colors">{consultation.diagnosis}</h3>
                </div>
                {consultation.alert && (
                    <div className="bg-rose-50 px-6 py-3 rounded-2xl border border-rose-100 flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-rose-500" />
                        <div>
                            <p className="text-[10px] font-black text-rose-300 uppercase tracking-widest leading-none mb-1">Alerte</p>
                            <p className="text-xs font-bold text-rose-600">Risque Détecté</p>
                        </div>
                    </div>
                )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Notes du Médecin</p>
                    <p className="text-slate-600 leading-relaxed font-medium">{consultation.notes}</p>
                </div>
                {consultation.prescription && (
                    <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100/50">
                        <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-2">Ordonnance</p>
                        <p className="text-emerald-800 font-bold">{consultation.prescription}</p>
                    </div>
                )}
            </div>

            {consultation.analysis_result && (
                <div className="bg-slate-50 p-6 rounded-[25px] border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Conclusion de l'Analyse</p>
                    <p className="text-sm font-medium text-slate-700">{consultation.analysis_result}</p>
                </div>
            )}
        </div>
    );
}

function DocumentCard({ doc }: { doc: any }) {
    return (
        <div className="bg-white rounded-[30px] p-6 shadow-xl shadow-slate-100 border border-slate-50 flex flex-col items-center text-center group hover:-translate-y-1 transition-all">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition-all">
                <FileText className="w-8 h-8" />
            </div>
            <h4 className="font-black text-slate-800 mb-2">{doc.title}</h4>
            <code className="bg-slate-50 px-3 py-1 rounded-lg text-[10px] text-slate-400 font-mono mb-4 truncate w-full">
                {doc.ipfs_hash}
            </code>
            <button className="w-full py-3 bg-slate-50 text-slate-600 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-900 hover:text-white transition-all">
                <Download className="w-4 h-4" />
                Voir le hash IPFS
            </button>
        </div>
    );
}

function LabResultCard({ result }: { result: any }) {
    return (
        <div className="bg-white rounded-[30px] p-8 shadow-xl shadow-slate-100 border border-slate-50 border-l-8 border-l-blue-600 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
                    <Beaker className="w-7 h-7" />
                </div>
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <Calendar className="w-3 h-3 text-slate-300" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{result.uploaded_at}</span>
                    </div>
                    <h3 className="text-xl font-black text-slate-800">{result.result_data}</h3>
                </div>
            </div>
            <div className="flex items-center gap-3">
                <span className="text-xs font-black text-slate-400 px-4 py-2 bg-slate-50 rounded-full">Signé par l'Hôpital</span>
                <ArrowRight className="w-5 h-5 text-blue-300" />
            </div>
        </div>
    );
}

function EmptyState({ icon: Icon, msg }: { icon: any, msg: string }) {
    return (
        <div className="bg-white rounded-[40px] p-20 shadow-lg border border-slate-50 text-center flex flex-col items-center">
            <div className="w-20 h-20 bg-slate-50 text-slate-200 rounded-[25px] flex items-center justify-center mb-6">
                <Icon className="w-10 h-10" />
            </div>
            <p className="text-slate-400 font-bold text-lg">{msg}</p>
        </div>
    );
}
