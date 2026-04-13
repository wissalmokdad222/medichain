"use client";

import { useEffect, useState } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { FileUp, FileText, Share2, ShieldCheck, Activity, Globe, Loader2 } from "lucide-react";
import UploadDocument from "@/components/patient/UploadDocument";
import PatientDossier from "@/components/patient/PatientDossier";
import ShareAccessModal from "@/components/patient/ShareAccessModal";
import { ethers, Contract } from "ethers";

const CONTRACT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
const CONTRACT_ABI = [
    "function logAccess(string memory _ipfsHash, string memory _action) external"
];

export default function PatientDashboard() {
    const { address, isConnected, connectWallet } = useWeb3();
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [sharing, setSharing] = useState(false);
    const [isDossierOpen, setIsDossierOpen] = useState(false);
    const [isShareOpen, setIsShareOpen] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("medichain_token");
        if (!token) window.location.href = "/auth/login";
    }, []);

    const handleShareAccess = async () => {
        if (!isConnected) {
            await connectWallet();
            return;
        }

        setSharing(true);
        try {
            const provider = new ethers.BrowserProvider((window as any).ethereum);
            const signer = await provider.getSigner();
            const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
            
            // Log access share on blockchain
            const tx = await contract.logAccess("GLOBAL_ACCESS_SHARE", "SHARE_DOCUMENTS_WITH_DOCTORS");
            await tx.wait();
            alert("Accès partagé avec succès sur la Blockchain !");
        } catch (err: any) {
            console.error("Web3 Share Error:", err);
            alert("Erreur Web3: " + (err.reason || err.message));
        } finally {
            setSharing(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50/30 p-8">
            <div className="container mx-auto max-w-7xl animate-fade-in">
                <header className="flex justify-between items-end mb-16 border-b border-slate-200 pb-10">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="bg-emerald-600 p-2 rounded-xl text-white shadow-lg shadow-emerald-200">
                                <Activity className="w-6 h-6" />
                            </div>
                            <span className="font-black text-emerald-600 tracking-tighter text-xl">MediChain Web3</span>
                        </div>
                        <h1 className="text-6xl font-black text-slate-900 tracking-tight">Espace Patient</h1>
                        <p className="text-slate-500 font-medium mt-2 text-lg">Votre santé, votre propriété, sécurisée par le Web3 et la Blockchain.</p>
                    </div>
                    
                    <div className="flex flex-col items-end gap-3">
                        {isConnected ? (
                            <div className="bg-white px-6 py-3 rounded-2xl shadow-xl border border-emerald-100 flex items-center gap-3 animate-slide-left">
                                <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse" />
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Blockchain Connectivity</p>
                                    <p className="font-mono text-xs text-emerald-700 font-bold">{address?.slice(0, 10)}...{address?.slice(-8)}</p>
                                </div>
                            </div>
                        ) : (
                            <button 
                                onClick={connectWallet}
                                className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black shadow-2xl hover:scale-105 transition-all text-sm flex items-center gap-2"
                            >
                                <Globe className="w-5 h-5 text-emerald-400" />
                                Connecter MetaMask
                            </button>
                        )}
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                    {/* Actions */}
                    <UploadDocument onSuccess={() => setRefreshTrigger(prev => prev + 1)} />

                    <div 
                        onClick={() => setIsDossierOpen(true)}
                        className="bg-white p-6 rounded-3xl shadow-lg border border-slate-100 flex flex-col items-center justify-center cursor-pointer hover:-translate-y-2 transition-all group hover:bg-emerald-600"
                    >
                        <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-white group-hover:scale-110 transition-all">
                            <FileText className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 group-hover:text-white transition-colors">Mes Dossiers</h3>
                        <p className="text-sm text-slate-500 text-center mt-2 group-hover:text-emerald-100 transition-colors">Historique décentralisé</p>
                    </div>

                    <div 
                        className="p-6 rounded-3xl shadow-lg border border-slate-100 bg-white flex flex-col items-center justify-center cursor-pointer hover:-translate-y-2 transition-all group hover:bg-purple-600"
                        onClick={() => setIsShareOpen(true)}
                    >
                        <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-white group-hover:scale-110 transition-all">
                            <Share2 className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 group-hover:text-white transition-colors">Partager Accès</h3>
                        <p className="text-sm text-slate-500 text-center mt-2 group-hover:text-purple-100 transition-colors">Smart Contract Web3</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-12">
                     {isDossierOpen && <PatientDossier onClose={() => setIsDossierOpen(false)} />}
                     {isShareOpen && <ShareAccessModal onClose={() => setIsShareOpen(false)} />}
                </div>
            </div>
        </div>
    );
}
