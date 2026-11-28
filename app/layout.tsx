import Image from "next/image";
import type { Metadata } from "next";
import AppNav from "@/components/AppNav";
import { CasinoProvider } from "@/components/CasinoProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Diamond Casino Demo",
  description: "Demo casino app without real-money features"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de">
      <body>
        <CasinoProvider>
          <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-5">
            <div className="logo-block">
              <Image src="/diamond-logo.svg" alt="Diamond Casino Logo" width={320} height={84} className="logo-image" priority />
              <h1 className="logo-title sr-only">Diamond Casino</h1>
            </div>
            <AppNav />
          </header>
          {children}
          <footer className="muted pb-6 pt-2 text-center">Nur zu Lern- und Demo-Zwecken. Keine Echtgeldfunktionen.</footer>
        </CasinoProvider>
      </body>
    </html>
  );
}
