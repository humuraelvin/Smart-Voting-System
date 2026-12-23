import { addressGradient } from "@/lib/format";

export function AddressAvatar({ address, size = 28, className = "" }: { address: string; size?: number; className?: string }) {
  return <span aria-hidden className={`inline-block shrink-0 rounded-full ring-2 ring-surface ${className}`} style={{ width: size, height: size, background: addressGradient(address) }} />;
}
