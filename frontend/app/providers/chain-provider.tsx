"use client";

import { Contract } from "ethers";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { loadSimState, resetSimState, sim, snapshotFromSim, SIM_CHAIN_ID } from "@/lib/sim";
import { ChainError, type ElectionSnapshot, type Mode, type SimAccount, type SimState, type TxMethod, type TxRecord } from "@/lib/types";
import {
  CHAIN_NAMES,
  connectWallet,
  explainError,
  getStoredContractAddress,
  getVotingContract,
  hasInjectedWallet,
  readSnapshot,
  storeContractAddress,
  type WalletSession,
} from "@/lib/wallet";

export interface Toast {
  id: number;
  kind: "success" | "error" | "info";
  title: string;
  body?: string;
}

export interface ChainContextValue {
  ready: boolean;
  mode: Mode;
  setMode: (mode: Mode) => void;
  walletAvailable: boolean;
  account: string | null;
  isOwner: boolean;
  chainId: number | null;
  chainLabel: string;
  blockNumber: number;
  election: ElectionSnapshot;
  electionTitle: string;
  loading: boolean;
  busy: TxMethod | null;
  txs: TxRecord[];
  simAccounts: SimAccount[];
  contractAddress: string;
  walletError: string | null;
  connect: () => Promise<void>;
  switchAccount: (address: string) => void;
  registerVoter: (label: string) => void;
  resetSim: () => void;
  setElectionTitle: (title: string) => void;
  setContractAddress: (address: string) => void;
  refresh: () => Promise<void>;
  addCandidate: (name: string) => Promise<TxRecord>;
  vote: (candidateId: number) => Promise<TxRecord>;
  startVoting: () => Promise<TxRecord>;
  endVoting: () => Promise<TxRecord>;
  toasts: Toast[];
  pushToast: (toast: Omit<Toast, "id">) => void;
  dismissToast: (id: number) => void;
}

const EMPTY: ElectionSnapshot = { owner: null, votingOpen: false, candidates: [], candidatesCount: 0, totalVotes: 0, hasVoted: false };
const MODE_KEY = "svs.mode";
const WALLET_TX_KEY = "svs.wallet.txs";

const ChainContext = createContext<ChainContextValue | null>(null);

export function ChainProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [mode, setModeState] = useState<Mode>("sim");
  const [walletAvailable, setWalletAvailable] = useState(false);
  const [simState, setSimState] = useState<SimState | null>(null);
  const [session, setSession] = useState<WalletSession | null>(null);
  const [walletSnapshot, setWalletSnapshot] = useState<ElectionSnapshot>(EMPTY);
  const [walletTxs, setWalletTxs] = useState<TxRecord[]>([]);
  const [walletBlock, setWalletBlock] = useState(0);
  const [walletError, setWalletError] = useState<string | null>(null);
  const [contractAddress, setContractAddressState] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState<TxMethod | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);
  const contractRef = useRef<Contract | null>(null);

  const pushToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { ...toast, id }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5200);
  }, []);
  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  // Boot: pick a mode, hydrate the simulated chain, detect a wallet.
  useEffect(() => {
    const injected = hasInjectedWallet();
    setWalletAvailable(injected);
    setSimState(loadSimState());
    setContractAddressState(getStoredContractAddress());
    const stored = window.localStorage.getItem(MODE_KEY) as Mode | null;
    const initial: Mode = stored === "sim" || stored === "wallet" ? stored : injected ? "wallet" : "sim";
    setModeState(initial === "wallet" && !injected ? "sim" : initial);
    try {
      const raw = window.localStorage.getItem(WALLET_TX_KEY);
      if (raw) setWalletTxs(JSON.parse(raw) as TxRecord[]);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  const setMode = useCallback(
    (next: Mode) => {
      if (next === "wallet" && !hasInjectedWallet()) {
        pushToast({ kind: "info", title: "No wallet detected", body: "Install MetaMask (or any EIP-1193 wallet) to use on-chain mode. Staying on the simulated chain." });
        return;
      }
      setModeState(next);
      window.localStorage.setItem(MODE_KEY, next);
      setWalletError(null);
    },
    [pushToast],
  );

  // ---- Wallet mode -------------------------------------------------------
  const refreshWallet = useCallback(
    async (sess: WalletSession | null, address: string) => {
      if (!sess) return;
      if (!address) {
        contractRef.current = null;
        setWalletSnapshot(EMPTY);
        return;
      }
      setLoading(true);
      try {
        const contract = getVotingContract(sess, address);
        contractRef.current = contract;
        const [snap, block] = await Promise.all([readSnapshot(contract, sess.account), sess.provider.getBlockNumber()]);
        setWalletSnapshot(snap);
        setWalletBlock(block);
        setWalletError(null);
      } catch (err) {
        contractRef.current = null;
        setWalletSnapshot(EMPTY);
        setWalletError(explainError(err));
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const connect = useCallback(async () => {
    try {
      const sess = await connectWallet(true);
      if (!sess) {
        pushToast({ kind: "error", title: "No account authorised", body: "Your wallet returned no accounts." });
        return;
      }
      setSession(sess);
      pushToast({ kind: "success", title: "Wallet connected", body: `${CHAIN_NAMES[sess.chainId] ?? `Chain ${sess.chainId}`}` });
      await refreshWallet(sess, getStoredContractAddress());
    } catch (err) {
      pushToast({ kind: "error", title: "Could not connect", body: explainError(err) });
    }
  }, [pushToast, refreshWallet]);

  // Silent reconnect + wallet event listeners when in wallet mode.
  useEffect(() => {
    if (!ready || mode !== "wallet" || !walletAvailable) return;
    let cancelled = false;
    (async () => {
      try {
        const sess = await connectWallet(false);
        if (cancelled || !sess) return;
        setSession(sess);
        await refreshWallet(sess, getStoredContractAddress());
      } catch (err) {
        if (!cancelled) setWalletError(explainError(err));
      }
    })();
    const eth = window.ethereum;
    const onAccounts = () => {
      connectWallet(false)
        .then((sess) => {
          setSession(sess);
          return refreshWallet(sess, getStoredContractAddress());
        })
        .catch(() => undefined);
    };
    const onChain = () => onAccounts();
    eth?.on?.("accountsChanged", onAccounts);
    eth?.on?.("chainChanged", onChain);
    return () => {
      cancelled = true;
      eth?.removeListener?.("accountsChanged", onAccounts);
      eth?.removeListener?.("chainChanged", onChain);
    };
  }, [ready, mode, walletAvailable, refreshWallet]);

  // Poll the chain every 15s so other voters' transactions show up.
  useEffect(() => {
    if (mode !== "wallet" || !session || !contractAddress) return;
    const t = window.setInterval(() => refreshWallet(session, contractAddress), 15_000);
    return () => window.clearInterval(t);
  }, [mode, session, contractAddress, refreshWallet]);

  const setContractAddress = useCallback(
    (address: string) => {
      const trimmed = address.trim();
      storeContractAddress(trimmed);
      setContractAddressState(trimmed);
      if (session) void refreshWallet(session, trimmed);
    },
    [session, refreshWallet],
  );

  const recordWalletTx = useCallback((tx: TxRecord) => {
    setWalletTxs((prev) => {
      const next = [tx, ...prev].slice(0, 200);
      window.localStorage.setItem(WALLET_TX_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const sendWalletTx = useCallback(
    async (method: TxMethod, args: string, call: (c: Contract) => Promise<{ wait: () => Promise<{ hash: string; blockNumber: number; gasUsed: bigint } | null> }>, event?: string): Promise<TxRecord> => {
      if (!session) throw new ChainError("Connect your wallet first.");
      const contract = contractRef.current;
      if (!contract) throw new ChainError("Enter the deployed Voting contract address first (Admin → Contract).");
      setBusy(method);
      try {
        const response = await call(contract);
        const receipt = await response.wait();
        const tx: TxRecord = {
          hash: receipt?.hash ?? "0x",
          block: receipt?.blockNumber ?? 0,
          from: session.account,
          method,
          args,
          status: "success",
          timestamp: Date.now(),
          event,
          gasUsed: Number(receipt?.gasUsed ?? 0),
        };
        recordWalletTx(tx);
        await refreshWallet(session, contractAddress);
        return tx;
      } catch (err) {
        const message = explainError(err);
        const tx: TxRecord = { hash: "0x", block: 0, from: session.account, method, args, status: "reverted", error: message, timestamp: Date.now(), gasUsed: 0 };
        recordWalletTx(tx);
        throw new ChainError(message);
      } finally {
        setBusy(null);
      }
    },
    [session, contractAddress, recordWalletTx, refreshWallet],
  );

  // ---- Simulated mode ----------------------------------------------------
  const runSim = useCallback(
    async (method: TxMethod, run: (s: SimState) => Promise<{ state: SimState; tx: TxRecord }>): Promise<TxRecord> => {
      if (!simState) throw new ChainError("Simulated chain is not ready yet.");
      setBusy(method);
      try {
        const { state, tx } = await run(simState);
        setSimState(state);
        return tx;
      } catch (err) {
        const e = err as ChainError & { state?: SimState };
        if (e.state) setSimState(e.state);
        throw err;
      } finally {
        setBusy(null);
      }
    },
    [simState],
  );

  // ---- Unified actions ---------------------------------------------------
  const account = mode === "sim" ? simState?.currentAccount ?? null : session?.account ?? null;

  const addCandidate = useCallback(
    (name: string) =>
      mode === "sim"
        ? runSim("addCandidate", (s) => sim.addCandidate(s, s.currentAccount, name))
        : sendWalletTx("addCandidate", `"${name}"`, (c) => c.addCandidate(name), `CandidateAdded("${name}")`),
    [mode, runSim, sendWalletTx],
  );
  const vote = useCallback(
    (candidateId: number) =>
      mode === "sim"
        ? runSim("vote", (s) => sim.vote(s, s.currentAccount, candidateId))
        : sendWalletTx("vote", String(candidateId), (c) => c.vote(candidateId), `VoteCast(${candidateId})`),
    [mode, runSim, sendWalletTx],
  );
  const startVoting = useCallback(
    () => (mode === "sim" ? runSim("startVoting", (s) => sim.startVoting(s, s.currentAccount)) : sendWalletTx("startVoting", "", (c) => c.startVoting(), "VotingStatusChanged(true)")),
    [mode, runSim, sendWalletTx],
  );
  const endVoting = useCallback(
    () => (mode === "sim" ? runSim("endVoting", (s) => sim.endVoting(s, s.currentAccount)) : sendWalletTx("endVoting", "", (c) => c.endVoting(), "VotingStatusChanged(false)")),
    [mode, runSim, sendWalletTx],
  );

  const switchAccount = useCallback(
    (address: string) => {
      if (mode === "sim" && simState) setSimState(sim.switchAccount(simState, address));
    },
    [mode, simState],
  );
  const registerVoter = useCallback(
    (label: string) => {
      if (!simState) return;
      const next = sim.registerVoter(simState, label);
      setSimState(next);
      pushToast({ kind: "success", title: "Voter wallet created", body: `${next.accounts[next.accounts.length - 1]!.label} can now cast one vote.` });
    },
    [simState, pushToast],
  );
  const resetSim = useCallback(() => {
    setSimState(resetSimState());
    pushToast({ kind: "info", title: "Simulated chain reset", body: "Seed election restored with its demo history." });
  }, [pushToast]);
  const setElectionTitle = useCallback(
    (title: string) => {
      if (simState) setSimState(sim.setTitle(simState, title));
    },
    [simState],
  );
  const refresh = useCallback(async () => {
    if (mode === "wallet") await refreshWallet(session, contractAddress);
    else setSimState(loadSimState());
  }, [mode, session, contractAddress, refreshWallet]);

  const election: ElectionSnapshot = useMemo(() => {
    if (mode === "wallet") return walletSnapshot;
    if (!simState) return EMPTY;
    const { candidates, totalVotes } = snapshotFromSim(simState);
    return {
      owner: simState.owner,
      votingOpen: simState.votingOpen,
      candidates,
      candidatesCount: simState.candidatesCount,
      totalVotes,
      hasVoted: !!simState.hasVoted[simState.currentAccount],
    };
  }, [mode, walletSnapshot, simState]);

  const chainId = mode === "sim" ? SIM_CHAIN_ID : session?.chainId ?? null;
  const chainLabel = mode === "sim" ? "Simulated chain" : chainId ? CHAIN_NAMES[chainId] ?? `Chain ${chainId}` : "Not connected";

  const value: ChainContextValue = {
    ready,
    mode,
    setMode,
    walletAvailable,
    account,
    isOwner: !!account && !!election.owner && account.toLowerCase() === election.owner.toLowerCase(),
    chainId,
    chainLabel,
    blockNumber: mode === "sim" ? simState?.blockNumber ?? 0 : walletBlock,
    election,
    electionTitle: mode === "sim" ? simState?.electionTitle ?? "Election" : "On-chain election",
    loading,
    busy,
    txs: mode === "sim" ? simState?.txs ?? [] : walletTxs,
    simAccounts: simState?.accounts ?? [],
    contractAddress,
    walletError,
    connect,
    switchAccount,
    registerVoter,
    resetSim,
    setElectionTitle,
    setContractAddress,
    refresh,
    addCandidate,
    vote,
    startVoting,
    endVoting,
    toasts,
    pushToast,
    dismissToast,
  };

  return <ChainContext.Provider value={value}>{children}</ChainContext.Provider>;
}

export function useChain(): ChainContextValue {
  const ctx = useContext(ChainContext);
  if (!ctx) throw new Error("useChain must be used inside ChainProvider");
  return ctx;
}
