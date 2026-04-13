"use client";

import { useState } from "react";
import { X, User, Mail, Shield, Check, Loader2 } from "lucide-react";

export default function AdminCreateUserModal({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) {
    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        email: "",
        password: "password123",
        role: "Patient",
        is_verified: true
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            const token = localStorage.getItem("medichain_token");
            const res = await fetch("http://localhost:8000/admin/users", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}` 
                },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                onSuccess();
            } else {
                const data = await res.json();
                setError(data.detail || "Erreur de création.");
            }
        } catch (err) {
            setError("Erreur serveur.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-white rounded-[50px] shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-100 flex flex-col md:flex-row animate-slide-up">
                {/* Left Side: Info */}
                <div className="md:w-1/3 bg-blue-600 text-white p-10 flex flex-col justify-between">
                    <div>
                        <Shield className="w-12 h-12 mb-6" />
                        <h2 className="text-3xl font-black leading-tight">Nouveau Compte</h2>
                        <p className="text-blue-100 mt-4 text-sm font-medium">Inscrivez manuellement un utilisateur sur la plateforme MediChain AI.</p>
                    </div>
                    <div className="space-y-4">
                        <FeatureItem text="Auto-génération Web3 Wallet" />
                        <FeatureItem text="Activation immédiate possible" />
                    </div>
                </div>

                {/* Right Side: Form */}
                <form onSubmit={handleSubmit} className="md:w-2/3 p-10 space-y-6">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Détails de l'utilisateur</span>
                        <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full transition-colors text-slate-400">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {error && <p className="bg-rose-50 text-rose-500 p-4 rounded-2xl text-xs font-bold border border-rose-100">{error}</p>}

                    <div className="grid grid-cols-2 gap-4">
                        <InputGroup label="Prénom" value={formData.first_name} onChange={v => setFormData({...formData, first_name: v})} icon={<User className="w-4 h-4" />} />
                        <InputGroup label="Nom" value={formData.last_name} onChange={v => setFormData({...formData, last_name: v})} icon={<User className="w-4 h-4" />} />
                    </div>

                    <InputGroup label="Email" type="email" value={formData.email} onChange={v => setFormData({...formData, email: v})} icon={<Mail className="w-4 h-4" />} />
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 uppercase ml-1">Rôle</label>
                            <select 
                                className="w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl focus:ring-4 focus:ring-blue-500/10 outline-none font-bold text-slate-800 appearance-none"
                                value={formData.role}
                                onChange={(e) => setFormData({...formData, role: e.target.value})}
                            >
                                <option value="Patient">Patient</option>
                                <option value="Doctor">Médecin</option>
                                <option value="Hospital">Hôpital</option>
                                <option value="Admin">Administrateur</option>
                            </select>
                        </div>
                        <div className="space-y-2 flex flex-col justify-end">
                            <button 
                                type="button"
                                onClick={() => setFormData({...formData, is_verified: !formData.is_verified})}
                                className={`w-full p-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all border-2 ${
                                    formData.is_verified ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-slate-50 border-slate-100 text-slate-400"
                                }`}
                            >
                                {formData.is_verified ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
                                {formData.is_verified ? "Vérifié" : "Non Vérifié"}
                            </button>
                        </div>
                    </div>

                    <p className="text-[10px] text-slate-400 font-medium">Mot de passe par défaut : <span className="font-bold underline">password123</span></p>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-slate-900 text-white p-5 rounded-[25px] font-black shadow-2xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                    >
                        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Créer le profil maintenant"}
                    </button>
                </form>
            </div>
        </div>
    );
}

function InputGroup({ label, value, onChange, type = "text", icon }: { label: string, value: string, onChange: (v: string) => void, type?: string, icon: any }) {
    return (
        <div className="space-y-2">
            <label className="text-xs font-black text-slate-500 uppercase ml-1">{label}</label>
            <div className="relative">
                <div className="absolute left-4 top-4 text-slate-300">{icon}</div>
                <input 
                    type={type} 
                    required
                    className="w-full bg-slate-50 border-2 border-slate-100 p-4 pl-11 rounded-2xl focus:ring-4 focus:ring-blue-500/10 transition-all outline-none font-bold text-slate-800"
                    placeholder={`Saisir ${label}...`}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                />
            </div>
        </div>
    );
}

function FeatureItem({ text }: { text: string }) {
    return (
        <div className="flex items-center gap-3 text-sm font-bold opacity-80">
            <div className="w-2 h-2 bg-blue-300 rounded-full"></div>
            {text}
        </div>
    );
}
