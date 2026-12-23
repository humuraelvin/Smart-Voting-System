import { BrowserProvider, Contract, isAddress, type Eip1193Provider, type JsonRpcSigner } from "ethers";
import { VOTING_ABI } from "./abi";
import { ChainError, type Candidate, type ElectionSnapshot } from "./types";

export const CONTRACT_ADDRESS_KEY = "svs.contractAddress";

declare global {
  interface Window {
    ethereum?: Eip1193Provider & {
      on?: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
      isMetaMask?: boolean;
    };
  }
}

export function hasInjectedWallet(): boolean {
  return typeof window !== "undefined" && typeof window.ethereum !== "undefined";
}

export function getStoredContractAddress(): string {
  const fromEnv = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ?? "";
  if (typeof window === "undefined") return fromEnv;
  return window.localStorage.getItem(CONTRACT_ADDRESS_KEY) ?? fromEnv;
}

export function storeContractAddress(address: string): void {
  if (typeof window === "undefined") return;
  if (address) window.localStorage.setItem(CONTRACT_ADDRESS_KEY, address);
  else window.localStorage.removeItem(CONTRACT_ADDRESS_KEY);
}

export const CHAIN_NAMES: Record<number, string> = {
  1: "Ethereum Mainnet",
  11155111: "Sepolia",
  17000: "Holesky",
  1337: "Ganache",
  5777: "Ganache",
  31337: "Hardhat / Anvil",
  137: "Polygon",
  8453: "Base",
  42161: "Arbitrum One",
};

export interface WalletSession {
  provider: BrowserProvider;
  signer: JsonRpcSigner;
  account: string;
  chainId: number;
}

export async function connectWallet(requestAccounts: boolean): Promise<WalletSession | null> {
  if (!hasInjectedWallet()) throw new ChainError("No injected wallet found. Install MetaMask to use on-chain mode.");
  const provider = new BrowserProvider(window.ethereum!);
  const accounts: string[] = requestAccounts ? await provider.send("eth_requestAccounts", []) : await provider.send("eth_accounts", []);
  if (!accounts.length) return null;
  const signer = await provider.getSigner(accounts[0]);
  const network = await provider.getNetwork();
  return { provider, signer, account: await signer.getAddress(), chainId: Number(network.chainId) };
}

export function getVotingContract(session: WalletSession, address: string): Contract {
  if (!isAddress(address)) throw new ChainError("Enter the deployed Voting contract address first (Admin → Contract).");
  return new Contract(address, VOTING_ABI, session.signer);
}

export async function readSnapshot(contract: Contract, account: string | null): Promise<ElectionSnapshot> {
  const [owner, votingOpen, countRaw] = await Promise.all([
    contract.owner() as Promise<string>,
    contract.getVotingStatus() as Promise<boolean>,
    contract.getCandidatesCount() as Promise<bigint>,
  ]);
  const count = Number(countRaw);
  const candidates: Candidate[] = [];
  for (let i = 1; i <= count; i++) {
    const c = (await contract.getCandidate(i)) as [bigint, string, bigint];
    candidates.push({ id: Number(c[0]), name: c[1], voteCount: Number(c[2]) });
  }
  const hasVoted = account ? ((await contract.getHasVoted(account)) as boolean) : false;
  return {
    owner,
    votingOpen,
    candidates,
    candidatesCount: count,
    totalVotes: candidates.reduce((n, c) => n + c.voteCount, 0),
    hasVoted,
  };
}

/** Turns an ethers/RPC error into the contract's revert reason when one exists. */
export function explainError(err: unknown): string {
  const e = err as { reason?: string; shortMessage?: string; message?: string; code?: string | number; info?: { error?: { message?: string } } };
  if (e?.code === "ACTION_REJECTED" || e?.code === 4001) return "Transaction rejected in wallet";
  if (e?.reason) return e.reason;
  if (e?.info?.error?.message) return e.info.error.message;
  if (e?.shortMessage) return e.shortMessage;
  if (e?.message) return e.message.split("\n")[0]!.slice(0, 160);
  return "Transaction failed";
}
