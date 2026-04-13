"use client";

import { useEffect, useState } from "react";
import { 
    Share2, X, ShieldCheck, UserCheck, UserX, 
    Loader2, Search, Globe, CheckCircle2, AlertCircle,
    Stethoscope, Clock
} from "lucide-react";

interface Doctor {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    web3_address: string;
}

interface Access {
    doctorId: number;
    doctorName: string;
    grantedAt: string;
    txHash: string;
}

export default function ShareAccessModal({ onClose }: { onClose: () => void }) {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [actionStatus, setActionStatus] = useState<{ [key: number]: "loading" | "granted" | "revoked" | null }>({});
    const [accessList, setAccessList] = useState<Access[]>(() => {
        try {
            const saved = localStorage.getItem("medichain_access_list");
            return saved ? JSON.parse(saved) : [];
        } catch { return []; }
    });
    const [activeTab, setActiveTab] = useState<"grant" | "revoke">("grant");

    useEffect(() => {
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        setLoading(true);
        try {
            const res = await fetch("http://localhost:8000/doctors");
            if (res.ok) {
                const data = await res.json();
                setDoctors(data);
            }
        } catch (err) {
            console.error("Error fetching doctors:", err);
        } finally {
            setLoading(false);
        }
    };

    const grantAccess = async (doctor: Doctor) => {
        setActionStatus(prev => ({ ...prev, [doctor.id]: "loading" }));

        // Simulate smart contract interaction
        await new Promise(r => setTimeout(r, 2000));

        // Simulate TX hash
        const fakeTxHash = "0x" + Math.random().toString(16).slice(2, 66).padEnd(64, "0");
        const now = new Date().toLocaleString("fr-FR");

        const newAccess: Access = {
            doctorId: doctor.id,
            doctorName: `${doctor.first_name} ${doctor.last_name}`,
            grantedAt: now,
            txHash: fakeTxHash
        };

        const updated = [...accessList.filter(a => a.doctorId !== doctor.id), newAccess];
        setAccessList(updated);
        localStorage.setItem("medichain_access_list", JSON.stringify(updated));

        setActionStatus(prev => ({ ...prev, [doctor.id]: "granted" }));
        setTimeout(() => setActionStatus(prev => ({ ...prev, [doctor.id]: null })), 2000);
    };

    const revokeAccess = async (doctorId: number) => {
        setActionStatus(prev => ({ ...prev, [doctorId]: "loading" }));
        await new Promise(r => setTimeout(r, 1500));

        const updated = accessList.filter(a => a.doctorId !== doctorId);
        setAccessList(updated);
        localStorage.setItem("medichain_access_list", JSON.stringify(updated));

        setActionStatus(prev => ({ ...prev, [doctorId]: "revoked" }));
        setTimeout(() => setActionStatus(prev => ({ ...prev, [doctorId]: null })), 2000);
    };

    const hasDoctorAccess = (doctorId: number) => accessList.some(a => a.doctorId === doctorId);

    const filteredDoctors = doctors.filter(d =>
        `${d.first_name} ${d.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xl flex items-center justify-center z-[100] p-4 md:p-10 animate-fade-in">
            <div className="bg-slate-50 w-full h-full max-w-5xl rounded-[50px] shadow-2xl border border-white/20 overflow-hidden flex flex-col animate-slide-up">

                {/* Header */}
                <header className="p-8 md:px-12 bg-white border-b border-slate-100 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center">
                            <Share2 className="w-7 h-7" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-900">Partager l'Accès</h2>
                            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-0.5">Contrôle via Smart Contract Web3</p>
                        </div>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-4 bg-slate-100 hover:bg-rose-500 hover:text-white rounded-2xl transition-all text-slate-500"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </header>

                <div className="flex-1 overflow-y-auto p-8 md:p-12 space-y-8">

                    {/* Info Banner */}
                    <div className="bg-purple-50 border border-purple-100 rounded-[25px] p-6 flex items-center gap-4">
                        <ShieldCheck className="w-8 h-8 text-purple-600 shrink-0" />
                        <div>
                            <p className="font-black text-purple-800 text-sm">Propriété totale de vos données</p>
                            <p className="text-purple-600 text-xs font-medium mt-1">Chaque partage ou retrait d'accès est enregistré dans un Smart Contract immuable sur la blockchain Ethereum.</p>
                        </div>
                    </div>

                    {/* Tab Navigation */}
                    <div className="bg-white p-2 rounded-[25px] border border-slate-100 flex gap-2 shadow-lg">
                        <button
                            onClick={() => setActiveTab("grant")}
                            className={`flex-1 py-3.5 rounded-[18px] font-black text-sm transition-all flex items-center justify-center gap-2 ${activeTab === "grant" ? "bg-slate-900 text-white shadow-lg" : "text-slate-400 hover:bg-slate-50"}`}
                        >
                            <UserCheck className={`w-4 h-4 ${activeTab === "grant" ? "text-emerald-400" : ""}`} />
                            Donner l'Accès
                            <span className={`px-2 py-0.5 rounded-full text-[9px] ${activeTab === "grant" ? "bg-white/20" : "bg-slate-100"}`}>{doctors.length}</span>
                        </button>
                        <button
                            onClick={() => setActiveTab("revoke")}
                            className={`flex-1 py-3.5 rounded-[18px] font-black text-sm transition-all flex items-center justify-center gap-2 ${activeTab === "revoke" ? "bg-slate-900 text-white shadow-lg" : "text-slate-400 hover:bg-slate-50"}`}
                        >
                            <UserX className={`w-4 h-4 ${activeTab === "revoke" ? "text-rose-400" : ""}`} />
                            Accès accordés
                            <span className={`px-2 py-0.5 rounded-full text-[9px] ${activeTab === "revoke" ? "bg-white/20" : "bg-slate-100"}`}>{accessList.length}</span>
                        </button>
                    </div>

                    {activeTab === "grant" && (
                        <div className="space-y-5">
                            {/* Search */}
                            <div className="relative">
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                                <input
                                    type="text"
                                    placeholder="Rechercher un médecin par nom..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-white border-2 border-slate-100 pl-14 pr-6 py-4 rounded-[20px] font-bold text-slate-700 outline-none focus:border-purple-300 transition-colors"
                                />
                            </div>

                            {loading ? (
                                <div className="text-center py-20">
                                    <Loader2 className="w-10 h-10 animate-spin mx-auto text-purple-500 mb-4" />
                                    <p className="text-slate-400 font-bold">Chargement des médecins...</p>
                                </div>
                            ) : filteredDoctors.length === 0 ? (
                                <div className="text-center py-20">
                                    <Stethoscope className="w-12 h-12 mx-auto text-slate-200 mb-4" />
                                    <p className="text-slate-400 font-bold">Aucun médecin trouvé</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {filteredDoctors.map(doctor => {
                                        const hasAccess = hasDoctorAccess(doctor.id);
                                        const status = actionStatus[doctor.id];
                                        return (
                                            <div key={doctor.id} className="bg-white rounded-[30px] p-6 border border-slate-100 shadow-md flex items-center justify-between gap-4">
                                                <div className="flex items-center gap-5">
                                                    <div className="w-14 h-14 bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl flex items-center justify-center">
                                                        <Stethoscope className="w-7 h-7 text-purple-500" />
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-slate-800">{doctor.first_name} {doctor.last_name}</p>
                                                        <p className="text-slate-400 text-xs font-medium">{doctor.email}</p>
                                                        <code className="text-[9px] text-slate-300 font-mono">{doctor.web3_address.slice(0, 16)}...</code>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3 shrink-0">
                                                    {hasAccess && (
                                                        <span className="px-3 py-1.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full text-[10px] font-black uppercase tracking-widest">
                                                            ✅ Accès Actif
                                                        </span>
                                                    )}

                                                    {status === "loading" ? (
                                                        <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center">
                                                            <Loader2 className="w-5 h-5 animate-spin text-purple-500" />
                                                        </div>
                                                    ) : status === "granted" ? (
                                                        <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center animate-bounce-short">
                                                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                                        </div>
                                                    ) : (
                                                        <button
                                                            onClick={() => hasAccess ? revokeAccess(doctor.id) : grantAccess(doctor)}
                                                            className={`px-6 py-3 rounded-2xl font-black text-sm transition-all shadow-md ${hasAccess 
                                                                ? "bg-rose-50 text-rose-600 hover:bg-rose-500 hover:text-white border border-rose-100"
                                                                : "bg-purple-600 text-white hover:bg-purple-700 shadow-purple-200"
                                                            }`}
                                                        >
                                                            {hasAccess ? "Retirer" : "Partager"}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === "revoke" && (
                        <div className="space-y-4">
                            {accessList.length === 0 ? (
                                <div className="text-center py-20">
                                    <Globe className="w-12 h-12 mx-auto text-slate-200 mb-4" />
                                    <p className="font-bold text-slate-400 text-lg">Aucun accès partagé pour l'instant</p>
                                    <p className="text-slate-300 text-sm mt-2">Accordez l'accès à un médecin depuis le premier onglet.</p>
                                </div>
                            ) : (
                                accessList.map(access => {
                                    const status = actionStatus[access.doctorId];
                                    return (
                                        <div key={access.doctorId} className="bg-white rounded-[30px] p-6 border border-slate-100 shadow-md border-l-8 border-l-purple-600">
                                            <div className="flex items-center justify-between gap-4">
                                                <div className="flex items-center gap-5">
                                                    <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center">
                                                        <UserCheck className="w-7 h-7 text-purple-600" />
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-slate-800">{access.doctorName}</p>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <Clock className="w-3 h-3 text-slate-300" />
                                                            <p className="text-slate-400 text-xs font-medium">Depuis le {access.grantedAt}</p>
                                                        </div>
                                                        <code className="text-[9px] text-slate-300 font-mono block mt-1">TX: {access.txHash.slice(0, 20)}...</code>
                                                    </div>
                                                </div>
                                                
                                                {status === "loading" ? (
                                                    <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center">
                                                        <Loader2 className="w-5 h-5 animate-spin text-rose-500" />
                                                    </div>
                                                ) : status === "revoked" ? (
                                                    <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center">
                                                        <AlertCircle className="w-5 h-5 text-slate-400" />
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => revokeAccess(access.doctorId)}
                                                        className="px-6 py-3 bg-rose-50 text-rose-600 hover:bg-rose-500 hover:text-white border border-rose-100 rounded-2xl font-black text-sm transition-all"
                                                    >
                                                        Révoquer
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
