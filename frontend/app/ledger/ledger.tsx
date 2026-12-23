"use client";

import { useState } from "react";
import { AddressAvatar } from "@/components/address-avatar";
import { EmptyState } from "@/components/empty-state";
import { CubeIcon, XIcon } from "@/components/icons";
import { Receipt } from "@/components/receipt";
import { formatTime, shortAddress, shortHash } from "@/lib/format";
import type { TxRecord } from "@/lib/types";
import { useChain } from "@/providers/chain-provider";

type Filter = "all" | "vote" | "admin" | "reverted";

const METHOD_STYLE: Record<string, string> = {
  vote: "chip-open",
  addCandidate: "chip-gold",
  startVoting: "chip-neutral",
  endVoting: "chip-neutral",
  deploy: "chip-neutral",
};

export function Ledger() {
  const { ready, txs, account, election, simAccounts, mode, chainLabel } = useChain();
  const [filter, setFilter] = useState<Filter>("all");
  const [onlyMine, setOnlyMine] = useState(false);
  const [open, setOpen] = useState<TxRecord | null>(null);

  const visible = txs.filter((t) => {
    if (onlyMine && (!account || t.from.toLowerCase() !== account.toLowerCase())) return false;
    if (filter === "vote") return t.method === "vote" && t.status === "success";
    if (filter === "admin") return t.method !== "vote";
    if (filter === "reverted") return t.status === "reverted";
    return true;
  });
  const labelFor = (addr: string) => simAccounts.find((a) => a.address === addr)?.label;
  const candidateName = (tx: TxRecord) => (tx.method === "vote" ? election.candidates.find((c) => c.id === Number(tx.args))?.name : undefined);

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Ledger</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Transaction history</h1>
          <p className="mt-2 text-sm text-muted">{mode === "sim" ? "Every call made against the simulated contract, including reverted ones, newest first." : `Transactions this browser sent to the contract on ${chainLabel}.`}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-line bg-surface p-0.5" role="group" aria-label="Filter transactions">
            {(["all", "vote", "admin", "reverted"] as Filter[]).map((f) => (
              <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition ${filter === f ? "bg-raised text-ink" : "text-muted hover:text-ink"}`}>
                {f === "vote" ? "Votes" : f === "admin" ? "Admin" : f}
              </button>
            ))}
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
            <input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} className="h-4 w-4 accent-[rgb(var(--c-gold))]" />
            Only mine
          </label>
        </div>
      </div>

      <div className="mt-8">
        {!ready ? (
          <div className="space-y-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton h-14" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <EmptyState icon={<CubeIcon />} title="No transactions match" body={txs.length ? "Try a different filter." : "Cast a vote or manage the poll to see transactions here."} action={txs.length ? undefined : { href: "/vote", label: "Open the ballot" }} />
        ) : (
          <div className="card overflow-hidden">
            <ul className="divide-y divide-line/60">
              {visible.map((tx) => {
                const mine = !!account && tx.from.toLowerCase() === account.toLowerCase();
                return (
                  <li key={tx.hash + tx.timestamp}>
                    <button onClick={() => setOpen(tx)} className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-left transition hover:bg-raised sm:flex-nowrap">
                      <span className="mono w-16 shrink-0 text-xs text-faint">#{tx.block || "—"}</span>
                      <span className={`${METHOD_STYLE[tx.method] ?? "chip-neutral"} w-28 shrink-0 justify-center`}>{tx.method}</span>
                      <span className="min-w-0 flex-1 truncate text-sm text-ink">
                        {tx.status === "reverted" ? <span className="text-rose">reverted: {tx.error}</span> : tx.method === "vote" ? `voted for ${candidateName(tx) ?? `candidate #${tx.args}`}` : tx.event ?? `${tx.method}(${tx.args})`}
                      </span>
                      <span className="flex shrink-0 items-center gap-2 text-xs text-muted">
                        <AddressAvatar address={tx.from} size={18} />
                        <span className="mono">{labelFor(tx.from) ?? shortAddress(tx.from)}</span>
                        {mine && <span className="chip-neutral py-0.5">you</span>}
                      </span>
                      <span className="mono hidden shrink-0 text-xs text-faint lg:inline">{tx.status === "success" ? shortHash(tx.hash) : "—"}</span>
                      <span className="shrink-0 text-xs text-faint">{formatTime(tx.timestamp)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setOpen(null)}>
          <div role="dialog" aria-modal="true" aria-label="Transaction details" className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex justify-end">
              <button onClick={() => setOpen(null)} className="btn-secondary px-2.5 py-1.5" aria-label="Close">
                <XIcon width={15} height={15} /> Close
              </button>
            </div>
            <Receipt tx={open} candidateName={candidateName(open)} />
          </div>
        </div>
      )}
    </div>
  );
}
