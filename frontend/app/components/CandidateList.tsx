import React from 'react';
import { motion } from 'framer-motion';

interface Candidate {
  id: number;
  name: string;
  voteCount: number;
}

interface CandidateListProps {
  candidates: Candidate[];
  votingOpen: boolean;
  hasVoted: boolean;
  onVote: (candidateId: number) => void;
  totalVotes: number;
}

const CandidateList: React.FC<CandidateListProps> = ({ 
  candidates, 
  votingOpen, 
  hasVoted, 
  onVote,
  totalVotes
}) => {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="my-8">
      <h2 className="heading-2 text-center">Candidates</h2>
      
      {candidates.length === 0 ? (
        <div className="text-center text-secondary-500 dark:text-secondary-400 mt-8 flex flex-col items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-2 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 20.5C6.201 20.5 1 15.299 1 9.5S6.201-1.5 12-1.5s11 5.701 11 11.5-5.201 11-11 11z" /></svg>
          <div>No candidates have been added yet.</div>
        </div>
      ) : (
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6"
          variants={container}
          initial="hidden"
          animate="show"
        >
          {candidates.map((candidate) => (
            <motion.div 
              key={candidate.id} 
              className="card hover:border-primary-500 hover:border-2 border-2 border-transparent"
              variants={item}
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex flex-col h-full">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-secondary-800 dark:text-white mb-2">
                    {candidate.name}
                  </h3>
                  
                  <div className="mt-2 mb-4">
                    <div className="flex justify-between text-sm text-secondary-600 dark:text-secondary-300 mb-1">
                      <span>Votes:</span>
                      <span>{candidate.voteCount}</span>
                    </div>
                    <div className="w-full bg-secondary-200 dark:bg-secondary-700 rounded-full h-2.5">
                      <div 
                        className="bg-primary-600 h-2.5 rounded-full" 
                        style={{ 
                          width: totalVotes > 0 
                            ? `${(candidate.voteCount / totalVotes) * 100}%` 
                            : '0%' 
                        }}
                      ></div>
                    </div>
                    <div className="text-right text-xs text-secondary-500 dark:text-secondary-400 mt-1">
                      {totalVotes > 0 
                        ? `${((candidate.voteCount / totalVotes) * 100).toFixed(1)}%` 
                        : '0%'}
                    </div>
                  </div>
                </div>
                
                <motion.button
                  className={`w-full mt-4 ${
                    votingOpen && !hasVoted
                      ? 'btn-primary'
                      : 'bg-secondary-300 text-secondary-500 cursor-not-allowed'
                  }`}
                  onClick={() => onVote(candidate.id)}
                  disabled={!votingOpen || hasVoted}
                  whileHover={votingOpen && !hasVoted ? { scale: 1.03 } : {}}
                  whileTap={votingOpen && !hasVoted ? { scale: 0.97 } : {}}
                >
                  {hasVoted ? 'Already Voted' : 'Vote'}
                </motion.button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default CandidateList;
