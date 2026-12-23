import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ModeBanner } from "@/components/mode-banner";
import { Toaster } from "@/components/toaster";
import { ChainProvider } from "@/providers/chain-provider";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-display", display: "swap", axes: ["opsz", "SOFT"] });

export const metadata: Metadata = {
  title: { default: "Smart Voting System", template: "%s · Smart Voting System" },
  description: "A transparent, tamper-evident election on Ethereum: one address, one vote, public tally. Works with MetaMask or in a simulated chain in your browser.",
  applicationName: "Smart Voting System",
  keywords: ["voting", "ethereum", "solidity", "dapp", "election", "smart contract"],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0e1a" },
    { media: "(prefers-color-scheme: light)", color: "#f7f5f0" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <ChainProvider>
          <ModeBanner />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <Toaster />
        </ChainProvider>
      </body>
    </html>
  );
}
