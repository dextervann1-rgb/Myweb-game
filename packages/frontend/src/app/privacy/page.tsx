import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description: "ÒMEGA privacy information for local gameplay, wallets, and Base transactions.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 sm:py-24">
    <Link href="/" className="text-xs font-mono uppercase tracking-widest text-[#60A5FA] hover:text-white">← Return to ÒMEGA</Link>
    <h1 className="mt-8 text-4xl font-black uppercase tracking-tight text-white">Privacy</h1>
    <p className="mt-3 text-sm font-mono text-[#D4AF37]">Last updated: December 1, 2026</p>
    <div className="mt-10 space-y-8 text-sm leading-7 text-white/75">
      <section><h2 className="text-xl font-bold text-white">What ÒMEGA stores</h2><p className="mt-2">Gameplay progress, run history, milestones, best scores, sound preferences, and related settings are stored locally in your browser&apos;s local storage. The offline survival run is designed to work without an account or a server profile.</p></section>
      <section><h2 className="text-xl font-bold text-white">Wallets and Base</h2><p className="mt-2">Connecting a wallet is optional. ÒMEGA does not receive or store your private keys or seed phrase. If you choose to submit a score, your wallet provider presents the transaction and the resulting public wallet address, transaction hash, and score activity may be visible on the Base blockchain and BaseScan. Blockchain records are public and cannot be edited by ÒMEGA.</p></section>
      <section><h2 className="text-xl font-bold text-white">Deletion and third parties</h2><p className="mt-2">There is currently no account system and no account deletion claim. Clearing this browser&apos;s site data removes local gameplay data from that browser; it does not remove public blockchain records. Wallet providers, Base, BaseScan, hosting, analytics, or other linked services may have their own privacy policies and data practices.</p></section>
      <section><h2 className="text-xl font-bold text-white">Review status</h2><p className="mt-2">This information describes the current app behavior and is not a substitute for legal advice. Privacy, consumer-protection, blockchain, and platform-policy requirements should receive an external legal and compliance review before commercial launch.</p></section>
    </div>
  </main>;
}
