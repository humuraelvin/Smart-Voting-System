export type Mode = "sim" | "wallet";

export interface Candidate {
  id: number;
  name: string;
  voteCount: number;
}

export interface ElectionSnapshot {
  owner: string | null;
  votingOpen: boolean;
  candidates: Candidate[];
  candidatesCount: number;
  totalVotes: number;
  /** whether the active account has voted */
  hasVoted: boolean;
}

export type TxMethod = "addCandidate" | "vote" | "startVoting" | "endVoting" | "deploy";

export interface TxRecord {
  hash: string;
  block: number;
  from: string;
  method: TxMethod;
  args: string;
  status: "success" | "reverted";
  error?: string;
  timestamp: number;
  event?: string;
  gasUsed: number;
}

export interface SimAccount {
  address: string;
  label: string;
}

export interface SimState {
  version: 1;
  chainId: number;
  blockNumber: number;
  electionTitle: string;
  owner: string;
  accounts: SimAccount[];
  currentAccount: string;
  candidates: Candidate[];
  candidatesCount: number;
  hasVoted: Record<string, boolean>;
  votingOpen: boolean;
  txs: TxRecord[];
  deployedAt: number;
}

export class ChainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ChainError";
  }
}
