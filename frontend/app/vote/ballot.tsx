"use client";

import Link from "next/link";
import { useState } from "react";
import { CandidateCard } from "@/components/candidate-card";
import { EmptyState } from "@/components/empty-state";
import { AlertIcon, BallotIcon, CheckIcon, WalletIcon } from "@/components/icons";
import { VoteDialog } from "@/components/vote-dialog";
import { shortAddress } from "@/lib/format";
import type { Candidate } from "@/lib/types";
import { useChain } from "@/providers/chain-provider";
import { WalletSetup } from "@/components/wallet-setup";

export function Ballot() {
  const { ready, election, electionTitle, account, mode, isOwner, txs, connect, walletAvailable, contractAddress, walletError, loading } = useChain();
  const [selected, setSelected] = useState<Candidate | null>(null);
  const [pending, setPending] = useState<Candidate | null>(null);

  const myVote = txs.find((t) => t.method === "vote" && t.status === "success" && account && t.from.toLowerCase() === account.toLowerCase());
  const votedId = myVote ? Number(myVote.args) : null;
  const canVote = ready && !!account && election.votingOpen && !election.hasVoted;

  if (ready && mode === "wallet" && (!account || !contractAddress || walletError)) {
    return (
      <div className="container-x py-10">
        <WalletSetup />
      </div>
    );
  }

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Ballot</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{ready ? electionTitle : <span className="skeleton inline-block h-9 w-72" />}</h1>
          <p className="mt-2 text-sm text-muted">
            {ready && (election.votingOpen ? "Pick a candidate, review the transaction, and confirm. The contract accepts exactly one vote per address." : "Voting is closed. Results are final until the owner opens a new round.")}
          </p>
        </div>
        {ready && <span className={election.votingOpen ? "chip-open" : "chip-closed"}>{election.votingOpen && <span className="dot-live" />}{election.votingOpen ? "Voting open" : "Voting closed"}</span>}
      </div>

      {ready && (
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <StatusCard
            tone={election.hasVoted ? "ok" : election.votingOpen ? "info" : "warn"}
            icon={election.hasVoted ? <CheckIcon /> : election.votingOpen ? <BallotIcon /> : <AlertIcon />}
            title={election.hasVoted ? "You have voted" : election.votingOpen ? "You can vote" : "Poll is closed"}
            body={election.hasVoted ? (votedId ? `hasVoted(${shortAddress(account)}) = true · candidate #${votedId}` : `hasVoted(${shortAddress(account)}) = true`) : election.votingOpen ? `hasVoted(${shortAddress(account)}) = false` : "votingOpen = false"}
          />
          <StatusCard tone="neutral" icon={<WalletIcon />} title={mode === "sim" ? "Signing as a simulated wallet" : "Signing with your wallet"} body={account ? shortAddress(account, 8) : "Not connected"} />
          <StatusCard tone={isOwner ? "gold" : "neutral"} icon={<BallotIcon />} title={isOwner ? "You are the owner" : "Voter account"} body={isOwner ? "Manage the poll from Admin" : `${election.totalVotes} votes across ${election.candidatesCount} candidates`} />
        </div>
      )}

      {ready && mode === "sim" && election.hasVoted && (
        <p className="mt-4 text-sm text-muted">
          Want to cast another ballot? Switch to a different simulated wallet from the account menu in the header; each address can only vote once.
        </p>
      )}

      <section className="mt-8" aria-busy={loading || !ready}>
        {!ready || loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton h-40" />
            ))}
          </div>
        ) : election.candidates.length === 0 ? (
          <EmptyState icon={<BallotIcon />} title="No candidates on the ballot" body={isOwner ? "Add candidates from the Admin page, then open voting." : "The contract owner has not added any candidates yet."} action={isOwner ? { href: "/admin", label: "Go to Admin" } : undefined} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {election.candidates.map((c, i) => (
              <CandidateCard key={c.id} candidate={c} index={i} totalVotes={election.totalVotes} canVote={canVote} selected={selected?.id === c.id} onSelect={() => setSelected((s) => (s?.id === c.id ? null : c))} votedFor={votedId === c.id} />
            ))}
          </div>
        )}
      </section>

      {ready && !account && mode === "wallet" && (
        <div className="mt-8 flex justify-center">
          <button className="btn-primary" onClick={connect} disabled={!walletAvailable}>
            <WalletIcon /> Connect wallet to vote
          </button>
        </div>
      )}

      {canVote && (
        <div className="sticky bottom-4 mt-8 flex justify-center">
          <div className="card flex items-center gap-4 px-4 py-3 shadow-glow">
            <p className="text-sm text-muted">{selected ? <>Selected <span className="font-semibold text-ink">{selected.name}</span></> : "Select a candidate to continue"}</p>
            <button className="btn-primary" disabled={!selected} onClick={() => setPending(selected)}>
              Review &amp; cast vote
            </button>
          </div>
        </div>
      )}

      {ready && election.hasVoted && (
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/results" className="btn-primary">
            See results
          </Link>
          <Link href="/ledger" className="btn-secondary">
            Find my receipt
          </Link>
        </div>
      )}

      <VoteDialog
        candidate={pending}
        onClose={() => {
          setPending(null);
          setSelected(null);
        }}
      />
    </div>
  );
}

function StatusCard({ tone, icon, title, body }: { tone: "ok" | "info" | "warn" | "neutral" | "gold"; icon: React.ReactNode; title: string; body: string }) {
  const tones = {
    ok: "bg-mint/15 text-mint",
    info: "bg-sky/15 text-sky",
    warn: "bg-rose/15 text-rose",
    neutral: "bg-raised text-muted",
    gold: "bg-gold/15 text-gold",
  };
  return (
    <div className="card flex items-center gap-3 p-4">
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tones[tone]}`}>{icon}</span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="mono truncate text-xs text-muted">{body}</p>
      </div>
    </div>
  );
}
