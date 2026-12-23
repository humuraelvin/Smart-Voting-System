"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { StatTile } from "@/components/stat-tile";
import { ArrowIcon, BallotIcon, ChartIcon, CubeIcon, LockIcon, ShieldIcon, UsersIcon } from "@/components/icons";
import { TallyBars } from "@/components/tally-bars";
import { shortAddress } from "@/lib/format";
import { useChain } from "@/providers/chain-provider";

const STEPS = [
  { icon: CubeIcon, title: "Contract is deployed", body: "Voting.sol is migrated with Truffle. The deployer becomes the owner; voting starts closed." },
  { icon: UsersIcon, title: "Owner builds the ballot", body: "addCandidate() appends candidates. Only the owner can call it; each emits CandidateAdded." },
  { icon: BallotIcon, title: "Addresses vote once", body: "vote(id) requires voting to be open and hasVoted[msg.sender] to be false. It flips the flag and emits VoteCast." },
  { icon: ChartIcon, title: "Tally is public", body: "voteCount is stored per candidate on-chain. Anyone can read it; nobody can edit it." },
];

const GUARANTEES = [
  { icon: LockIcon, title: "One address, one vote", body: "require(!hasVoted[msg.sender]) rejects any second attempt with “You have already voted”." },
  { icon: ShieldIcon, title: "Owner-gated administration", body: "Adding candidates and opening or closing the poll is protected by the onlyOwner modifier." },
  { icon: CubeIcon, title: "Immutable, auditable history", body: "Every action is an event on the ledger: CandidateAdded, VoteCast and VotingStatusChanged." },
];

export function Landing() {
  const { ready, election, electionTitle, mode, chainLabel, simAccounts, walletAvailable } = useChain();
  const open = election.votingOpen;
  const registered = mode === "sim" ? simAccounts.length - 1 : null;

  return (
    <>
      <section className="container-x grid items-center gap-12 py-16 lg:grid-cols-[1.1fr_.9fr] lg:py-24">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="eyebrow">Ethereum · Solidity · Next.js</p>
          <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl">
            Elections you can <span className="text-gold">verify</span>, not just trust.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">
            Smart Voting System puts the ballot box on-chain. A small Solidity contract enforces one vote per address, keeps the tally public, and leaves an immutable audit trail of every action.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/vote" className="btn-primary px-5 py-3 text-base">
              Open the ballot <ArrowIcon />
            </Link>
            <Link href="/results" className="btn-secondary px-5 py-3 text-base">
              Live results
            </Link>
          </div>
          <p className="mt-5 text-sm text-muted">
            {ready ? (walletAvailable ? "Wallet detected: switch to Wallet mode in the banner to use a real deployment." : "No wallet needed: you are on the simulated chain, which runs the same contract rules in your browser.") : "Preparing…"}
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="card p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Current election</p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-ink">{ready ? electionTitle : <span className="skeleton inline-block h-7 w-56" />}</h2>
            </div>
            {ready && <span className={open ? "chip-open" : "chip-closed"}>{open && <span className="dot-live" />}{open ? "Voting open" : "Voting closed"}</span>}
          </div>
          <div className="mt-5">
            {!ready ? (
              <div className="space-y-4">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="skeleton h-8" />
                ))}
              </div>
            ) : election.candidates.length ? (
              <TallyBars candidates={election.candidates} totalVotes={election.totalVotes} />
            ) : (
              <p className="text-sm text-muted">No candidates yet. The owner can add some from the Admin page.</p>
            )}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-4 text-xs text-muted">
            <span>
              {election.totalVotes} vote{election.totalVotes === 1 ? "" : "s"} · {election.candidatesCount} candidate{election.candidatesCount === 1 ? "" : "s"} · {chainLabel}
            </span>
            <span className="mono">owner {shortAddress(election.owner)}</span>
          </div>
        </motion.div>
      </section>

      <section className="container-x grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Votes cast" value={ready ? election.totalVotes : "–"} hint="Sum of voteCount" />
        <StatTile label="Candidates" value={ready ? election.candidatesCount : "–"} hint="candidatesCount()" />
        <StatTile label={registered === null ? "Network" : "Voter wallets"} value={ready ? (registered === null ? chainLabel : registered) : "–"} hint={registered === null ? "getVotingStatus() polled live" : "Simulated accounts you can act as"} />
        <StatTile label="Status" value={ready ? (open ? "Open" : "Closed") : "–"} hint="votingOpen" accent={open} />
      </section>

      <section className="container-x py-20" id="how-it-works">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-3 max-w-2xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Four steps, all enforced by the contract</h2>
        <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.li key={s.title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ delay: i * 0.08 }} className="card relative p-5">
              <span className="absolute right-4 top-4 font-display text-4xl font-semibold text-line">0{i + 1}</span>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold/15 text-gold">
                <s.icon />
              </span>
              <h3 className="mt-4 font-semibold text-ink">{s.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{s.body}</p>
            </motion.li>
          ))}
        </ol>
      </section>

      <section className="container-x grid gap-8 pb-20 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="eyebrow">Guarantees</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">What the code promises</h2>
          <ul className="mt-8 space-y-5">
            {GUARANTEES.map((g) => (
              <li key={g.title} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal/15 text-teal">
                  <g.icon />
                </span>
                <div>
                  <h3 className="font-semibold text-ink">{g.title}</h3>
                  <p className="mt-1 text-sm text-muted">{g.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line/70 px-4 py-2.5 text-xs text-muted">
            <span className="mono">contracts/Voting.sol</span>
            <span>Solidity ^0.8.0 · MIT</span>
          </div>
          <pre className="mono overflow-x-auto p-5 text-[12.5px] leading-relaxed text-ink">
            <code>{`function vote(uint256 _candidateId) public votingIsOpen {
    require(!hasVoted[msg.sender], "You have already voted");
    require(
        _candidateId > 0 && _candidateId <= candidatesCount,
        "Invalid candidate"
    );
    hasVoted[msg.sender] = true;
    candidates[_candidateId].voteCount++;
    emit VoteCast(msg.sender, _candidateId);
}

function startVoting() public onlyOwner {
    require(!votingOpen, "Voting is already open");
    votingOpen = true;
    emit VotingStatusChanged(true);
}`}</code>
          </pre>
        </div>
      </section>
    </>
  );
}
