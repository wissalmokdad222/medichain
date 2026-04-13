"use client";

import { useEffect, useState } from "react";
import { 
    Activity, Database, Network, Beaker, Send, CheckCircle2,
    Loader2, Users, FileCheck, AlertCircle, Search, X, 
    Clock, ArrowRight, UserRound
} from "lucide-react";

interface Patient {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
}

interface LabResult {
    id: number;
    patient_id: number;
    result_data: string;
    uploaded_at: string;
}

export default function HospitalDashboard() {
    const [activeModal, setActiveModal] = useState<"transmit" | "sih" | "flux" | null>(null);
    const [patients, setPatients] = useState<Patient[]>([]);
    const [results, setResults] = useState<LabResult[]>([]);
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
    const [resultData, setResultData] = useState("");
    const [patientSearch, setPatientSearch] = useState("");
    const [sending, setSending] = useState(false);
    const [sentSuccess, setSentSuccess] = useState(false);
    const [loadingResults, setLoadingResults] = useState(false);

    useEffect(() => {
        const role = localStorage.getItem("medichain_role");
        if (role !== "Hospital") window.location.href = "/auth/login";
    }, []);

    const fetchPatients = async () => {
        try {
            const token = localStorage.getItem("medichain_token");
            const res = await fetch("http://localhost:8000/patients", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setPatients(data);
            }
        } catch { }
    };

    const fetchResults = async () => {
        setLoadingResults(true);
        try {
            const token = localStorage.getItem("medichain_token");
            const res = await fetch("http://localhost:8000/hospital/my-results", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) setResults(await res.json());
        } catch { } finally {
            setLoadingResults(false);
        }
    };

    const openModal = (modal: "transmit" | "sih" | "flux") => {
        setActiveModal(modal);
        if (modal === "transmit") fetchPatients();
        if (modal === "flux") fetchResults();
    };

    const sendResult = async () => {
        if (!selectedPatient || !resultData.trim()) return;
        setSending(true);
        try {
            const token = localStorage.getItem("medichain_token");
            const res = await fetch("http://localhost:8000/hospital/results", {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
                body: JSON.stringify({ patient_id: selectedPatient.id, result_data: resultData })
            });
            if (res.ok) {
                setSentSuccess(true);
                setResultData("");
                setSelectedPatient(null);
                setTimeout(() => setSentSuccess(false), 3000);
            }
        } catch { } finally {
            setSending(false);
        }
    };

    const filteredPatients = patients.filter(p =>
        `${p.first_name} ${p.last_name}`.toLowerCase().includes(patientSearch.toLowerCase()) ||
        p.email.toLowerCase().includes(patientSearch.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            <div className="container mx-auto max-w-6xl animate-fade-in">
                
                {/* Header */}
                <div className="bg-slate-900 text-white p-10 rounded-[50px] shadow-2xl mb-10 relative overflow-hidden">
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center">
                                <Beaker className="w-5 h-5 text-white" />
                            </div>
                            <span className="text-teal-400 font-black tracking-widest text-xs uppercase">MediChain Web3</span>
                        </div>
                        <h1 className="text-5xl font-black tracking-tight">Plateforme Hôpital & Labo</h1>
                        <p className="text-slate-400 font-medium mt-3 text-lg">Gestion décentralisée des flux d'informations et résultats des laboratoires.</p>
                    </div>
                    <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-teal-500/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-[-30px] left-[40%] w-40 h-40 bg-blue-500/10 rounded-full blur-3xl"></div>
                </div>

                {/* 3 Action Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    
                    {/* Card 1: Transmettre Résultats */}
                    <div 
                        onClick={() => openModal("transmit")}
                        className="bg-white p-8 rounded-[40px] shadow-xl border border-slate-100 flex flex-col items-center justify-center cursor-pointer hover:-translate-y-3 transition-all group hover:bg-indigo-600 hover:border-indigo-600 hover:shadow-indigo-200 hover:shadow-2xl"
                    >
                        <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-[25px] flex items-center justify-center mb-6 group-hover:bg-white group-hover:scale-110 transition-all">
                            <Activity className="w-10 h-10" />
                        </div>
                        <h3 className="text-xl font-black text-slate-800 group-hover:text-white transition-colors">Transmettre Résultats</h3>
                        <p className="text-sm text-slate-500 text-center mt-2 group-hover:text-indigo-200 transition-colors">Envoyer les analyses directement au patient</p>
                        <div className="mt-6 flex items-center gap-2 text-xs font-black text-indigo-400 group-hover:text-white transition-colors">
                            <span>Ouvrir le formulaire</span>
                            <ArrowRight className="w-4 h-4" />
                        </div>
                    </div>

                    {/* Card 2: Intégration SIH */}
                    <div 
                        onClick={() => openModal("sih")}
                        className="bg-white p-8 rounded-[40px] shadow-xl border border-slate-100 flex flex-col items-center justify-center cursor-pointer hover:-translate-y-3 transition-all group hover:bg-teal-600 hover:border-teal-600 hover:shadow-teal-200 hover:shadow-2xl"
                    >
                        <div className="w-20 h-20 bg-teal-50 text-teal-600 rounded-[25px] flex items-center justify-center mb-6 group-hover:bg-white group-hover:scale-110 transition-all">
                            <Database className="w-10 h-10" />
                        </div>
                        <h3 className="text-xl font-black text-slate-800 group-hover:text-white transition-colors">Intégration SIH</h3>
                        <p className="text-sm text-slate-500 text-center mt-2 group-hover:text-teal-200 transition-colors">Connexion avec les systèmes existants</p>
                        <div className="mt-6 flex items-center gap-2 text-xs font-black text-teal-400 group-hover:text-white transition-colors">
                            <span>Voir les statistiques</span>
                            <ArrowRight className="w-4 h-4" />
                        </div>
                    </div>

                    {/* Card 3: Flux de Données */}
                    <div 
                        onClick={() => openModal("flux")}
                        className="bg-white p-8 rounded-[40px] shadow-xl border border-slate-100 flex flex-col items-center justify-center cursor-pointer hover:-translate-y-3 transition-all group hover:bg-blue-600 hover:border-blue-600 hover:shadow-blue-200 hover:shadow-2xl"
                    >
                        <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-[25px] flex items-center justify-center mb-6 group-hover:bg-white group-hover:scale-110 transition-all">
                            <Network className="w-10 h-10" />
                        </div>
                        <h3 className="text-xl font-black text-slate-800 group-hover:text-white transition-colors">Flux de Données</h3>
                        <p className="text-sm text-slate-500 text-center mt-2 group-hover:text-blue-200 transition-colors">Supervision des transferts inter-services</p>
                        <div className="mt-6 flex items-center gap-2 text-xs font-black text-blue-400 group-hover:text-white transition-colors">
                            <span>Voir l'historique</span>
                            <ArrowRight className="w-4 h-4" />
                        </div>
                    </div>
                </div>
            </div>

            {/* === MODAL 1: Transmettre Résultats === */}
            {activeModal === "transmit" && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xl flex items-center justify-center z-[100] p-4 animate-fade-in">
                    <div className="bg-white rounded-[50px] shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-100 animate-slide-up">
                        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-indigo-50/50">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center"><Activity className="w-6 h-6" /></div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-800">Transmettre Résultats</h2>
                                    <p className="text-slate-400 text-xs font-bold">Envoi sécurisé vers le dossier patient</p>
                                </div>
                            </div>
                            <button onClick={() => setActiveModal(null)} className="p-3 bg-white hover:bg-rose-50 hover:text-rose-500 rounded-2xl transition-all text-slate-400 border border-slate-100">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-8 space-y-6">
                            {sentSuccess && (
                                <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 p-5 rounded-2xl animate-fade-in">
                                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                                    <p className="text-emerald-700 font-black">Résultat envoyé avec succès !</p>
                                </div>
                            )}

                            {/* Patient Search */}
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Sélectionner le Patient</label>
                                <div className="relative mb-3">
                                    <Search className="absolute left-4 top-4 w-4 h-4 text-slate-300" />
                                    <input type="text" placeholder="Rechercher un patient..." value={patientSearch} onChange={e => setPatientSearch(e.target.value)}
                                        className="w-full bg-slate-50 border-2 border-slate-100 pl-10 p-3.5 rounded-2xl font-medium text-slate-700 outline-none focus:border-indigo-300"
                                    />
                                </div>
                                {selectedPatient ? (
                                    <div className="flex items-center justify-between bg-indigo-50 border border-indigo-100 p-4 rounded-2xl">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-indigo-200 rounded-xl flex items-center justify-center font-black text-indigo-700 text-sm">{selectedPatient.first_name[0]}{selectedPatient.last_name[0]}</div>
                                            <div>
                                                <p className="font-black text-slate-800">{selectedPatient.first_name} {selectedPatient.last_name}</p>
                                                <p className="text-xs text-slate-400">{selectedPatient.email}</p>
                                            </div>
                                        </div>
                                        <button onClick={() => setSelectedPatient(null)} className="text-indigo-400 hover:text-rose-500 transition-colors"><X className="w-4 h-4" /></button>
                                    </div>
                                ) : (
                                    <div className="max-h-48 overflow-y-auto space-y-2">
                                        {filteredPatients.map(p => (
                                            <div key={p.id} onClick={() => setSelectedPatient(p)}
                                                className="flex items-center gap-3 p-3 rounded-2xl border border-slate-100 hover:border-indigo-300 hover:bg-indigo-50 cursor-pointer transition-all"
                                            >
                                                <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center font-black text-slate-500 text-xs">{p.first_name[0]}{p.last_name[0]}</div>
                                                <div>
                                                    <p className="font-bold text-slate-700 text-sm">{p.first_name} {p.last_name}</p>
                                                    <p className="text-xs text-slate-400">{p.email}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Result Data */}
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Données du Résultat</label>
                                <textarea
                                    rows={4}
                                    placeholder="Ex: Glycémie 0.95 g/L — NFS normale — Créatinine 72 µmol/L..."
                                    value={resultData}
                                    onChange={e => setResultData(e.target.value)}
                                    className="w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl font-medium text-slate-700 outline-none focus:border-indigo-300 resize-none"
                                />
                            </div>

                            <button
                                onClick={sendResult}
                                disabled={!selectedPatient || !resultData.trim() || sending}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white p-5 rounded-[20px] font-black flex items-center justify-center gap-3 transition-all disabled:opacity-30 shadow-xl shadow-indigo-200"
                            >
                                {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                                {sending ? "Envoi en cours..." : "Envoyer au Patient"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* === MODAL 2: Intégration SIH === */}
            {activeModal === "sih" && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xl flex items-center justify-center z-[100] p-4 animate-fade-in">
                    <div className="bg-white rounded-[50px] shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-100 animate-slide-up">
                        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-teal-50/50">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-2xl flex items-center justify-center"><Database className="w-6 h-6" /></div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-800">Intégration SIH</h2>
                                    <p className="text-slate-400 text-xs font-bold">Système d'Information Hospitalier</p>
                                </div>
                            </div>
                            <button onClick={() => setActiveModal(null)} className="p-3 bg-white hover:bg-rose-50 hover:text-rose-500 rounded-2xl transition-all text-slate-400 border border-slate-100">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-8 space-y-5">
                            {/* Simulated SIH Connection Status */}
                            <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6 flex items-center gap-4">
                                <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse shrink-0"></div>
                                <div>
                                    <p className="font-black text-emerald-800">Connecté à MediChain SIH Node</p>
                                    <p className="text-xs text-emerald-600 font-medium">Synchronisation active · API v2.4 · Latency: 12ms</p>
                                </div>
                            </div>

                            {/* SIH Stats */}
                            <div className="grid grid-cols-3 gap-4">
                                {[
                                    { label: "Patients Reliés", value: patients.length, color: "bg-teal-50 text-teal-700" },
                                    { label: "Résultats Transmis", value: results.length, color: "bg-blue-50 text-blue-700" },
                                    { label: "Services Actifs", value: 3, color: "bg-purple-50 text-purple-700" },
                                ].map(s => (
                                    <div key={s.label} className={`${s.color} p-5 rounded-3xl text-center`}>
                                        <p className="text-3xl font-black">{s.value}</p>
                                        <p className="text-xs font-bold opacity-70 mt-1">{s.label}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Connection Details */}
                            <div className="bg-slate-50 rounded-3xl p-6 space-y-3">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Modules Connectés</p>
                                {["📦 Module Laboratoire · Actif", "🩺 Module Consultation · Actif", "📁 Module IPFS Documents · Actif", "🔐 Module Auth Web3 · Actif"].map((m, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                                        <p className="text-sm font-bold text-slate-600">{m}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* === MODAL 3: Flux de Données === */}
            {activeModal === "flux" && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xl flex items-center justify-center z-[100] p-4 animate-fade-in">
                    <div className="bg-white rounded-[50px] shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-100 animate-slide-up">
                        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-blue-50/50">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center"><Network className="w-6 h-6" /></div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-800">Flux de Données</h2>
                                    <p className="text-slate-400 text-xs font-bold">Historique complet des transferts</p>
                                </div>
                            </div>
                            <button onClick={() => setActiveModal(null)} className="p-3 bg-white hover:bg-rose-50 hover:text-rose-500 rounded-2xl transition-all text-slate-400 border border-slate-100">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-8 max-h-[70vh] overflow-y-auto space-y-4">
                            {loadingResults ? (
                                <div className="text-center py-20">
                                    <Loader2 className="w-10 h-10 animate-spin mx-auto text-blue-500 mb-4" />
                                    <p className="font-bold text-slate-400">Chargement des transferts...</p>
                                </div>
                            ) : results.length === 0 ? (
                                <div className="text-center py-20">
                                    <Network className="w-14 h-14 mx-auto text-slate-200 mb-4" />
                                    <p className="font-bold text-slate-400 text-lg">Aucun transfert effectué</p>
                                    <p className="text-slate-300 text-sm mt-2">Les résultats transmis apparaîtront ici.</p>
                                </div>
                            ) : results.map((r, i) => (
                                <div key={r.id} className="bg-white border border-slate-100 rounded-[25px] p-5 border-l-8 border-l-blue-500 flex items-center justify-between gap-4 shadow-sm">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                                            <FileCheck className="w-6 h-6 text-blue-500" />
                                        </div>
                                        <div>
                                            <p className="font-black text-slate-800">{r.result_data}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Clock className="w-3 h-3 text-slate-300" />
                                                <p className="text-xs text-slate-400 font-medium">{r.uploaded_at}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <UserRound className="w-4 h-4 text-slate-300" />
                                        <span className="text-xs font-black text-slate-400 px-3 py-1 bg-slate-50 rounded-full">Patient #{r.patient_id}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
