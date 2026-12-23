# Smart Voting System DApp

## Live demo

**https://smart-voting-system-flame.vercel.app**

The hosted demo is the `frontend/` Next.js app. It has two modes, switchable from the banner at the top of every page:

- **Simulated chain** (default when no wallet is installed): the exact rules of `contracts/Voting.sol` (owner-only admin, one vote per address, open/close voting, public tally) run client-side and the state is stored in your browser's `localStorage`. You can switch between demo wallets, cast votes, get a transaction-style receipt, inspect the ledger and administer the poll as the owner.
- **Wallet mode** (when MetaMask or another EIP-1193 wallet is present): the UI talks to a real `Voting` deployment through ethers v6. Paste the contract address printed by `truffle migrate` on the Admin page.

Run the front end locally:

```bash
cd frontend
npm install
npm run dev      # http://localhost:3000
```

A decentralized voting application built with Ethereum, Solidity, and Next.js. This application allows users to create and participate in a secure, transparent voting process on the blockchain.

## Features

- **Create Candidates**: Admin can add candidates to the ballot
- **Secure Voting**: Each address can only vote once
- **Real-time Results**: See voting results update in real-time
- **Admin Controls**: Start and stop the voting process
- **MetaMask Integration**: Easy connection with MetaMask wallet
- **Responsive UI**: Beautiful interface that works on all devices

## Prerequisites

- [Node.js](https://nodejs.org/) (v16 or later)
- [Ganache](https://trufflesuite.com/ganache/) - Local Ethereum blockchain
- [MetaMask](https://metamask.io/) - Browser extension wallet
- [Truffle](https://trufflesuite.com/truffle/) - Ethereum development framework

## Setup Instructions

### 1. Clone the repository

```bash
git clone <repository-url>
cd Smart\ Voting\ System
```

### 2. Install dependencies

```bash
# Install Truffle globally if you haven't already
npm install -g truffle

# Install project dependencies
npm install
cd frontend
npm install
```

### 3. Start Ganache

Launch Ganache and make sure it's running on port 7545.

### 4. Compile and deploy smart contracts

```bash
# From the root directory
truffle compile
truffle migrate --reset
```

### 5. Configure MetaMask

- Connect MetaMask to your local Ganache blockchain (usually http://localhost:7545)
- Import a Ganache account using its private key

### 6. Start the frontend application

```bash
# From the frontend directory
npm run dev
```

### 7. Access the application

Open your browser and navigate to http://localhost:3000

## Usage

1. **Connect Wallet**: Click the "Connect MetaMask" button to connect your wallet
2. **Admin Functions** (only available to the contract owner):
   - Add candidates
   - Start and stop the voting process
3. **Voting**: Once voting is open, select a candidate to cast your vote
4. **View Results**: See real-time voting results

## Project Structure

- `/contracts`: Solidity smart contracts
- `/migrations`: Truffle migration scripts
- `/frontend`: Next.js frontend application
  - `/app`: Next.js app directory
  - `/app/components`: React components
  - `/app/utils`: Utility functions for web3 interaction

## License

MIT

## Acknowledgments

- Built with Truffle, Solidity, Next.js, and TailwindCSS
- Inspired by blockchain voting systems and decentralized applications
