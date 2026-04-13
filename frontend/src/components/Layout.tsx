export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">{children}</main>
      <footer className="border-t py-6 md:py-0">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row px-4 text-center text-sm md:text-left text-muted-foreground">
          <p>© 2026 MediChain AI. Projet Universitaire Sécurité des Données.</p>
          <div className="flex items-center gap-4">
            <span>Next.js</span>
            <span>FastAPI</span>
            <span>Solidity</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
