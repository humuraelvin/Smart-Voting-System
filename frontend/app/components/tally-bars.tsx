"use client";

import { motion } from "framer-motion";
import { percent } from "@/lib/format";
import type { Candidate } from "@/lib/types";

const colors = ["bg-gold", "bg-teal", "bg-sky", "bg-mint", "bg-rose", "bg-gold/70"];

export function TallyBars({ candidates, totalVotes }: { candidates: Candidate[]; totalVotes: number }) {
  const sorted = [...candidates].sort((a, b) => b.voteCount - a.voteCount || a.id - b.id);
  const max = Math.max(1, ...sorted.map((c) => c.voteCount));
  const lead = sorted[0]?.voteCount ?? 0;
  const tie = sorted.filter((c) => c.voteCount === lead).length > 1;
  return (
    <ol className="space-y-4">
      {sorted.map((c, i) => {
        const pct = percent(c.voteCount, totalVotes);
        const leading = i === 0 && lead > 0 && !tie;
        const color = colors[(c.id - 1) % colors.length];
        return (
          <li key={c.id}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${color}`} />
                <span className="truncate font-medium text-ink">{c.name}</span>
                {leading && <span className="chip-gold py-0.5">leading</span>}
                {i === 0 && tie && lead > 0 && <span className="chip-neutral py-0.5">tied</span>}
              </span>
              <span className="shrink-0 tabular-nums text-muted">
                <span className="font-semibold text-ink">{c.voteCount}</span> · {pct}%
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-raised" role="progressbar" aria-valuenow={c.voteCount} aria-valuemin={0} aria-valuemax={max} aria-label={`${c.name}: ${c.voteCount} votes`}>
              <motion.div className={`h-full rounded-full ${color}`} initial={{ width: 0 }} animate={{ width: `${(c.voteCount / max) * 100}%` }} transition={{ duration: 0.8, delay: i * 0.06, ease: "easeOut" }} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
