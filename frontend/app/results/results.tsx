"use client";

import { EmptyState } from "@/components/empty-state";
import { ChartIcon } from "@/components/icons";
import { StatTile } from "@/components/stat-tile";
import { TallyBars } from "@/components/tally-bars";
import { percent, relativeTime } from "@/lib/format";
import { useChain } from "@/providers/chain-provider";

export function Results() {
  const { ready, election, electionTitle, mode, simAccounts, txs, chainLabel, blockNumber } = useChain();
  const sorted = [...election.candidates].sort((a, b) => b.voteCount - a.voteCount || a.id - b.id);
  const leader = sorted[0];
  const runnerUp = sorted[1];
  const tie = leader && runnerUp && leader.voteCount === runnerUp.voteCount;
  const margin = leader && runnerUp ? leader.voteCount - runnerUp.voteCount : leader?.voteCount ?? 0;
  const eligible = mode === "sim" ? simAccounts.length : null;
  const turnout = eligible ? percent(election.totalVotes, eligible) : null;
  const lastVote = txs.find((t) => t.method === "vote" && t.status === "success");
  const final = !election.votingOpen && election.totalVotes > 0;

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Results</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{ready ? electionTitle : <span className="skeleton inline-block h-9 w-72" />}</h1>
          <p className="mt-2 text-sm text-muted">Read straight from the contract storage: candidates(id).voteCount for every id up to candidatesCount.</p>
        </div>
        {ready && (
          <span className={final ? "chip-gold" : election.votingOpen ? "chip-open" : "chip-closed"}>
            {election.votingOpen && <span className="dot-live" />}
            {final ? "Final result" : election.votingOpen ? "Live · updating" : "Closed"}
          </span>
        )}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Total votes" value={ready ? election.totalVotes : "–"} hint={lastVote ? `last vote ${relativeTime(lastVote.timestamp)}` : "no votes yet"} />
        <StatTile label={tie ? "Tied" : "Leading"} value={ready ? leader?.name ?? "—" : "–"} hint={leader ? `${percent(leader.voteCount, election.totalVotes)}% of votes` : undefined} accent={!!leader && !tie && leader.voteCount > 0} />
        <StatTile label="Margin" value={ready ? (tie ? "0" : `+${margin}`) : "–"} hint={runnerUp ? `over ${runnerUp.name}` : "single candidate"} />
        <StatTile label={turnout === null ? "Chain head" : "Turnout"} value={ready ? (turnout === null ? `#${blockNumber}` : `${turnout}%`) : "–"} hint={turnout === null ? chainLabel : `${election.totalVotes} of ${eligible} simulated wallets`} />
      </div>

      <section className="card mt-8 p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-ink">Vote distribution</h2>
          <span className="text-xs text-muted">{election.candidatesCount} candidates</span>
        </div>
        <div className="mt-6">
          {!ready ? (
            <div className="space-y-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="skeleton h-8" />
              ))}
            </div>
          ) : election.candidates.length ? (
            <TallyBars candidates={election.candidates} totalVotes={election.totalVotes} />
          ) : (
            <EmptyState icon={<ChartIcon />} title="Nothing to tally yet" body="Results appear as soon as the owner adds candidates to the ballot." />
          )}
        </div>
      </section>

      {ready && election.candidates.length > 0 && (
        <section className="card mt-6 overflow-hidden">
          <table className="w-full text-sm">
            <caption className="sr-only">Per-candidate vote table</caption>
            <thead className="bg-raised text-left text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Rank</th>
                <th className="px-5 py-3 font-semibold">Candidate</th>
                <th className="px-5 py-3 text-right font-semibold">Votes</th>
                <th className="px-5 py-3 text-right font-semibold">Share</th>
                <th className="hidden px-5 py-3 text-right font-semibold sm:table-cell">Contract id</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {sorted.map((c, i) => (
                <tr key={c.id} className={i === 0 && !tie && c.voteCount > 0 ? "bg-gold/5" : ""}>
                  <td className="px-5 py-3 tabular-nums text-muted">{i + 1}</td>
                  <td className="px-5 py-3 font-medium text-ink">{c.name}</td>
                  <td className="px-5 py-3 text-right tabular-nums text-ink">{c.voteCount}</td>
                  <td className="px-5 py-3 text-right tabular-nums text-muted">{percent(c.voteCount, election.totalVotes)}%</td>
                  <td className="mono hidden px-5 py-3 text-right text-muted sm:table-cell">#{c.id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
