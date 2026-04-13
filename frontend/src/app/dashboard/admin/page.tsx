"use client";

import { useEffect, useState } from "react";
import { Shield, Users, UserPlus, CheckCircle, XCircle, Search, Loader2, Trash2, BarChart3, Stethoscope, UserRound, Building2, ShieldAlert } from "lucide-react";
import AdminCreateUserModal from "@/components/admin/AdminCreateUserModal";

interface SystemUser {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
    is_verified: boolean;
    web3_address: string;
}

export default function AdminDashboard() {
    const [users, setUsers] = useState<SystemUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filter, setFilter] = useState("");
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [roleFilter, setRoleFilter] = useState("All");

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("medichain_token");
            const res = await fetch("http://localhost:8000/admin/users", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            setUsers(data);
        } catch (err) {
            console.error("Fetch error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const role = localStorage.getItem("medichain_role");
        if (role !== "Admin") window.location.href = "/auth/login";
        fetchUsers();
    }, []);

    const toggleVerify = async (userId: number) => {
        try {
            const token = localStorage.getItem("medichain_token");
            const res = await fetch(`http://localhost:8000/admin/users/${userId}/verify`, {
                method: "PUT",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) fetchUsers();
        } catch (err) {
            console.error("Verify error:", err);
        }
    };

    const deleteUser = async (userId: number, userName: string) => {
        if (!confirm(`Supprimer définitivement "${userName}" ? Cette action est irréversible.`)) return;
        setDeletingId(userId);
        try {
            const token = localStorage.getItem("medichain_token");
            const res = await fetch(`http://localhost:8000/admin/users/${userId}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) fetchUsers();
            else {
                const err = await res.json();
                alert(err.detail || "Erreur lors de la suppression");
            }
        } catch (err) {
            console.error("Delete error:", err);
        } finally {
            setDeletingId(null);
        }
    };

    // Calculated statistics
    const totalUsers = users.length;
    const doctors = users.filter(u => u.role === "Doctor").length;
    const patients = users.filter(u => u.role === "Patient").length;
    const hospitals = users.filter(u => u.role === "Hospital").length;
    const unverified = users.filter(u => !u.is_verified).length;
    const maxVal = Math.max(doctors, patients, hospitals, 1);

    const filteredUsers = users.filter(u => {
        const matchesSearch = 
            u.first_name.toLowerCase().includes(filter.toLowerCase()) || 
            u.last_name.toLowerCase().includes(filter.toLowerCase()) ||
            u.email.toLowerCase().includes(filter.toLowerCase());
        const matchesRole = roleFilter === "All" || u.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            <div className="container mx-auto max-w-7xl space-y-10 animate-fade-in">
                
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-slate-900 text-white p-10 rounded-[50px] shadow-2xl relative overflow-hidden">
                    <div className="z-10">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                                <Shield className="w-5 h-5" />
                            </div>
                            <span className="text-blue-400 font-black tracking-widest text-xs uppercase">MediChain Admin</span>
                        </div>
                        <h1 className="text-4xl font-black tracking-tight">Gestion Plateforme</h1>
                        <p className="text-slate-400 font-medium mt-2">Contrôle total sur tous les utilisateurs inscrits.</p>
                    </div>
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="z-10 bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-[25px] font-black flex items-center gap-3 transition-all shadow-xl shadow-blue-900/40 active:scale-95"
                    >
                        <UserPlus className="w-6 h-6" />
                        Créer Utilisateur
                    </button>
                    <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-blue-500/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-[-30px] left-[30%] w-40 h-40 bg-purple-500/10 rounded-full blur-3xl"></div>
                </div>

                {/* Stat Cards Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                    <StatCard icon={Users} title="Total" value={totalUsers} color="text-slate-700 bg-white" accent="bg-slate-900" />
                    <StatCard icon={Stethoscope} title="Médecins" value={doctors} color="text-blue-700 bg-blue-50" accent="bg-blue-600" />
                    <StatCard icon={UserRound} title="Patients" value={patients} color="text-emerald-700 bg-emerald-50" accent="bg-emerald-600" />
                    <StatCard icon={ShieldAlert} title="Non Vérifiés" value={unverified} color="text-rose-700 bg-rose-50" accent="bg-rose-600" />
                </div>

                {/* Bar Chart Statistics */}
                <div className="bg-white rounded-[40px] shadow-xl border border-slate-100 p-10">
                    <div className="flex items-center gap-3 mb-8">
                        <BarChart3 className="w-7 h-7 text-blue-600" />
                        <h2 className="text-xl font-black text-slate-800">Répartition par Rôle</h2>
                    </div>
                    <div className="space-y-5">
                        <BarRow label="Médecins" value={doctors} max={maxVal} color="bg-blue-500" textColor="text-blue-700" total={totalUsers} />
                        <BarRow label="Patients" value={patients} max={maxVal} color="bg-emerald-500" textColor="text-emerald-700" total={totalUsers} />
                        <BarRow label="Hôpitaux" value={hospitals} max={maxVal} color="bg-purple-500" textColor="text-purple-700" total={totalUsers} />
                        <BarRow label="Non Vérifiés" value={unverified} max={maxVal} color="bg-rose-400" textColor="text-rose-600" total={totalUsers} />
                    </div>
                </div>

                {/* User List Management Area */}
                <div className="bg-white rounded-[40px] shadow-xl border border-slate-100 overflow-hidden">
                    <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row justify-between gap-4 items-center">
                        <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                            <Users className="w-8 h-8 text-blue-600" />
                            Annuaire des Utilisateurs
                        </h2>
                        <div className="flex gap-3 w-full md:w-auto">
                            {/* Role Filter */}
                            <select
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                                className="bg-slate-50 border-2 border-slate-100 px-4 py-3 rounded-2xl font-bold text-slate-600 outline-none"
                            >
                                <option value="All">Tous</option>
                                <option value="Doctor">Médecins</option>
                                <option value="Patient">Patients</option>
                                <option value="Hospital">Hôpitaux</option>
                                <option value="Admin">Admins</option>
                            </select>
                            <div className="relative flex-1 md:w-80">
                                <input 
                                    type="text" 
                                    placeholder="Rechercher..." 
                                    className="w-full bg-slate-50 border-2 border-slate-100 p-3 rounded-2xl pr-10 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none font-medium"
                                    value={filter}
                                    onChange={(e) => setFilter(e.target.value)}
                                />
                                <Search className="absolute right-4 top-3.5 text-slate-300 w-5 h-5" />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 text-slate-400 text-xs font-black uppercase tracking-widest">
                                <tr>
                                    <th className="p-6">Utilisateur</th>
                                    <th className="p-6">Rôle</th>
                                    <th className="p-6">Web3 Address</th>
                                    <th className="p-6">Status</th>
                                    <th className="p-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="p-20 text-center">
                                            <Loader2 className="w-10 h-10 animate-spin mx-auto text-blue-600 mb-4" />
                                            <p className="font-bold text-slate-400">Chargement des comptes...</p>
                                        </td>
                                    </tr>
                                ) : filteredUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-20 text-center">
                                            <p className="font-bold text-slate-300">Aucun utilisateur trouvé</p>
                                        </td>
                                    </tr>
                                ) : filteredUsers.map((u) => (
                                    <tr key={u.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="p-6">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm ${
                                                    u.role === "Doctor" ? "bg-blue-100 text-blue-600" :
                                                    u.role === "Admin" ? "bg-purple-100 text-purple-600" :
                                                    u.role === "Hospital" ? "bg-orange-100 text-orange-600" :
                                                    "bg-emerald-100 text-emerald-600"
                                                }`}>
                                                    {u.first_name[0]}{u.last_name[0]}
                                                </div>
                                                <div>
                                                    <div className="font-black text-slate-800">{u.first_name} {u.last_name}</div>
                                                    <div className="text-sm text-slate-400">{u.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter ${
                                                u.role === "Admin" ? "bg-purple-100 text-purple-700" :
                                                u.role === "Doctor" ? "bg-blue-100 text-blue-700" :
                                                u.role === "Hospital" ? "bg-orange-100 text-orange-700" :
                                                "bg-emerald-100 text-emerald-700"
                                            }`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="p-6 font-mono text-[10px] text-slate-400 max-w-[130px] truncate">{u.web3_address}</td>
                                        <td className="p-6">
                                            {u.is_verified ? (
                                                <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
                                                    <CheckCircle className="w-4 h-4" /> Vérifié
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 text-rose-500 font-bold text-sm">
                                                    <XCircle className="w-4 h-4" /> En attente
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-6 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button 
                                                    onClick={() => toggleVerify(u.id)}
                                                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                                                        u.is_verified 
                                                        ? "text-rose-500 hover:bg-rose-50 border border-rose-100" 
                                                        : "bg-emerald-600 text-white shadow-lg shadow-emerald-100 hover:scale-105"
                                                    }`}
                                                >
                                                    {u.is_verified ? "Révoquer" : "Valider"}
                                                </button>
                                                <button 
                                                    onClick={() => deleteUser(u.id, `${u.first_name} ${u.last_name}`)}
                                                    disabled={deletingId === u.id}
                                                    className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all border border-transparent hover:border-rose-100 disabled:opacity-50"
                                                    title="Supprimer l'utilisateur"
                                                >
                                                    {deletingId === u.id 
                                                        ? <Loader2 className="w-4 h-4 animate-spin" />
                                                        : <Trash2 className="w-4 h-4" />
                                                    }
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {isModalOpen && (
                    <AdminCreateUserModal 
                        onClose={() => setIsModalOpen(false)} 
                        onSuccess={() => { setIsModalOpen(false); fetchUsers(); }}
                    />
                )}
            </div>
        </div>
    );
}

function StatCard({ icon: Icon, title, value, color, accent }: { icon: any, title: string, value: number, color: string, accent: string }) {
    return (
        <div className={`${color} p-7 rounded-[30px] border border-black/5 shadow-sm flex items-center gap-5`}>
            <div className={`${accent} w-12 h-12 rounded-2xl flex items-center justify-center shrink-0`}>
                <Icon className="w-6 h-6 text-white" />
            </div>
            <div>
                <p className="text-xs font-black uppercase tracking-widest opacity-50 mb-1">{title}</p>
                <p className="text-3xl font-black">{value}</p>
            </div>
        </div>
    );
}

function BarRow({ label, value, max, color, textColor, total }: { label: string, value: number, max: number, color: string, textColor: string, total: number }) {
    const percentage = max === 0 ? 0 : Math.round((value / max) * 100);
    const pct_of_total = total === 0 ? 0 : Math.round((value / total) * 100);
    return (
        <div className="flex items-center gap-5">
            <p className="w-28 text-sm font-black text-slate-500 shrink-0">{label}</p>
            <div className="flex-1 h-8 bg-slate-50 rounded-full overflow-hidden relative">
                <div 
                    className={`h-full ${color} rounded-full transition-all duration-700 ease-out flex items-center justify-end pr-3`}
                    style={{ width: `${Math.max(percentage, 2)}%` }}
                >
                </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
                <span className={`text-xl font-black ${textColor}`}>{value}</span>
                <span className="text-xs text-slate-300 font-bold">({pct_of_total}%)</span>
            </div>
        </div>
    );
}
