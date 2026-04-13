"use client";

import { useEffect, useState } from "react";
import { ShieldAlert, AlertTriangle, Clock } from "lucide-react";

interface Consultation {
    id: number;
    notes: string;
    diagnosis: string;
    alert: boolean;
    analysis_result: string;
    date: string;
    patient?: {
        first_name: string;
        last_name: string;
    };
}

export default function CriticalAlerts() {
    const [alerts, setAlerts] = useState<Consultation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAlerts = async () => {
            try {
                const token = localStorage.getItem("medichain_token");
                const res = await fetch("http://localhost:8000/doctor/alerts", {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const data = await res.json();
                setAlerts(data);
            } catch (err) {
                console.error("Error fetching alerts:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchAlerts();
    }, []);

    if (loading) return <div className="p-4 animate-pulse">Analyse des alertes...</div>;

    return (
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-rose-100 flex flex-col h-full bg-gradient-to-br from-white to-rose-50/20">
            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <ShieldAlert className="w-6 h-6 text-rose-600" />
                Alertes de Santé en Temps Réel
            </h3>
            
            <div className="space-y-4">
                {alerts.length > 0 ? alerts.map((alert) => (
                    <div key={alert.id} className="p-4 bg-white border border-rose-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow animate-pulse-slow">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
                                <AlertTriangle className="w-6 h-6" />
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-center mb-1">
                                    <h4 className="font-bold text-slate-800 uppercase tracking-tight text-sm">
                                        Patient: {alert.patient?.first_name} {alert.patient?.last_name}
                                    </h4>
                                    <div className="flex items-center gap-1 text-xs text-slate-400 font-medium">
                                        <Clock className="w-3 h-3" />
                                        {alert.date.split(' ')[0]}
                                    </div>
                                </div>
                                <p className="text-sm font-semibold text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-100 mt-2">
                                    {alert.analysis_result}
                                </p>
                                <div className="mt-3 text-xs text-slate-500 bg-slate-50 p-2 rounded-lg italic">
                                    Note: {alert.notes.substring(0, 50)}...
                                </div>
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="p-10 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-3xl">
                        Aucune alerte critique pour le moment. Tout va bien ! ✅
                    </div>
                )}
            </div>
        </div>
    );
}
