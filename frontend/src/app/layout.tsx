import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Layout from "@/components/Layout";
import { Web3Provider } from "@/context/Web3Context";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MediChain AI",
  description: "Plateforme décentralisée sécurisée de gestion des dossiers médicaux",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <Web3Provider>
          <Navbar />
          <Layout>{children}</Layout>
        </Web3Provider>
      </body>
    </html>
  );
}
