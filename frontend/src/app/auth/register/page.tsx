"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Wallet, User, Mail, ArrowRight, ShieldCheck, AlertCircle, Loader2, UserRoundCog, Stethoscope, Building2, KeyRound } from "lucide-react";

type Role = "Patient" | "Doctor" | "Hospital" | "Admin";

const ROLES: { id: Role; label: string; icon: React.ReactNode }[] = [
  { id: "Patient", label: "Patient", icon: <UserRoundCog className="w-5 h-5" /> },
  { id: "Doctor", label: "Médecin", icon: <Stethoscope className="w-5 h-5" /> },
  { id: "Hospital", label: "Hôpital", icon: <Building2 className="w-5 h-5" /> },
];

export default function RegisterPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<Role>("Patient");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [success, setSuccess] = useState(false);

  const connectWallet = async () => {
    const ethereum = (window as any).ethereum;
    if (!ethereum) {
      setErrorMsg("MetaMask n'est pas installé. Veuillez l'installer depuis metamask.io");
      return;
    }
    try {
      await ethereum.request({
        method: "wallet_requestPermissions",
        params: [{ eth_accounts: {} }],
      });
      const accounts: string[] = await ethereum.request({ method: "eth_requestAccounts" });
      if (accounts.length > 0) {
        setWalletAddress(accounts[0].toLowerCase());
        setErrorMsg("");
      }
    } catch {
      setErrorMsg("Connexion au wallet refusée.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress) {
      setErrorMsg("Veuillez d'abord connecter votre wallet MetaMask.");
      return;
    }
    setIsLoading(true);
    setErrorMsg("");

    try {
      const response = await fetch("http://localhost:8000/web3/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address: walletAddress,
          first_name: firstName,
          last_name: lastName,
          email,
          role: selectedRole,
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || "Erreur lors de l'inscription.");
      }

      setSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || "Impossible de contacter le serveur.");
    } finally {
      setIsLoading(false);
    }
  };

  // Success screen
  if (success) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-6 bg-slate-50">
        <div className="w-full max-w-lg bg-white border border-slate-100 rounded-[2rem] shadow-2xl p-10 text-center">
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/30">
            <ShieldCheck className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-3">
            Compte {selectedRole} créé !
          </h1>
          <p className="text-slate-500 mb-6 leading-relaxed">
            Votre identité décentralisée est maintenant liée à votre wallet MetaMask.
          </p>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-8 text-left">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Votre adresse Wallet
            </span>
            <code className="text-sm font-mono text-emerald-700 break-all">{walletAddress}</code>
          </div>
          <button
            id="go-to-login-btn"
            onClick={() => router.push("/auth/login")}
            className="inline-flex items-center justify-center gap-2 w-full h-14 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-lg shadow-lg shadow-emerald-500/30 hover:-translate-y-1 transition-all"
          >
            Se connecter maintenant
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-6 bg-slate-50 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl -z-10" />

      <div className="w-full max-w-4xl bg-white border border-slate-100 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col md:flex-row">

        {/* Left Panel */}
        <div className="md:w-5/12 bg-gradient-to-br from-emerald-500 to-teal-700 p-10 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3" />

          <div className="relative z-10">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
              <Wallet className="w-7 h-7" />
            </div>
            <h2 className="text-3xl font-extrabold mb-4">Rejoignez<br />MediChain</h2>
            <p className="text-emerald-100/90 text-sm leading-relaxed mb-8">
              Créez votre dossier médical décentralisé avec votre propre wallet MetaMask.
              <br /><br />
              <strong>Aucun mot de passe requis.</strong> Votre clé, c'est votre identité.
            </p>

            <div className="space-y-3">
              {[
                "Identité contrôlée par vous seul",
                "Authentification par signature cryptographique",
                "Données médicales sur la blockchain",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-8 relative z-10">
            <Link href="/" className="text-emerald-200 hover:text-white text-sm font-medium transition-colors">
              ← Retour à l'accueil
            </Link>
          </div>
        </div>

        {/* Right Panel: Form */}
        <div className="md:w-7/12 p-10 flex flex-col">
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-slate-900">Créer mon compte</h3>
            <p className="text-slate-500 text-sm mt-1">Liez votre wallet MetaMask à votre profil médical.</p>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-3 bg-red-50 text-red-700 p-4 rounded-xl mb-5 border border-red-100 text-sm">
              <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Wallet connect */}
          <div className="mb-6">
            <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Wallet MetaMask</label>
            {walletAddress ? (
              <div className="flex items-center gap-3 px-4 py-3 bg-emerald-50 border-2 border-emerald-200 rounded-xl">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                <code className="text-sm font-mono text-emerald-800 truncate">{walletAddress}</code>
              </div>
            ) : (
              <button
                id="connect-wallet-register-btn"
                type="button"
                onClick={connectWallet}
                className="w-full flex items-center justify-center gap-3 h-12 rounded-xl border-2 border-dashed border-slate-300 text-slate-600 font-bold hover:border-emerald-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all text-sm"
              >
                <Wallet className="w-5 h-5" />
                Connecter MetaMask
              </button>
            )}
          </div>

          {/* Role selector */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {ROLES.map(({ id, label, icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedRole(id)}
                className={`flex-1 min-w-[100px] py-3 px-2 rounded-xl border-2 flex flex-col items-center justify-center gap-1 font-bold transition-all text-sm ${
                  selectedRole === id
                    ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                    : "border-slate-100 text-slate-500 hover:bg-slate-50"
                }`}
              >
                {icon}
                {label}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 flex-1">
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Prénom</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    id="first-name-input"
                    type="text"
                    placeholder="Jean"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <div className="flex-1">
                <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Nom</label>
                <input
                  required
                  id="last-name-input"
                  type="text"
                  placeholder="Dupont"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Adresse Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  required
                  id="email-input"
                  type="email"
                  placeholder="jean.dupont@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <button
              id="register-submit-btn"
              type="submit"
              disabled={isLoading || !walletAddress}
              className={`w-full group flex items-center justify-center gap-2 h-14 rounded-xl font-bold text-lg transition-all mt-auto ${
                isLoading || !walletAddress
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25 hover:-translate-y-1"
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Création du compte...
                </>
              ) : (
                <>
                  Créer mon Profil Médical
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>

            <p className="text-center text-xs text-slate-400 font-medium">
              Déjà un compte ?{" "}
              <Link href="/auth/login" className="text-emerald-600 font-bold hover:underline">
                Se connecter
              </Link>
            </p>
          </form>
        </div>

      </div>
    </div>
  );
}
