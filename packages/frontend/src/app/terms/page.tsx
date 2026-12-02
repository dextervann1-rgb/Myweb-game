import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "ÒMEGA terms for offline gameplay and optional Base score transactions.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 sm:py-24">
    <Link href="/" className="text-xs font-mono uppercase tracking-widest text-[#60A5FA] hover:text-white">← Return to ÒMEGA</Link>
    <h1 className="mt-8 text-4xl font-black uppercase tracking-tight text-white">Terms of Use</h1>
    <p className="mt-3 text-sm font-mono text-[#D4AF37]">Last updated: December 1, 2026</p>
    <div className="mt-10 space-y-8 text-sm leading-7 text-white/75">
      <section><h2 className="text-xl font-bold text-white">The service</h2><p className="mt-2">ÒMEGA provides an entertainment game with an offline-first survival run. Gameplay can be used without an account, and local scores are not a promise of leaderboard placement, rewards, ownership, or future availability.</p></section>
      <section><h2 className="text-xl font-bold text-white">Wallets and transactions</h2><p className="mt-2">Wallet connection and score submission are optional. You are responsible for your wallet, network selection, gas, protocol fees, and confirming each transaction. Base blockchain transactions are public, generally irreversible, and governed by the applicable wallet and network rules. ÒMEGA does not custody your assets or private keys.</p></section>
      <section><h2 className="text-xl font-bold text-white">No account deletion claim</h2><p className="mt-2">The current app does not create user accounts and therefore does not promise an account deletion workflow. Local browser data can be cleared through browser settings, while public blockchain records cannot be deleted by ÒMEGA.</p></section>
      <section><h2 className="text-xl font-bold text-white">Launch readiness</h2><p className="mt-2">Features, fees, smart-contract behavior, content, and availability may change. These terms and the product require external legal, tax, consumer-protection, smart-contract security, and platform-policy review before commercial launch. Nothing on this site is financial, legal, or investment advice.</p></section>
    </div>
  </main>;
}
