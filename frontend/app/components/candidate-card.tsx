"use client";

import { motion } from "framer-motion";
import { initials, percent } from "@/lib/format";
import type { Candidate } from "@/lib/types";
import { CheckIcon } from "./icons";

const palette = ["from-gold to-rose", "from-teal to-sky", "from-sky to-gold", "from-mint to-teal", "from-rose to-sky", "from-gold to-mint"];

export function CandidateCard({ candidate, totalVotes, canVote, selected, onSelect, index, votedFor }: { candidate: Candidate; totalVotes: number; canVote: boolean; selected?: boolean; onSelect?: () => void; index: number; votedFor?: boolean }) {
  const pct = percent(candidate.voteCount, totalVotes);
  const Tag = canVote ? motion.button : motion.div;
  return (
    <Tag
      type={canVote ? "button" : undefined}
      onClick={canVote ? onSelect : undefined}
      aria-pressed={canVote ? !!selected : undefined}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className={`card relative flex w-full flex-col items-stretch p-5 text-left transition ${canVote ? "cursor-pointer hover:-translate-y-0.5 hover:border-gold/60" : ""} ${selected ? "border-gold shadow-glow" : ""}`}
    >
      <div className="flex items-start gap-3.5">
        <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-sm font-bold text-white shadow-sm ${palette[index % palette.length]}`}>{initials(candidate.name)}</span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">Candidate #{candidate.id}</p>
          <h3 className="truncate font-display text-lg font-semibold text-ink">{candidate.name}</h3>
        </div>
        {selected && (
          <span className="grid h-7 w-7 place-items-center rounded-full bg-gold text-gold-ink">
            <CheckIcon width={15} height={15} />
          </span>
        )}
        {votedFor && !selected && <span className="chip-open">your vote</span>}
      </div>
      <div className="mt-5">
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-semibold tabular-nums text-ink">
            {candidate.voteCount} <span className="font-normal text-muted">vote{candidate.voteCount === 1 ? "" : "s"}</span>
          </span>
          <span className="tabular-nums text-muted">{pct}%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-raised" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${candidate.name} share of votes`}>
          <motion.div className={`h-full rounded-full bg-gradient-to-r ${palette[index % palette.length]}`} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: "easeOut" }} />
        </div>
      </div>
    </Tag>
  );
}
