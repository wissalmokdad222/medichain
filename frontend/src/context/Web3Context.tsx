"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { ethers, BrowserProvider } from "ethers";

interface Web3ContextType {
    address: string | null;
    isConnected: boolean;
    connectWallet: () => Promise<void>;
    disconnectWallet: () => void;
    error: string | null;
}

const Web3Context = createContext<Web3ContextType>({
    address: null,
    isConnected: false,
    connectWallet: async () => { },
    disconnectWallet: () => { },
    error: null,
});

export const Web3Provider = ({ children }: { children: ReactNode }) => {
    const [address, setAddress] = useState<string | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Check if user is already connected
        const checkConnection = async () => {
            if (typeof window !== "undefined" && (window as any).ethereum) {
                try {
                    const provider = new BrowserProvider((window as any).ethereum);
                    const accounts = await provider.send("eth_accounts", []);
                    if (accounts.length > 0) {
                        setAddress(accounts[0]);
                        setIsConnected(true);
                    }
                } catch (err) {
                    console.error("Failed to check Web3 connection", err);
                }
            }
        };
        checkConnection();
    }, []);

    const connectWallet = async () => {
        if (typeof window !== "undefined" && (window as any).ethereum) {
            try {
                setError(null);
                const provider = new BrowserProvider((window as any).ethereum);
                const accounts = await provider.send("eth_requestAccounts", []);
                if (accounts.length > 0) {
                    setAddress(accounts[0]);
                    setIsConnected(true);
                }
            } catch (err: any) {
                setError(err.message || "Failed to connect wallet");
            }
        } else {
            setError("MetaMask is not installed. Please install it to use Web3 features.");
        }
    };

    const disconnectWallet = () => {
        setAddress(null);
        setIsConnected(false);
    };

    return (
        <Web3Context.Provider value={{ address, isConnected, connectWallet, disconnectWallet, error }}>
            {children}
        </Web3Context.Provider>
    );
};

export const useWeb3 = () => useContext(Web3Context);
