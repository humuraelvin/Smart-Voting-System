"use client";

import { useState } from "react";
import { formatTime, shortAddress } from "@/lib/format";
import type { TxRecord } from "@/lib/types";
import { useChain } from "@/providers/chain-provider";
import { CheckIcon, CopyIcon } from "./icons";

function Row({ k, v, mono = false }: { k: string; v: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <dt className="shrink-0 text-muted">{k}</dt>
      <dd className={`min-w-0 break-all text-right text-ink ${mono ? "mono" : ""}`}>{v}</dd>
    </div>
  );
}

export function Receipt({ tx, candidateName }: { tx: TxRecord; candidateName?: string }) {
  const { chainLabel, chainId, mode, contractAddress } = useChain();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(tx.hash);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };
  const ok = tx.status === "success";
  return (
    <div className="card-raised overflow-hidden">
      <div className={`flex items-center gap-3 border-b border-line/70 px-5 py-3.5 ${ok ? "bg-mint/10" : "bg-rose/10"}`}>
        <span className={`grid h-8 w-8 place-items-center rounded-full ${ok ? "bg-mint text-gold-ink" : "bg-rose text-white"}`}>{ok ? <CheckIcon width={16} height={16} /> : <span className="text-sm font-bold">!</span>}</span>
        <div>
          <p className="text-sm font-semibold text-ink">{ok ? "Transaction confirmed" : "Transaction reverted"}</p>
          <p className="text-xs text-muted">{ok ? `Mined in block #${tx.block} on ${chainLabel}` : tx.error}</p>
        </div>
      </div>
      <dl className="divide-y divide-line/60 px-5 py-1">
        {ok && (
          <Row
            k="Tx hash"
            v={
              <button onClick={copy} className="inline-flex max-w-full items-center gap-1.5 text-ink hover:text-gold" title="Copy hash">
                <span className="truncate">{tx.hash}</span>
                {copied ? <CheckIcon width={13} height={13} className="shrink-0 text-mint" /> : <CopyIcon width={13} height={13} className="shrink-0" />}
              </button>
            }
            mono
          />
        )}
        <Row k="Method" v={`${tx.method}(${tx.args})`} mono />
        {candidateName && <Row k="Candidate" v={candidateName} />}
        <Row k="From" v={shortAddress(tx.from, 8)} mono />
        {mode === "wallet" && contractAddress && <Row k="To" v={shortAddress(contractAddress, 8)} mono />}
        {ok && <Row k="Event" v={tx.event ?? "—"} mono />}
        {ok && <Row k="Gas used" v={tx.gasUsed.toLocaleString()} mono />}
        <Row k="Chain" v={`${chainLabel}${chainId ? ` (id ${chainId})` : ""}`} />
        <Row k="Timestamp" v={formatTime(tx.timestamp)} />
      </dl>
    </div>
  );
}
