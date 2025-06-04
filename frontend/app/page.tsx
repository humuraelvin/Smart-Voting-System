"use client";

import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

import Header from './components/Header';
import AddCandidateForm from './components/AddCandidateForm';
import CandidateList from './components/CandidateList';
import VotingControls from './components/VotingControls';
import VotingStatus from './components/VotingStatus';
import Loading from './components/Loading';

import web3 from './utils/web3';
import getContract from './utils/contract';

interface Candidate {
  id: number;
  name: string;
  voteCount: number;
}

export default function Home() {
  // State variables
  const [account, setAccount] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [contract, setContract] = useState<any>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [votingOpen, setVotingOpen] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [totalVotes, setTotalVotes] = useState(0);

  // Initialize web3 and contract
  useEffect(() => {
    const init = async () => {
      try {
        // Check if MetaMask is installed
        if (typeof window.ethereum === 'undefined') {
          toast.error('Please install MetaMask to use this application');
          setLoading(false);
          return;
        }

        // Get contract instance
        const contractInstance = await getContract();
        setContract(contractInstance);

        // Try to get accounts
        const accounts = await web3.eth.getAccounts();
        if (accounts.length > 0) {
          handleAccountsChanged(accounts);
        }

        // Listen for account changes
        window.ethereum.on('accountsChanged', handleAccountsChanged);

        setLoading(false);
      } catch (error) {
        console.error('Initialization error:', error);
        toast.error('Failed to initialize the application');
        setLoading(false);
      }
    };

    init();

    // Cleanup listeners
    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      }
    };
  }, []);

  // Load contract data when account or contract changes
  useEffect(() => {
    if (contract && account) {
      loadContractData();
    }
  }, [contract, account]);

  // Handle account changes
  const handleAccountsChanged = async (accounts: string[]) => {
    if (accounts.length === 0) {
      setAccount(null);
      setIsOwner(false);
    } else {
      setAccount(accounts[0]);
      
      // Check if current account is the contract owner
      if (contract) {
        const owner = await contract.methods.owner().call();
        setIsOwner(accounts[0].toLowerCase() === owner.toLowerCase());
      }
    }
  };

  // Connect to MetaMask
  const connectWallet = async () => {
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      handleAccountsChanged(accounts);
      toast.success('Connected to MetaMask');
    } catch (error) {
      console.error('Connection error:', error);
      toast.error('Failed to connect to MetaMask');
    }
  };

  // Load contract data
  const loadContractData = async () => {
    try {
      setLoading(true);
      
      // Get voting status
      const votingStatus = await contract.methods.getVotingStatus().call();
      setVotingOpen(votingStatus);
      
      // Check if user has voted
      const voted = await contract.methods.getHasVoted(account).call();
      setHasVoted(voted);
      
      // Get candidates count
      const count = await contract.methods.getCandidatesCount().call();
      
      // Get all candidates
      const candidatesArray: Candidate[] = [];
      let votesCount = 0;
      
      for (let i = 0; i < count; i++) {
        try {
          const candidate = await contract.methods.getCandidate(i).call();
          const candidateObj = {
            id: parseInt(candidate.id),
            name: candidate.name,
            voteCount: parseInt(candidate.voteCount),
          };
          candidatesArray.push(candidateObj);
          votesCount += parseInt(candidate.voteCount);
        } catch (err) {
          console.error(`Error loading candidate at index ${i}:`, err);
        }
      }
      setCandidates(candidatesArray);
      setTotalVotes(votesCount);
      
      // Check if current account is the contract owner
      if (account) {
        const owner = await contract.methods.owner().call();
        setIsOwner(account.toLowerCase() === owner.toLowerCase());
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error loading contract data:', error);
      toast.error('Failed to load voting data');
      setLoading(false);
    }
  };

  // Add a new candidate
  const addCandidate = async (name: string) => {
    try {
      await contract.methods.addCandidate(name).send({ from: account });
      toast.success(`Added candidate: ${name}`);
      loadContractData();
    } catch (error) {
      console.error('Error adding candidate:', error);
      toast.error('Failed to add candidate');
    }
  };

  // Vote for a candidate
  const vote = async (candidateId: number) => {
    try {
      await contract.methods.vote(candidateId).send({ from: account });
      toast.success('Vote cast successfully');
      loadContractData();
    } catch (error) {
      console.error('Error voting:', error);
      toast.error('Failed to cast vote');
    }
  };

  // Start voting
  const startVoting = async () => {
    try {
      await contract.methods.startVoting().send({ from: account });
      toast.success('Voting started');
      loadContractData();
    } catch (error) {
      console.error('Error starting voting:', error);
      toast.error('Failed to start voting');
    }
  };

  // End voting
  const endVoting = async () => {
    try {
      await contract.methods.endVoting().send({ from: account });
      toast.success('Voting ended');
      loadContractData();
    } catch (error) {
      console.error('Error ending voting:', error);
      toast.error('Failed to end voting');
    }
  };

  // Setup event listeners for contract events
  useEffect(() => {
    if (!contract) return;

    const setupEventListeners = async () => {
      if (!contract.events) return;
      // Listen for CandidateAdded events
      if (contract.events.CandidateAdded) {
        const eventInstance = contract.events.CandidateAdded({});
        if (eventInstance && typeof eventInstance.on === 'function') {
          eventInstance.on('data', () => {
            loadContractData();
          });
          eventInstance.on('error', (error: any) => {
            console.error('Error in CandidateAdded event:', error);
          });
        }
      }
      // Listen for VoteCast events
      if (contract.events.VoteCast) {
        const eventInstance = contract.events.VoteCast({});
        if (eventInstance && typeof eventInstance.on === 'function') {
          eventInstance.on('data', () => {
            loadContractData();
          });
          eventInstance.on('error', (error: any) => {
            console.error('Error in VoteCast event:', error);
          });
        }
      }
      // Listen for VotingStatusChanged events
      if (contract.events.VotingStatusChanged) {
        const eventInstance = contract.events.VotingStatusChanged({});
        if (eventInstance && typeof eventInstance.on === 'function') {
          eventInstance.on('data', () => {
            loadContractData();
          });
          eventInstance.on('error', (error: any) => {
            console.error('Error in VotingStatusChanged event:', error);
          });
        }
      }
    };

    setupEventListeners();
  }, [contract]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header 
        isConnected={!!account} 
        account={account} 
        onConnect={connectWallet} 
        onSwitchAccount={async () => {
          try {
            // Use wallet_requestPermissions to show MetaMask account selector popup
            await window.ethereum.request({
              method: 'wallet_requestPermissions',
              params: [{ eth_accounts: {} }]
            });
            // After switching accounts, reload accounts and contract data
            const accounts = await window.ethereum.request({ method: 'eth_accounts' });
            handleAccountsChanged(accounts);
            loadContractData();
            toast.info('Account switched!');
          } catch (error) {
            toast.error('Failed to switch account');
          }
        }}
      />
      
      <main className="flex-grow py-8">
        <div className="container-custom">
          <motion.h1 
            className="heading-1 text-center"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            A Simple Voting Distributed Application Smart Contract
          </motion.h1>
          
          {!account ? (
            <motion.div 
              className="card text-center my-8 py-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="heading-2 mb-6">Connect Your Wallet to Start</h2>
              <p className="text-secondary-600 dark:text-secondary-400 mb-8">
                Please connect your MetaMask wallet to interact with the voting system.
              </p>
              <motion.button 
                className="btn-primary mx-auto"
                onClick={connectWallet}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Connect MetaMask
              </motion.button>
            </motion.div>
          ) : loading ? (
            <Loading message="Loading voting data..." />
          ) : (
            <>
              <VotingStatus 
                votingOpen={votingOpen} 
                hasVoted={hasVoted} 
                candidatesCount={candidates.length} 
                totalVotes={totalVotes} 
              />
              
              {isOwner && (
                <>
                  <VotingControls 
                    isOwner={isOwner} 
                    votingOpen={votingOpen} 
                    onStartVoting={startVoting} 
                    onEndVoting={endVoting} 
                  />
                  
                  <AddCandidateForm 
                    onAddCandidate={addCandidate} 
                    isOwner={isOwner} 
                  />
                </>
              )}
              
              <CandidateList 
                candidates={candidates} 
                votingOpen={votingOpen} 
                hasVoted={hasVoted} 
                onVote={vote} 
                totalVotes={totalVotes} 
              />
            </>
          )}
        </div>
      </main>
      
      <footer className="bg-white dark:bg-secondary-900 shadow-md py-4 mt-auto">
        <div className="container-custom">
          <p className="text-center text-sm text-secondary-600 dark:text-secondary-400">
            &copy; {new Date().getFullYear()} Smart Voting System - Built with Ethereum, Solidity, and Next.js
          </p>
        </div>
      </footer>
    </div>
  );
}
