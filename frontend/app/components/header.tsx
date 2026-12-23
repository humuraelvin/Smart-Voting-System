"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { shortAddress } from "@/lib/format";
import { useChain } from "@/providers/chain-provider";
import { AccountSwitcher } from "./account-switcher";
import { AddressAvatar } from "./address-avatar";
import { BallotIcon, MenuIcon, WalletIcon, XIcon } from "./icons";

const NAV = [
  { href: "/", label: "Overview" },
  { href: "/vote", label: "Ballot" },
  { href: "/results", label: "Results" },
  { href: "/ledger", label: "Ledger" },
  { href: "/admin", label: "Admin" },
];

export function Header() {
  const pathname = usePathname();
  const { ready, mode, account, isOwner, connect, walletAvailable } = useChain();
  const [open, setOpen] = useState(false);

  const accountEl = !ready ? (
    <div className="skeleton h-9 w-36" />
  ) : mode === "sim" ? (
    <AccountSwitcher />
  ) : account ? (
    <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-1.5">
      <AddressAvatar address={account} size={22} />
      <span className="mono text-ink">{shortAddress(account)}</span>
      {isOwner && <span className="chip-gold py-0.5">owner</span>}
    </div>
  ) : (
    <button onClick={connect} className="btn-primary" disabled={!walletAvailable}>
      <WalletIcon /> Connect wallet
    </button>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/80 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-ink">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold text-gold-ink">
            <BallotIcon width={20} height={20} />
          </span>
          Smart Voting
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV.map((n) => {
            const active = pathname === n.href;
            return (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined} className={`rounded-lg px-3 py-2 text-sm font-medium transition ${active ? "bg-raised text-ink" : "text-muted hover:text-ink"}`}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden md:block">{accountEl}</div>
        <button className="btn-ghost md:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Toggle menu">
          {open ? <XIcon /> : <MenuIcon />}
        </button>
      </div>
      {open && (
        <div className="border-t border-line/70 bg-bg px-4 pb-4 pt-2 md:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className={`rounded-lg px-3 py-2.5 text-sm font-medium ${pathname === n.href ? "bg-raised text-ink" : "text-muted"}`}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3">{accountEl}</div>
        </div>
      )}
    </header>
  );
}
