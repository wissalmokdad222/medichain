"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Wallet, ShieldCheck, AlertCircle, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleMetaMaskLogin = async () => {
    setIsLoading(true);
    setErrorMsg("");

    try {
      // 1. Check MetaMask is installed
      const ethereum = (window as any).ethereum;
      if (!ethereum) {
        throw new Error("MetaMask n'est pas installé. Veuillez l'installer depuis metamask.io");
      }

      // 2. Request wallet connection (forcer la sélection du compte)
      await ethereum.request({
        method: "wallet_requestPermissions",
        params: [{ eth_accounts: {} }],
      });
      const accounts: string[] = await ethereum.request({ method: "eth_requestAccounts" });
      if (!accounts || accounts.length === 0) {
        throw new Error("Aucun compte MetaMask sélectionné.");
      }
      const address = accounts[0].toLowerCase();

      // 3. Get the message to sign from backend
      const nonceRes = await fetch(`http://localhost:8000/web3/nonce?address=${address}`);
      if (!nonceRes.ok) throw new Error("Impossible d'obtenir le message de signature.");
      const { message } = await nonceRes.json();

      // 4. Ask user to sign the message
      const signature: string = await ethereum.request({
        method: "personal_sign",
        params: [message, address],
      });

      // 5. Send signature to backend for verification
      const loginRes = await fetch("http://localhost:8000/web3/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, signature, message }),
      });

      if (!loginRes.ok) {
        const err = await loginRes.json();
        throw new Error(err.detail || "Authentification échouée.");
      }

      const data = await loginRes.json();

      // 6. Store token and redirect
      localStorage.setItem("medichain_token", data.access_token);
      localStorage.setItem("medichain_role", data.role);
      localStorage.setItem("medichain_address", data.web3_address);
      localStorage.setItem("medichain_user_id", String(data.id));

      router.push(`/dashboard/${data.role.toLowerCase()}`);

    } catch (err: any) {
      setErrorMsg(err.message || "Erreur de connexion.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-6 bg-slate-50 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl -z-10" />

      <div className="w-full max-w-md bg-white border border-slate-100 rounded-[2rem] shadow-2xl p-10">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-2xl flex items-center justify-center mb-5 shadow-lg shadow-emerald-500/30">
            <Wallet className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900">Connexion</h1>
          <p className="text-slate-500 text-sm mt-2 leading-relaxed">
            Connectez votre portefeuille MetaMask<br />pour accéder à votre espace sécurisé.
          </p>
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="flex items-start gap-3 bg-red-50 text-red-700 p-4 rounded-xl mb-6 border border-red-100 text-sm">
            <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* MetaMask button */}
        <button
          id="metamask-login-btn"
          onClick={handleMetaMaskLogin}
          disabled={isLoading}
          className={`w-full group relative flex items-center justify-center gap-3 h-16 rounded-2xl font-bold text-lg transition-all duration-300 ${
            isLoading
              ? "bg-slate-200 text-slate-400 cursor-not-allowed"
              : "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-xl shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:-translate-y-1 hover:scale-[1.01]"
          }`}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              Connexion en cours...
            </>
          ) : (
            <>
              {/* MetaMask Fox Icon */}
              <svg className="w-7 h-7" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M36.2 3L22.1 13.2l2.5-5.9L36.2 3z" fill="#E2761B" stroke="#E2761B" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M3.8 3l14 10.3-2.4-6.1L3.8 3zM30.9 27.4l-3.8 5.8 8.1 2.2 2.3-7.9-6.6-.1zM2.5 27.5l2.3 7.9 8.1-2.2-3.8-5.8-6.6.1z" fill="#E4761B" stroke="#E4761B" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12.5 17.7L10.3 21l7.7.4-.3-8.2-5.2 4.5zM27.5 17.7l-5.3-4.6-.2 8.3 7.7-.4-2.2-3.3zM12.9 33.2l4.6-2.2-4-3.1-.6 5.3zM22.5 31l4.6 2.2-.6-5.3-4 3.1z" fill="#E4761B" stroke="#E4761B" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Se connecter avec MetaMask
            </>
          )}
        </button>

        {/* Security badges */}
        <div className="flex items-center justify-center gap-6 mt-8 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Décentralisé</span>
          </div>
          <div className="w-px h-4 bg-slate-200" />
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Sécurisé Web3</span>
          </div>
          <div className="w-px h-4 bg-slate-200" />
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Sans mot de passe</span>
          </div>
        </div>

        {/* Register link */}
        <p className="text-center text-sm text-slate-500 mt-8 pt-8 border-t border-slate-100">
          Nouveau sur MediChain ?{" "}
          <Link href="/auth/register" className="font-bold text-emerald-600 hover:underline">
            Créer un compte
          </Link>
        </p>

      </div>
    </div>
  );
}
