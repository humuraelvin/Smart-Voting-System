"use client";

import { useChain } from "@/providers/chain-provider";
import { CubeIcon, WalletIcon } from "./icons";

export function ModeBanner() {
  const { ready, mode, setMode, walletAvailable, chainLabel, blockNumber } = useChain();
  const isSim = mode === "sim";
  return (
    <div className={`border-b text-xs ${isSim ? "border-gold/30 bg-gold/10" : "border-teal/30 bg-teal/10"}`} role="region" aria-label="Chain mode">
      <div className="container-x flex flex-wrap items-center gap-x-4 gap-y-2 py-2">
        <div className="flex items-center gap-2 font-semibold">
          {isSim ? <CubeIcon className="text-gold" width={15} height={15} /> : <WalletIcon className="text-teal" width={15} height={15} />}
          <span className={isSim ? "text-gold" : "text-teal"}>{isSim ? "Simulated chain" : "Wallet mode"}</span>
        </div>
        <p className="order-last w-full min-w-0 text-muted sm:order-none sm:w-auto sm:flex-1">
          {!ready
            ? "Detecting wallet…"
            : isSim
              ? "The contract logic runs client-side and state lives in your browser's localStorage. No wallet, gas or real network involved."
              : `Transactions are signed by your wallet and sent to the Voting contract on ${chainLabel}.`}
          {ready && blockNumber > 0 && <span className="mono ml-2 text-faint">block #{blockNumber}</span>}
        </p>
        <div className="flex items-center gap-1 rounded-lg border border-line bg-surface p-0.5" role="group" aria-label="Switch chain mode">
          <button onClick={() => setMode("sim")} aria-pressed={isSim} className={`rounded-md px-2.5 py-1 font-semibold transition ${isSim ? "bg-gold text-gold-ink" : "text-muted hover:text-ink"}`}>
            Simulated
          </button>
          <button
            onClick={() => setMode("wallet")}
            aria-pressed={!isSim}
            title={walletAvailable ? "Use your injected wallet" : "No wallet detected (install MetaMask)"}
            className={`rounded-md px-2.5 py-1 font-semibold transition ${!isSim ? "bg-teal text-gold-ink" : walletAvailable ? "text-muted hover:text-ink" : "text-faint"}`}
          >
            Wallet{ready && !walletAvailable ? " · none" : ""}
          </button>
        </div>
      </div>
    </div>
  );
}
