import React from 'react';
import { motion } from 'framer-motion';

interface VotingStatusProps {
  votingOpen: boolean;
  hasVoted: boolean;
  candidatesCount: number;
  totalVotes: number;
}

const VotingStatus: React.FC<VotingStatusProps> = ({
  votingOpen,
  hasVoted,
  candidatesCount,
  totalVotes,
}) => {
  return (
    <motion.div
      className="card my-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="heading-2 mb-2">Voting Status</h2>
          
          <div className="space-y-2">
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
              votingOpen 
                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
            }`}>
              <span className={`h-2 w-2 rounded-full mr-2 ${
                votingOpen ? 'bg-green-500' : 'bg-red-500'
              }`}></span>
              {votingOpen ? 'Voting is Open' : 'Voting is Closed'}
            </div>
            
            {hasVoted && (
              <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 ml-2">
                <span className="h-2 w-2 rounded-full mr-2 bg-blue-500"></span>
                You have voted
              </div>
            )}
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 md:gap-8">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">
              {candidatesCount}
            </div>
            <div className="text-sm text-secondary-600 dark:text-secondary-400">
              Candidates
            </div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">
              {totalVotes}
            </div>
            <div className="text-sm text-secondary-600 dark:text-secondary-400">
              Total Votes
            </div>
          </div>
        </div>
      </div>
      
      {!votingOpen && (
        <div className="mt-4 p-3 bg-secondary-100 dark:bg-secondary-800 rounded-lg">
          <p className="text-sm text-secondary-600 dark:text-secondary-400">
            {candidatesCount === 0 
              ? "No candidates have been added yet. Add candidates to prepare for voting."
              : "Voting is currently closed. Wait for the administrator to start the voting process."}
          </p>
        </div>
      )}
      
      {votingOpen && !hasVoted && (
        <div className="mt-4 p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
          <p className="text-sm text-primary-800 dark:text-primary-300">
            Voting is open! Cast your vote by selecting a candidate below.
          </p>
        </div>
      )}
      
      {votingOpen && hasVoted && (
        <div className="mt-4 p-3 bg-accent-100 dark:bg-accent-900 rounded-lg">
          <p className="text-sm text-accent-800 dark:text-accent-300">
            Thank you for voting! You can view the results in real-time as votes are cast.
          </p>
        </div>
      )}
    </motion.div>
  );
};

export default VotingStatus;
