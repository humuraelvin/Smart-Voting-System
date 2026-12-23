import { CONTRACT_SOURCE_PATH } from "@/lib/abi";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line/70 py-8 text-sm text-muted">
      <div className="container-x flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <p>
          Smart Voting System · Solidity <span className="mono">^0.8</span> contract at <span className="mono">{CONTRACT_SOURCE_PATH}</span>, Truffle migrations, Next.js front end.
        </p>
        <a href="https://github.com/humuraelvin/Smart-Voting-System" className="font-medium text-ink underline-offset-4 hover:underline" target="_blank" rel="noreferrer">
          Source on GitHub
        </a>
      </div>
    </footer>
  );
}
