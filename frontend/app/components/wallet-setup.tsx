"use client";

import { useState } from "react";
import { useChain } from "@/providers/chain-provider";
import { AlertIcon, CubeIcon, WalletIcon } from "./icons";

/** Wallet-mode onboarding: connect, then point the UI at a deployed Voting contract. */
export function WalletSetup() {
  const { account, connect, walletAvailable, contractAddress, setContractAddress, walletError, setMode, chainLabel } = useChain();
  const [draft, setDraft] = useState(contractAddress);
  return (
    <div className="card mx-auto max-w-xl p-6">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal/15 text-teal">
          <WalletIcon />
        </span>
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">Wallet mode setup</h2>
          <p className="text-sm text-muted">{account ? `Connected on ${chainLabel}` : "Connect an EIP-1193 wallet such as MetaMask."}</p>
        </div>
      </div>
      <ol className="mt-6 space-y-5 text-sm">
        <li className="flex gap-3">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-raised text-xs font-bold text-muted">1</span>
          <div className="flex-1">
            <p className="font-medium text-ink">Connect your wallet</p>
            {account ? <p className="mono mt-1 text-muted">{account}</p> : (
              <button onClick={connect} disabled={!walletAvailable} className="btn-primary mt-2">
                <WalletIcon /> Connect
              </button>
            )}
          </div>
        </li>
        <li className="flex gap-3">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-raised text-xs font-bold text-muted">2</span>
          <div className="flex-1">
            <label htmlFor="contract-address" className="font-medium text-ink">
              Deployed Voting contract address
            </label>
            <p className="mt-0.5 text-muted">
              Run <span className="mono">truffle migrate</span> against your network (Ganache on 7545 by default) and paste the address printed for <span className="mono">Voting</span>.
            </p>
            <form
              className="mt-2 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                setContractAddress(draft);
              }}
            >
              <input id="contract-address" className="input mono" placeholder="0x…" value={draft} onChange={(e) => setDraft(e.target.value)} spellCheck={false} />
              <button type="submit" className="btn-secondary shrink-0">
                Save
              </button>
            </form>
            {walletError && (
              <p className="mt-2 flex items-start gap-2 text-rose">
                <AlertIcon className="mt-0.5 shrink-0" width={15} height={15} /> {walletError}
              </p>
            )}
          </div>
        </li>
      </ol>
      <div className="mt-6 border-t border-line/70 pt-4 text-sm text-muted">
        No deployment handy?{" "}
        <button onClick={() => setMode("sim")} className="inline-flex items-center gap-1 font-semibold text-gold hover:underline">
          <CubeIcon width={14} height={14} /> Use the simulated chain instead
        </button>
      </div>
    </div>
  );
}
