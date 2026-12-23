import { getAddress, keccak256, toUtf8Bytes } from "ethers";
import { ChainError, type Candidate, type SimAccount, type SimState, type TxMethod, type TxRecord } from "./types";

export const SIM_STORAGE_KEY = "svs.sim.v1";
export const SIM_CHAIN_ID = 31337;

const VOTER_LABELS = [
  "Election admin",
  "Voter · Keza",
  "Voter · Jean-Paul",
  "Voter · Amina",
  "Voter · Thierry",
  "Voter · Grace",
  "Voter · Samuel",
  "Voter · Lina",
  "Voter · Eric",
  "Voter · Diane",
  "Voter · Patrick",
  "Voter · Mercy",
];

const SEED_CANDIDATES = ["Amara Okafor", "Jean-Luc Nkurunziza", "Keza Umutoni", "David Mugisha"];
/** index into SEED_CANDIDATES for the seeded voters 1..7 (voter 0 is the admin, who has not voted) */
const SEED_VOTES: Array<[voterIndex: number, candidateId: number]> = [
  [1, 3],
  [2, 1],
  [3, 3],
  [4, 2],
  [5, 1],
  [6, 3],
  [7, 4],
];

export function deriveAddress(seed: string): string {
  const hash = keccak256(toUtf8Bytes(seed));
  return getAddress("0x" + hash.slice(-40));
}

function txHash(parts: unknown[]): string {
  return keccak256(toUtf8Bytes(JSON.stringify(parts)));
}

function record(state: SimState, from: string, method: TxMethod, args: string, status: TxRecord["status"], error?: string, event?: string): TxRecord {
  state.blockNumber += 1;
  const timestamp = Date.now();
  const tx: TxRecord = {
    hash: txHash([state.blockNumber, from, method, args, timestamp, state.txs.length]),
    block: state.blockNumber,
    from,
    method,
    args,
    status,
    error,
    event,
    timestamp,
    gasUsed: status === "reverted" ? 21_000 + 1_900 : method === "vote" ? 48_312 : method === "addCandidate" ? 71_904 : 28_510,
  };
  state.txs.unshift(tx);
  if (state.txs.length > 200) state.txs.length = 200;
  return tx;
}

export function createSeedState(): SimState {
  const accounts: SimAccount[] = VOTER_LABELS.map((label, i) => ({ address: deriveAddress(`smart-voting-system/account/${i}`), label }));
  const owner = accounts[0]!.address;
  const base = Date.now() - 1000 * 60 * 42; // "deployed" 42 minutes ago
  const state: SimState = {
    version: 1,
    chainId: SIM_CHAIN_ID,
    blockNumber: 0,
    electionTitle: "Student Guild President 2026",
    owner,
    accounts,
    currentAccount: accounts[8]!.address,
    candidates: [],
    candidatesCount: 0,
    hasVoted: {},
    votingOpen: false,
    txs: [],
    deployedAt: base,
  };
  // Replay a plausible history so the ledger and tally are not empty on first visit.
  let t = base;
  const stamp = (tx: TxRecord, offsetMs: number) => {
    t += offsetMs;
    tx.timestamp = t;
  };
  stamp(record(state, owner, "deploy", "Voting()", "success", undefined, "Contract deployed"), 0);
  for (const name of SEED_CANDIDATES) {
    state.candidatesCount += 1;
    state.candidates.push({ id: state.candidatesCount, name, voteCount: 0 });
    stamp(record(state, owner, "addCandidate", `"${name}"`, "success", undefined, `CandidateAdded(${state.candidatesCount}, "${name}")`), 60_000 + Math.round(Math.random() * 30_000));
  }
  state.votingOpen = true;
  stamp(record(state, owner, "startVoting", "", "success", undefined, "VotingStatusChanged(true)"), 90_000);
  for (const [vi, cid] of SEED_VOTES) {
    const from = accounts[vi]!.address;
    state.hasVoted[from] = true;
    state.candidates[cid - 1]!.voteCount += 1;
    stamp(record(state, from, "vote", String(cid), "success", undefined, `VoteCast(${from.slice(0, 10)}…, ${cid})`), 120_000 + Math.round(Math.random() * 180_000));
  }
  // A reverted double-vote attempt, to show the guard in action.
  const repeat = accounts[3]!.address;
  stamp(record(state, repeat, "vote", "2", "reverted", "You have already voted"), 45_000);
  return state;
}

export function loadSimState(): SimState {
  if (typeof window === "undefined") return createSeedState();
  try {
    const raw = window.localStorage.getItem(SIM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SimState;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.candidates)) return parsed;
    }
  } catch {
    /* corrupted storage: fall through and reseed */
  }
  const fresh = createSeedState();
  saveSimState(fresh);
  return fresh;
}

export function saveSimState(state: SimState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SIM_STORAGE_KEY, JSON.stringify(state));
}

export function resetSimState(): SimState {
  const fresh = createSeedState();
  saveSimState(fresh);
  return fresh;
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Simulated mining latency so the UI's pending state is visible. */
async function mine(): Promise<void> {
  await delay(650 + Math.round(Math.random() * 650));
}

type Mutator = (state: SimState) => { args: string; event?: string };

/**
 * Executes a "transaction" against the simulated contract. The require() checks mirror
 * contracts/Voting.sol exactly, including the revert messages.
 */
async function execute(state: SimState, method: TxMethod, from: string, mutate: Mutator): Promise<{ state: SimState; tx: TxRecord }> {
  await mine();
  const next: SimState = structuredClone(state);
  try {
    const { args, event } = mutate(next);
    const tx = record(next, from, method, args, "success", undefined, event);
    saveSimState(next);
    return { state: next, tx };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const reverted: SimState = structuredClone(state);
    // Preserve the attempted args for the ledger when we can.
    const tx = record(reverted, from, method, (err as { args?: string })?.args ?? "", "reverted", message);
    saveSimState(reverted);
    throw Object.assign(new ChainError(message), { tx, state: reverted });
  }
}

function requireCondition(cond: boolean, message: string, args?: string): void {
  if (!cond) throw Object.assign(new ChainError(message), { args });
}

export const sim = {
  addCandidate(state: SimState, from: string, name: string) {
    return execute(state, "addCandidate", from, (s) => {
      const args = `"${name}"`;
      requireCondition(from === s.owner, "Only the owner can call this function", args);
      requireCondition(name.trim().length > 0, "Candidate name cannot be empty", args);
      s.candidatesCount += 1;
      s.candidates.push({ id: s.candidatesCount, name: name.trim(), voteCount: 0 });
      return { args, event: `CandidateAdded(${s.candidatesCount}, ${args})` };
    });
  },
  vote(state: SimState, from: string, candidateId: number) {
    return execute(state, "vote", from, (s) => {
      const args = String(candidateId);
      requireCondition(s.votingOpen, "Voting is not open", args);
      requireCondition(!s.hasVoted[from], "You have already voted", args);
      requireCondition(candidateId > 0 && candidateId <= s.candidatesCount, "Invalid candidate", args);
      s.hasVoted[from] = true;
      s.candidates[candidateId - 1]!.voteCount += 1;
      return { args, event: `VoteCast(${from.slice(0, 10)}…, ${candidateId})` };
    });
  },
  startVoting(state: SimState, from: string) {
    return execute(state, "startVoting", from, (s) => {
      requireCondition(from === s.owner, "Only the owner can call this function");
      requireCondition(!s.votingOpen, "Voting is already open");
      s.votingOpen = true;
      return { args: "", event: "VotingStatusChanged(true)" };
    });
  },
  endVoting(state: SimState, from: string) {
    return execute(state, "endVoting", from, (s) => {
      requireCondition(from === s.owner, "Only the owner can call this function");
      requireCondition(s.votingOpen, "Voting is already closed");
      s.votingOpen = false;
      return { args: "", event: "VotingStatusChanged(false)" };
    });
  },
  /** Not part of the contract: adds a simulated wallet so a visitor can act as a new voter. */
  registerVoter(state: SimState, label: string): SimState {
    const next: SimState = structuredClone(state);
    const idx = next.accounts.length;
    next.accounts.push({ address: deriveAddress(`smart-voting-system/account/${idx}/${Date.now()}`), label: label.trim() || `Voter · #${idx}` });
    saveSimState(next);
    return next;
  },
  switchAccount(state: SimState, address: string): SimState {
    const next: SimState = { ...state, currentAccount: address };
    saveSimState(next);
    return next;
  },
  setTitle(state: SimState, title: string): SimState {
    const next: SimState = { ...state, electionTitle: title.trim() || state.electionTitle };
    saveSimState(next);
    return next;
  },
};

export function snapshotFromSim(state: SimState): { candidates: Candidate[]; totalVotes: number } {
  const candidates = state.candidates.map((c) => ({ ...c }));
  return { candidates, totalVotes: candidates.reduce((n, c) => n + c.voteCount, 0) };
}
