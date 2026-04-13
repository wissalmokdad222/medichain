"use client";

import { useEffect, useState } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { Users, FileSearch, ShieldAlert, PlusCircle, Activity } from "lucide-react";
import PatientList from "@/components/doctor/PatientList";
import SearchRecord from "@/components/doctor/SearchRecord";
import CriticalAlerts from "@/components/doctor/CriticalAlerts";
import CreateConsultationModal from "@/components/doctor/CreateConsultationModal";

export default function DoctorDashboard() {
    const { address, isConnected } = useWeb3();
    const [selectedPatient, setSelectedPatient] = useState<any>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    useEffect(() => {
        const role = localStorage.getItem("medichain_role");
        if (role !== "Doctor") window.location.href = "/auth/login";
    }, []);

    const handlePatientSelect = (patient: any) => {
        setSelectedPatient(patient);
        setIsModalOpen(true);
    };

    return (
        <div className="min-h-screen bg-slate-50/50 p-8">
            <div className="container mx-auto max-w-7xl animate-fade-in">
                <header className="flex justify-between items-end mb-12 border-b border-slate-200 pb-8">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="bg-blue-600 p-2 rounded-xl text-white shadow-lg shadow-blue-200">
                                <Activity className="w-6 h-6" />
                            </div>
                            <span className="font-black text-blue-600 tracking-tighter text-xl">MediChain Web3</span>
                        </div>
                        <h1 className="text-5xl font-black text-slate-900 tracking-tight">Espace Médecin</h1>
                        <p className="text-slate-500 font-medium mt-2">Gestion décentralisée des diagnostics et sécurisation Blockchain.</p>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Left Column: Patients List */}
                    <div className="lg:col-span-4 space-y-8 h-full">
                        <PatientList onSelect={handlePatientSelect} />
                    </div>

                    {/* Right Column: Search and Alerts */}
                    <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-8 h-full">
                        <SearchRecord onSelectPatient={handlePatientSelect} />
                        <CriticalAlerts key={refreshTrigger} />
                    </div>
                </div>

                {isModalOpen && selectedPatient && (
                    <CreateConsultationModal 
                        patient={selectedPatient} 
                        onClose={() => setIsModalOpen(false)}
                        onSuccess={() => setRefreshTrigger(prev => prev + 1)}
                    />
                )}
            </div>
        </div>
    );
}
