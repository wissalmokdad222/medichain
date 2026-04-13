"use client";

import { useEffect, useState } from "react";
import { User, Calendar } from "lucide-react";

interface Patient {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    last_consultation?: string;
}

export default function PatientList({ onSelect }: { onSelect: (p: Patient) => void }) {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPatients = async () => {
            try {
                const token = localStorage.getItem("medichain_token");
                const res = await fetch("http://localhost:8000/patients", {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const data = await res.json();
                setPatients(data);
            } catch (err) {
                console.error("Error fetching patients:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchPatients();
    }, []);

    if (loading) return <div className="text-slate-500 animate-pulse">Chargement des patients...</div>;

    return (
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 bg-slate-50/50">
                <h3 className="text-xl font-bold text-slate-800">Mes Patients</h3>
            </div>
            <div className="divide-y divide-slate-50">
                {patients.length > 0 ? patients.map((patient) => (
                    <div 
                        key={patient.id} 
                        className="p-4 hover:bg-slate-50 transition-colors cursor-pointer flex items-center justify-between group"
                        onClick={() => onSelect(patient)}
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                                <User className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="font-bold text-slate-800">{patient.first_name} {patient.last_name}</p>
                                <p className="text-sm text-slate-500">{patient.email}</p>
                                <p className="text-[10px] font-bold text-blue-500 mt-1 uppercase tracking-tighter">
                                    Dernière consultation : {patient.last_consultation || "Aucune"}
                                </p>
                            </div>
                        </div>
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                            Consulter
                        </button>
                    </div>
                )) : (
                    <div className="p-10 text-center text-slate-400">Aucun patient trouvé.</div>
                )}
            </div>
        </div>
    );
}
