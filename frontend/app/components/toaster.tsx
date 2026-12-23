"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useChain } from "@/providers/chain-provider";
import { AlertIcon, CheckIcon, InfoIcon, XIcon } from "./icons";

const styles = {
  success: "border-mint/40 text-mint",
  error: "border-rose/40 text-rose",
  info: "border-sky/40 text-sky",
};
const icons = { success: CheckIcon, error: AlertIcon, info: InfoIcon };

export function Toaster() {
  const { toasts, dismissToast } = useChain();
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[min(92vw,380px)] flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = icons[t.kind];
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-surface/95 p-3.5 shadow-card backdrop-blur ${styles[t.kind]}`}
              role="status"
            >
              <Icon className="mt-0.5 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">{t.title}</p>
                {t.body && <p className="mt-0.5 break-words text-xs text-muted">{t.body}</p>}
              </div>
              <button onClick={() => dismissToast(t.id)} className="rounded-md p-1 text-faint hover:text-ink" aria-label="Dismiss notification">
                <XIcon width={14} height={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
