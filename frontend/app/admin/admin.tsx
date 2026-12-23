"use client";

import { useState } from "react";
import { AddressAvatar } from "@/components/address-avatar";
import { AlertIcon, CubeIcon, PlusIcon, RefreshIcon, ShieldIcon, Spinner, UsersIcon } from "@/components/icons";
import { WalletSetup } from "@/components/wallet-setup";
import { shortAddress } from "@/lib/format";
import { useChain } from "@/providers/chain-provider";

export function Admin() {
  const chain = useChain();
  const { ready, mode, election, electionTitle, isOwner, account, busy, simAccounts, txs, pushToast } = chain;
  const [name, setName] = useState("");
  const [voterLabel, setVoterLabel] = useState("");
  const [title, setTitle] = useState("");
  const [contractDraft, setContractDraft] = useState(chain.contractAddress);

  if (ready && mode === "wallet" && (!account || !chain.contractAddress || chain.walletError)) {
    return (
      <div className="container-x py-10">
        <WalletSetup />
      </div>
    );
  }

  const run = async (label: string, fn: () => Promise<unknown>) => {
    try {
      await fn();
      pushToast({ kind: "success", title: label });
    } catch (err) {
      pushToast({ kind: "error", title: `${label} failed`, body: (err as Error).message });
    }
  };

  const votedCount = (addr: string) => txs.some((t) => t.method === "vote" && t.status === "success" && t.from === addr);

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Election administration</h1>
          <p className="mt-2 text-sm text-muted">Functions guarded by onlyOwner: addCandidate, startVoting and endVoting.</p>
        </div>
        {ready && (
          <span className={isOwner ? "chip-gold" : "chip-neutral"}>
            <ShieldIcon width={13} height={13} /> {isOwner ? "You are the owner" : `owner ${shortAddress(election.owner)}`}
          </span>
        )}
      </div>

      {ready && !isOwner && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-gold/40 bg-gold/10 p-4 text-sm">
          <AlertIcon className="mt-0.5 shrink-0 text-gold" />
          <p className="text-ink">
            The active account is not the contract owner, so the contract will revert owner-only calls with <span className="mono">Only the owner can call this function</span>.
            {mode === "sim" ? " Switch to the “Election admin” wallet in the header to administer the poll, or try a call below to see the revert recorded in the ledger." : " Connect with the account that deployed the contract."}
          </p>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="font-display text-xl font-semibold text-ink">Poll status</h2>
            <p className="mt-1 text-sm text-muted">
              votingOpen is <span className="mono text-ink">{String(election.votingOpen)}</span>. {election.votingOpen ? "Voters can call vote()." : "vote() reverts with “Voting is not open”."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn-primary" disabled={!ready || election.votingOpen || busy !== null} onClick={() => run("Voting opened", chain.startVoting)}>
                {busy === "startVoting" ? <Spinner /> : null} startVoting()
              </button>
              <button className="btn-danger" disabled={!ready || !election.votingOpen || busy !== null} onClick={() => run("Voting closed", chain.endVoting)}>
                {busy === "endVoting" ? <Spinner /> : null} endVoting()
              </button>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="font-display text-xl font-semibold text-ink">Candidates</h2>
            <p className="mt-1 text-sm text-muted">Candidates are append-only; ids are assigned by candidatesCount++.</p>
            <form
              className="mt-4 flex gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                const n = name.trim();
                if (!n) return;
                await run(`Added ${n}`, () => chain.addCandidate(n));
                setName("");
              }}
            >
              <label htmlFor="candidate-name" className="sr-only">
                Candidate name
              </label>
              <input id="candidate-name" className="input" placeholder="Candidate full name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
              <button type="submit" className="btn-primary shrink-0" disabled={!ready || !name.trim() || busy !== null}>
                {busy === "addCandidate" ? <Spinner /> : <PlusIcon />} Add
              </button>
            </form>
            <ul className="mt-4 divide-y divide-line/60">
              {election.candidates.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-ink">
                    <span className="mono mr-2 text-faint">#{c.id}</span>
                    {c.name}
                  </span>
                  <span className="tabular-nums text-muted">{c.voteCount} vote{c.voteCount === 1 ? "" : "s"}</span>
                </li>
              ))}
              {ready && election.candidates.length === 0 && <li className="py-3 text-sm text-muted">No candidates yet.</li>}
            </ul>
          </section>
        </div>

        <div className="space-y-6">
          {mode === "sim" ? (
            <>
              <section className="card p-6">
                <div className="flex items-center gap-2">
                  <UsersIcon className="text-teal" />
                  <h2 className="font-display text-xl font-semibold text-ink">Voter wallets</h2>
                </div>
                <p className="mt-1 text-sm text-muted">Simulation only: the real contract accepts any address. Create wallets here to act as additional voters.</p>
                <form
                  className="mt-4 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    chain.registerVoter(voterLabel);
                    setVoterLabel("");
                  }}
                >
                  <label htmlFor="voter-label" className="sr-only">
                    Voter label
                  </label>
                  <input id="voter-label" className="input" placeholder="Label, e.g. Voter · Aline" value={voterLabel} onChange={(e) => setVoterLabel(e.target.value)} maxLength={40} />
                  <button type="submit" className="btn-secondary shrink-0">
                    <PlusIcon /> Register
                  </button>
                </form>
                <ul className="mt-4 max-h-72 divide-y divide-line/60 overflow-auto">
                  {simAccounts.map((a) => (
                    <li key={a.address} className="flex items-center gap-3 py-2 text-sm">
                      <AddressAvatar address={a.address} size={22} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-ink">{a.label}</span>
                        <span className="mono block text-xs text-muted">{shortAddress(a.address, 6)}</span>
                      </span>
                      {a.address === election.owner ? <span className="chip-gold py-0.5">owner</span> : votedCount(a.address) ? <span className="chip-open py-0.5">voted</span> : <span className="chip-neutral py-0.5">not voted</span>}
                      {a.address !== account && (
                        <button onClick={() => chain.switchAccount(a.address)} className="btn-ghost px-2 py-1 text-xs">
                          Use
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="card p-6">
                <div className="flex items-center gap-2">
                  <CubeIcon className="text-gold" />
                  <h2 className="font-display text-xl font-semibold text-ink">Simulation</h2>
                </div>
                <form
                  className="mt-4 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    chain.setElectionTitle(title);
                    setTitle("");
                    pushToast({ kind: "success", title: "Election title updated" });
                  }}
                >
                  <label htmlFor="election-title" className="sr-only">
                    Election title
                  </label>
                  <input id="election-title" className="input" placeholder={electionTitle} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} />
                  <button type="submit" className="btn-secondary shrink-0" disabled={!title.trim()}>
                    Rename
                  </button>
                </form>
                <p className="mt-2 text-xs text-faint">The title is UI metadata; the contract itself has no election name.</p>
                <button onClick={chain.resetSim} className="btn-danger mt-4">
                  <RefreshIcon /> Reset simulated chain
                </button>
              </section>
            </>
          ) : (
            <section className="card p-6">
              <h2 className="font-display text-xl font-semibold text-ink">Contract</h2>
              <p className="mt-1 text-sm text-muted">Address of the deployed Voting contract on {chain.chainLabel}.</p>
              <form
                className="mt-4 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  chain.setContractAddress(contractDraft);
                  pushToast({ kind: "info", title: "Contract address saved" });
                }}
              >
                <input className="input mono" value={contractDraft} onChange={(e) => setContractDraft(e.target.value)} placeholder="0x…" aria-label="Contract address" spellCheck={false} />
                <button type="submit" className="btn-secondary shrink-0">
                  Save
                </button>
              </form>
              <button onClick={() => chain.refresh()} className="btn-ghost mt-3">
                <RefreshIcon /> Refresh from chain
              </button>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
