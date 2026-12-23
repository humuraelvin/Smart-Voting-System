"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { shortAddress } from "@/lib/format";
import type { Candidate, TxRecord } from "@/lib/types";
import { useChain } from "@/providers/chain-provider";
import { AddressAvatar } from "./address-avatar";
import { CubeIcon, Spinner, XIcon } from "./icons";
import { Receipt } from "./receipt";

type Phase = "confirm" | "signing" | "mining" | "done" | "failed";

export function VoteDialog({ candidate, onClose }: { candidate: Candidate | null; onClose: () => void }) {
  const { vote, account, mode, chainLabel, pushToast } = useChain();
  const [phase, setPhase] = useState<Phase>("confirm");
  const [tx, setTx] = useState<TxRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (candidate) {
      setPhase("confirm");
      setTx(null);
      setError(null);
      window.setTimeout(() => confirmRef.current?.focus(), 50);
    }
  }, [candidate]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && phase !== "signing" && phase !== "mining" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, phase]);

  const submit = async () => {
    if (!candidate) return;
    setPhase(mode === "wallet" ? "signing" : "mining");
    const t = mode === "wallet" ? window.setTimeout(() => setPhase("mining"), 1500) : 0;
    try {
      const result = await vote(candidate.id);
      setTx(result);
      setPhase("done");
      pushToast({ kind: "success", title: "Vote recorded", body: `Your vote for ${candidate.name} is in block #${result.block}.` });
    } catch (err) {
      const e = err as Error & { tx?: TxRecord };
      setError(e.message);
      setTx(e.tx ?? null);
      setPhase("failed");
      pushToast({ kind: "error", title: "Vote rejected by contract", body: e.message });
    } finally {
      window.clearTimeout(t);
    }
  };

  const busy = phase === "signing" || phase === "mining";

  return (
    <AnimatePresence>
      {candidate && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !busy && onClose()}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="vote-dialog-title"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            className="card w-full max-w-lg overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-line/70 px-6 py-4">
              <h2 id="vote-dialog-title" className="font-display text-lg font-semibold text-ink">
                {phase === "done" ? "Vote receipt" : phase === "failed" ? "Vote rejected" : "Confirm your vote"}
              </h2>
              <button onClick={onClose} disabled={busy} className="btn-ghost p-1.5" aria-label="Close">
                <XIcon />
              </button>
            </div>

            <div className="px-6 py-5">
              {(phase === "confirm" || busy) && (
                <>
                  <p className="text-sm text-muted">
                    You are about to call <span className="mono text-ink">vote({candidate.id})</span> on the Voting contract. The contract records that your address has voted; this cannot be changed or repeated.
                  </p>
                  <div className="card-raised mt-4 divide-y divide-line/60 text-sm">
                    <div className="flex items-center justify-between px-4 py-3">
                      <span className="text-muted">Candidate</span>
                      <span className="font-semibold text-ink">
                        #{candidate.id} · {candidate.name}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3">
                      <span className="text-muted">Signing as</span>
                      <span className="flex items-center gap-2">
                        {account && <AddressAvatar address={account} size={18} />}
                        <span className="mono text-ink">{shortAddress(account, 6)}</span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3">
                      <span className="text-muted">Network</span>
                      <span className="text-ink">{chainLabel}</span>
                    </div>
                  </div>
                  {busy && (
                    <div className="mt-4 flex items-center gap-3 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-ink" aria-live="polite">
                      {phase === "signing" ? <Spinner className="text-gold" /> : <CubeIcon className="animate-pulse text-gold" />}
                      {phase === "signing" ? "Waiting for your wallet signature…" : "Broadcast. Waiting for the block to be mined…"}
                    </div>
                  )}
                  <div className="mt-5 flex justify-end gap-2">
                    <button onClick={onClose} disabled={busy} className="btn-secondary">
                      Cancel
                    </button>
                    <button ref={confirmRef} onClick={submit} disabled={busy} className="btn-primary">
                      {busy ? "Submitting…" : "Cast vote"}
                    </button>
                  </div>
                </>
              )}

              {phase === "done" && tx && (
                <>
                  <Receipt tx={tx} candidateName={candidate.name} />
                  <div className="mt-5 flex flex-wrap justify-end gap-2">
                    <Link href="/ledger" className="btn-secondary" onClick={onClose}>
                      View in ledger
                    </Link>
                    <Link href="/results" className="btn-primary" onClick={onClose}>
                      See live results
                    </Link>
                  </div>
                </>
              )}

              {phase === "failed" && (
                <>
                  {tx ? (
                    <Receipt tx={tx} candidateName={candidate.name} />
                  ) : (
                    <div className="rounded-xl border border-rose/40 bg-rose/10 px-4 py-3 text-sm text-rose">{error}</div>
                  )}
                  <div className="mt-5 flex justify-end">
                    <button onClick={onClose} className="btn-secondary">
                      Close
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
