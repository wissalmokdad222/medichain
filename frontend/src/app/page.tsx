"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Shield, Activity, Users, ArrowRight, LockKeyhole, Wallet, Stethoscope, Building2, Network } from "lucide-react";

export default function Home() {
  const [showSplash, setShowSplash] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Start fading out after 2.5 seconds
    const fadeTimer = setTimeout(() => {
      setFadeOut(true);
    }, 2500);
    
    // Completely remove splash screen after 3.5 seconds
    const removeTimer = setTimeout(() => {
      setShowSplash(false);
    }, 3500);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  return (
    <>
      {/* Animated Glowing Splash Screen */}
      {showSplash && (
        <div className={`fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900 transition-opacity duration-1000 ${fadeOut ? 'opacity-0' : 'opacity-100'}`}>
           <div className="flex flex-col items-center">
              <div className="relative">
                <div className="absolute inset-0 bg-emerald-500 blur-[60px] opacity-60 animate-pulse rounded-full w-32 h-32 -left-4 -top-4"></div>
                <Network className="w-24 h-24 text-emerald-400 relative z-10 animate-pulse" style={{ animationDuration: '1.5s' }} />
              </div>
              <h1 className="mt-8 text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200 tracking-[0.2em] drop-shadow-[0_0_20px_rgba(52,211,153,0.6)]">
                MEDICHAIN
              </h1>
              <p className="mt-6 text-emerald-500/80 font-mono tracking-[0.4em] text-sm uppercase">Lancement du Réseau Décentralisé...</p>
              
              {/* Progress bar simulation */}
              <div className="w-48 h-1 bg-slate-800 rounded-full mt-8 overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ animation: "progress 2.5s ease-out forwards" }}></div>
              </div>
              <style jsx>{`
                @keyframes progress {
                  0% { width: 0%; }
                  50% { width: 70%; }
                  100% { width: 100%; }
                }
              `}</style>
           </div>
        </div>
      )}

      {/* Main Content appears smoothly */}
      <div className={`flex flex-col min-h-[calc(100vh-8rem)] font-sans ${fadeOut ? 'animate-fade-in' : 'opacity-0'}`}>
      {/* Dynamic Hero Section */}
      <section className="relative flex-1 flex flex-col lg:flex-row items-center justify-between px-6 md:px-12 py-12 md:py-24 overflow-hidden bg-slate-50">
        
        {/* Animated fluid background shapes */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full blur-[100px] -z-10 translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-to-tr from-emerald-500/20 to-teal-400/20 rounded-full blur-[100px] -z-10 -translate-x-1/4 translate-y-1/4"></div>
        
        {/* Glassmorphism subtle overlay */}
        <div className="absolute inset-0 bg-white/40 backdrop-blur-[100px] -z-10"></div>

        <div className="lg:w-1/2 space-y-8 animate-slide-up z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-sm border border-emerald-100 text-emerald-700 text-sm font-bold uppercase tracking-wider">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
            </span>
            Système 100% Décentralisé
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
            La Santé du Futur, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-400">
              Souveraineté Web3.
            </span>
          </h1>
          
          <p className="text-xl text-slate-600 max-w-xl leading-relaxed">
            MediChain redonne le pouvoir aux patients et sécurise les échanges médicaux grâce à une blockchain inviolable et un stockage décentralisé.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Link 
              href="/auth/register"
              className="group inline-flex items-center justify-center rounded-2xl text-base font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 bg-emerald-600 text-white hover:bg-emerald-700 h-14 px-8 shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/40 hover:-translate-y-1"
            >
              Créer un compte
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link 
              href="/auth/login"
              className="inline-flex items-center justify-center rounded-2xl text-base font-bold transition-all focus-visible:outline-none focus-visible:ring-2 border-2 border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 h-14 px-8 shadow-sm"
            >
              Se Connecter
            </Link>
          </div>
          
          <div className="flex items-center gap-6 pt-8 text-sm text-slate-500 font-medium">
            <div className="flex items-center gap-2">
              <LockKeyhole className="w-5 h-5 text-emerald-500" /> Web3 Native
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-500" /> Chiffrement IPFS
            </div>
          </div>
        </div>

        {/* Hero Image */}
        <div className="lg:w-1/2 mt-16 lg:mt-0 relative animate-fade-in z-10 w-full max-w-2xl px-4 md:px-0">
          <div className="relative aspect-[4/3] rounded-[2.5rem] overflow-hidden shadow-[0_20px_50px_rgba(8,_112,_184,_0.07)] border-[12px] border-white/60 backdrop-blur-3xl transform md:rotate-2 hover:rotate-0 transition-all duration-700 ease-out hover:scale-[1.02]">
            <Image 
              src="/hero.png" 
              alt="Médecins utilisant MediChain"
              fill
              className="object-cover"
              priority
            />
            {/* Floating UI Elements over image */}
            <div className="absolute -bottom-6 -left-6 bg-white p-4 justify-center items-center flex rounded-2xl shadow-xl border border-slate-100 z-20 animate-bounce" style={{animationDuration: '3s'}}>
               <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mr-3">
                 <Shield className="w-6 h-6" />
               </div>
               <div>
                 <p className="text-xs text-slate-500 font-bold uppercase">Statut Réseau</p>
                 <p className="text-sm font-black text-slate-800">100% Décentralisé</p>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modern Features Section */}
      <section id="features" className="py-24 px-6 md:px-12 bg-slate-50">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-slate-900">
              Une architecture décentralisée <br/> pour la sécurité médicale
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard 
              icon={<Shield className="h-8 w-8 text-white" />}
              iconBg="bg-indigo-500"
              title="Blockchain Solidity"
              description="Chaque accès et modification est gravé de manière immuable sur la blockchain."
            />
            <FeatureCard 
              icon={<Network className="h-8 w-8 text-white" />}
              iconBg="bg-emerald-500"
              title="Réseau P2P"
              description="Stockage décentralisé via IPFS garantissant la disponibilité et l'intégrité des données."
            />
            <FeatureCard 
              icon={<Users className="h-8 w-8 text-white" />}
              iconBg="bg-blue-500"
              title="Contrôle Patient"
              description="Le patient est le seul souverain de sa donnée grâce à son portefeuille Web3."
            />
            <FeatureCard 
              icon={<Activity className="h-8 w-8 text-white" />}
              iconBg="bg-teal-500"
              title="Zéro Confiance"
              description="Authentification sécurisée par signature cryptographique sans mot de passe."
            />
          </div>
        </div>
      </section>

      {/* Web3 Visual Section */}
       <section className="py-24 px-6 md:px-12 bg-white">
        <div className="container mx-auto max-w-7xl flex flex-col md:flex-row items-center gap-16">
           <div className="md:w-1/2 relative aspect-square max-w-lg rounded-full overflow-hidden shadow-2xl shadow-emerald-500/20 border-[12px] border-emerald-50">
             <Image 
                src="/medical.png" 
                alt="Données Médicales Décentralisées"
                fill
                className="object-cover"
              />
           </div>
           <div className="md:w-1/2 space-y-6">
              <h2 className="text-4xl font-extrabold text-slate-900">La transparence au service du soin</h2>
              <p className="text-lg text-slate-600 leading-relaxed">
                MediChain utilise les technologies Web3 pour créer un écosystème médical où la donnée n'appartient qu'à vous. Vos fichiers sont chiffrés et distribués sur IPFS, accessibles uniquement avec votre consentement explicite.
              </p>
              <ul className="space-y-4 font-semibold text-slate-700 mt-8">
                <li className="flex items-center gap-3"><span className="p-1 rounded-full bg-emerald-100 text-emerald-600"><CheckIcon /></span> Dossier médical universel et immuable</li>
                <li className="flex items-center gap-3"><span className="p-1 rounded-full bg-emerald-100 text-emerald-600"><CheckIcon /></span> Consentement géré par Smart Contracts</li>
                <li className="flex items-center gap-3"><span className="p-1 rounded-full bg-emerald-100 text-emerald-600"><CheckIcon /></span> Confidentialité absolue par défaut</li>
              </ul>
           </div>
        </div>
       </section>

      {/* How it Works Section */}
      <section className="py-24 px-6 md:px-12 bg-slate-50">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-slate-900 mb-4">
              Comment ça marche ?
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">Un parcours de soin transparent et sécurisé de bout en bout par les technologies décentralisées.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative p-4">
            <div className="relative z-10 flex flex-col items-center text-center bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300 group">
              <div className="w-20 h-20 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-inner border-4 border-white">
                <Wallet className="w-8 h-8" />
              </div>
              <div className="text-indigo-500 font-black text-sm uppercase tracking-widest mb-2">Étape 1</div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Le Patient</h3>
              <p className="text-slate-500 font-medium">S'authentifie via MetaMask et donne l'autorisation de lecture aux professionnels de son choix.</p>
            </div>
            
            <div className="relative z-10 flex flex-col items-center text-center bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300 group mt-0 md:mt-12">
              <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-inner border-4 border-white">
                <Building2 className="w-8 h-8" />
              </div>
              <div className="text-blue-500 font-black text-sm uppercase tracking-widest mb-2">Étape 2</div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">L'Hôpital</h3>
              <p className="text-slate-500 font-medium">Dépose les résultats chiffrés sur le réseau IPFS, assurant une intégrité totale de la donnée.</p>
            </div>

            <div className="relative z-10 flex flex-col items-center text-center bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300 group">
              <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-inner border-4 border-white">
                <Stethoscope className="w-8 h-8" />
              </div>
              <div className="text-emerald-500 font-black text-sm uppercase tracking-widest mb-2">Étape 3</div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Le Médecin</h3>
              <p className="text-slate-500 font-medium">Consulte le dossier unifié et valide les diagnostics en toute confiance grâce à la traçabilité blockchain.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 px-6 md:px-12 bg-slate-900 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl -z-0 translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl -z-0 -translate-x-1/3 translate-y-1/3"></div>
        
        <div className="container mx-auto max-w-4xl text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-black text-white mb-6">
            Prêt à moderniser votre <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">
              expérience médicale
            </span> ?
          </h2>
          <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto font-medium">
            Rejoignez l'écosystème MediChain qui a fait le choix de la sécurité absolue et de la décentralisation.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link 
              href="/auth/register"
              className="group inline-flex items-center justify-center rounded-2xl text-lg font-bold transition-all focus-visible:outline-none bg-emerald-500 text-white hover:bg-emerald-400 h-16 px-10 shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/40 hover:-translate-y-1"
            >
              Créer votre espace Web3
              <ArrowRight className="ml-2 w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      </div>
    </>
  );
}

function FeatureCard({ icon, iconBg, title, description }: { icon: React.ReactNode, iconBg: string, title: string, description: string }) {
  return (
    <div className="flex flex-col p-8 bg-white/70 backdrop-blur-xl rounded-3xl border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] hover:-translate-y-2 hover:bg-white transition-all duration-500 group relative overflow-hidden">
      <div className="absolute -inset-1 bg-gradient-to-r from-emerald-100 to-indigo-100 rounded-[2rem] blur opacity-0 group-hover:opacity-30 transition duration-500"></div>
      <div className="relative z-10">
        <div className={`p-4 rounded-2xl ${iconBg} mb-6 w-16 h-16 flex items-center justify-center shadow-lg transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
          {icon}
        </div>
        <h3 className="text-2xl font-bold mb-3 text-slate-900">{title}</h3>
        <p className="text-slate-500 leading-relaxed font-medium">{description}</p>
      </div>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
  )
}
