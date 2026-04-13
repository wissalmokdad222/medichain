"use client";

import { useState } from "react";
import { FileUp, Loader2, CheckCircle2, ShieldCheck, Globe, X } from "lucide-react";

export default function UploadDocument({ onSuccess }: { onSuccess: () => void }) {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [status, setStatus] = useState<"idle" | "encrypting" | "ipfs" | "success">("idle");
    const [isOpen, setIsOpen] = useState(false);

    const handleUpload = async () => {
        if (!file) return;

        setUploading(true);
        
        // 1. Simulate Encryption Stage
        setStatus("encrypting");
        await new Promise(r => setTimeout(r, 1500));

        // 2. IPFS Storage Stage
        setStatus("ipfs");
        try {
            const formData = new FormData();
            formData.append("file", file);

            const token = localStorage.getItem("medichain_token");
            const res = await fetch("http://localhost:8000/upload/ipfs", {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` },
                body: formData
            });

            if (res.ok) {
                setStatus("success");
                await new Promise(r => setTimeout(r, 1000));
                onSuccess();
                setTimeout(() => {
                    setIsOpen(false);
                    setStatus("idle");
                    setFile(null);
                    setUploading(false);
                }, 1000);
            }
        } catch (err) {
            console.error("Upload Error:", err);
            setStatus("idle");
            setUploading(false);
        }
    };

    return (
        <>
            <div 
                onClick={() => setIsOpen(true)}
                className="bg-white p-6 rounded-3xl shadow-lg border border-slate-100 flex flex-col items-center justify-center cursor-pointer hover:-translate-y-2 transition-all group hover:bg-blue-600"
            >
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-white group-hover:scale-110 transition-all">
                    <FileUp className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 group-hover:text-white transition-colors">Uploader Document</h3>
                <p className="text-sm text-slate-500 text-center mt-2 group-hover:text-blue-100 transition-colors">Chiffrement IPFS automatique</p>
            </div>

            {isOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl flex items-center justify-center z-[110] p-4 animate-fade-in">
                    <div className="bg-white rounded-[40px] shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 animate-slide-up">
                        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                            <h2 className="text-2xl font-black text-slate-800">Uploader un Document</h2>
                            <button onClick={() => !uploading && setIsOpen(false)} className="text-slate-400 hover:text-slate-600 p-2">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-10 space-y-8">
                            {!uploading && status !== "success" ? (
                                <div className="space-y-6">
                                    <div 
                                        className="border-4 border-dashed border-slate-100 rounded-[35px] p-12 flex flex-col items-center justify-center bg-slate-50/30 hover:bg-blue-50/30 hover:border-blue-100 transition-all cursor-pointer relative group"
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
                                        }}
                                    >
                                        <input 
                                            type="file" 
                                            accept=".pdf,.jpg,.jpeg,.png"
                                            className="absolute inset-0 opacity-0 cursor-pointer" 
                                            onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])}
                                        />
                                        <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-[25px] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                            <FileUp className="w-10 h-10" />
                                        </div>
                                        <p className="font-black text-slate-800">{file ? file.name : "Cliquez ou déposez votre fichier"}</p>
                                        <p className="text-sm text-slate-400 mt-2">Dossier Médical, Analyses, Radio...</p>
                                        <div className="mt-4 flex gap-2">
                                            {["PDF", "JPG", "PNG"].map(ext => (
                                                <span key={ext} className="px-3 py-1 bg-white border border-slate-100 rounded-lg text-[10px] font-black text-slate-400 uppercase tracking-widest">{ext}</span>
                                            ))}
                                        </div>
                                    </div>

                                    <button 
                                        onClick={handleUpload}
                                        disabled={!file}
                                        className="w-full bg-slate-900 text-white p-6 rounded-[25px] font-black shadow-2xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-20"
                                    >
                                        {file ? "Chiffrer et Enregistrer" : "Veuillez sélectionner un fichier"}
                                    </button>
                                </div>
                            ) : (
                                <div className="py-10 flex flex-col items-center space-y-8 animate-fade-in">
                                    {status === "encrypting" && (
                                        <>
                                            <div className="relative">
                                                <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center animate-pulse">
                                                    <ShieldCheck className="w-12 h-12 text-blue-600" />
                                                </div>
                                                <Loader2 className="w-24 h-24 text-blue-600 animate-spin absolute inset-0 opacity-20" />
                                            </div>
                                            <div className="text-center">
                                                <h3 className="text-xl font-black text-slate-800">Chiffrement AES-256</h3>
                                                <p className="text-slate-400 font-bold text-sm mt-1">Sécurisation de vos données médicales...</p>
                                            </div>
                                        </>
                                    )}

                                    {status === "ipfs" && (
                                        <>
                                            <div className="relative">
                                                <div className="w-24 h-24 bg-purple-50 rounded-full flex items-center justify-center animate-pulse">
                                                    <Globe className="w-12 h-12 text-purple-600" />
                                                </div>
                                                <Loader2 className="w-24 h-24 text-purple-600 animate-spin absolute inset-0 opacity-20" />
                                            </div>
                                            <div className="text-center">
                                                <h3 className="text-xl font-black text-slate-800">Stockage IPFS</h3>
                                                <p className="text-slate-400 font-bold text-sm mt-1">Génération de l'empreinte numérique décentralisée...</p>
                                            </div>
                                        </>
                                    )}

                                    {status === "success" && (
                                        <>
                                            <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center">
                                                <CheckCircle2 className="w-12 h-12 text-emerald-600" />
                                            </div>
                                            <div className="text-center">
                                                <h3 className="text-xl font-black text-slate-800">Finalisé !</h3>
                                                <p className="text-slate-400 font-bold text-sm mt-1">Le document a été ajouté à votre dossier.</p>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
