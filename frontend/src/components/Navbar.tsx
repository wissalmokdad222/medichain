"use client";

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useWeb3 } from "@/context/Web3Context";

export default function Navbar() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState("patient");
  const { address, isConnected, connectWallet, disconnectWallet, error } = useWeb3();

  useEffect(() => {
    // Check local storage on mount
    const token = localStorage.getItem("medichain_token");
    const role = localStorage.getItem("medichain_role");
    if (role) setUserRole(role.toLowerCase());
    setIsLoggedIn(!!token);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("medichain_token");
    localStorage.removeItem("medichain_role");
    localStorage.removeItem("medichain_address");
    localStorage.removeItem("medichain_user_id");
    setIsLoggedIn(false);
    disconnectWallet();
    router.push("/");
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl transition-all">
      <div className="container mx-auto flex h-20 items-center px-4 md:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="relative h-12 w-12 overflow-hidden rounded-xl shadow-sm border border-border/50 bg-white">
            <Image
              src="/logo.png"
              alt="MediChain AI Logo"
              fill
              className="object-cover"
              priority
            />
          </div>
          <span className="text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-600">
            MediChain AI
          </span>
        </Link>

        <div className="flex flex-1 items-center justify-end gap-6">
          {error && (
            <div className="absolute top-full right-0 mt-2 p-3 bg-red-50 text-red-600 text-xs font-bold rounded-xl border border-red-100 shadow-lg z-50">
              {error}
            </div>
          )}
          {isLoggedIn ? (
            <>
              <Link href={`/dashboard/${userRole}`} className="text-sm font-bold text-foreground/80 hover:text-emerald-600 transition-colors">
                Mon Espace
              </Link>
              <button onClick={handleLogout} className="inline-flex items-center justify-center rounded-full text-sm font-bold bg-slate-100 text-slate-700 hover:bg-red-50 hover:text-red-600 transition-all h-11 px-6 py-2 border border-slate-200">
                Déconnexion
              </button>
            </>
          ) : (
            <>
              {!isConnected ? (
                <button onClick={connectWallet} className="inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-bold bg-orange-100 text-orange-600 hover:bg-orange-200 h-11 px-6 py-2 transition-all">
                  Connecter MetaMask
                </button>
              ) : (
                <div className="flex items-center gap-2 bg-emerald-50 px-4 py-2 rounded-full border border-emerald-100">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="text-xs font-mono font-bold text-emerald-700">
                    {address?.substring(0, 6)}...{address?.substring(address.length - 4)}
                  </span>
                </div>
              )}
              <Link href="/auth/login" className="text-sm font-bold text-foreground/80 hover:text-emerald-600 transition-colors">
                Se Connecter
              </Link>
              <Link href="/auth/register" className="inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-bold bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5 h-11 px-6 py-2 transition-all">
                S'inscrire
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
