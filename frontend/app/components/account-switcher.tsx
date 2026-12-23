"use client";

import { useEffect, useRef, useState } from "react";
import { shortAddress } from "@/lib/format";
import { useChain } from "@/providers/chain-provider";
import { AddressAvatar } from "./address-avatar";
import { CheckIcon, SwapIcon } from "./icons";

/** Simulated-mode only: pick which demo wallet is "signing" transactions. */
export function AccountSwitcher() {
  const { account, simAccounts, switchAccount, election, isOwner } = useChain();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = simAccounts.find((a) => a.address === account);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!account) return null;
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open} className="flex items-center gap-2 rounded-xl border border-line bg-surface px-2.5 py-1.5 text-left transition hover:bg-raised">
        <AddressAvatar address={account} size={24} />
        <span className="flex flex-col leading-tight">
          <span className="text-xs font-semibold text-ink">{current?.label ?? "Account"}</span>
          <span className="mono text-[11px] text-muted">{shortAddress(account)}</span>
        </span>
        {isOwner && <span className="chip-gold py-0.5">owner</span>}
        <SwapIcon className="ml-1 text-faint" width={15} height={15} />
      </button>
      {open && (
        <ul role="listbox" aria-label="Simulated wallets" className="absolute right-0 z-50 mt-2 max-h-80 w-72 overflow-auto rounded-xl border border-line bg-surface p-1.5 shadow-card">
          <li className="px-2.5 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-faint">Switch simulated wallet</li>
          {simAccounts.map((a) => {
            const selected = a.address === account;
            const voted = election.owner === a.address ? false : undefined;
            return (
              <li key={a.address}>
                <button
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    switchAccount(a.address);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition hover:bg-raised ${selected ? "bg-raised" : ""}`}
                >
                  <AddressAvatar address={a.address} size={22} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium text-ink">{a.label}</span>
                    <span className="mono text-[11px] text-muted">{shortAddress(a.address, 6)}</span>
                  </span>
                  {a.address === election.owner && <span className="chip-gold py-0.5">owner</span>}
                  {voted}
                  {selected && <CheckIcon className="text-mint" width={15} height={15} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
