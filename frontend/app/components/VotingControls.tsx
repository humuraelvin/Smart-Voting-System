import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface VotingControlsProps {
  isOwner: boolean;
  votingOpen: boolean;
  onStartVoting: () => Promise<void>;
  onEndVoting: () => Promise<void>;
}

const VotingControls: React.FC<VotingControlsProps> = ({
  isOwner,
  votingOpen,
  onStartVoting,
  onEndVoting,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleStartVoting = async () => {
    try {
      setIsProcessing(true);
      await onStartVoting();
    } catch (error) {
      console.error('Error starting voting:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEndVoting = async () => {
    try {
      setIsProcessing(true);
      await onEndVoting();
    } catch (error) {
      console.error('Error ending voting:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOwner) return null;

  return (
    <motion.div
      className="card my-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <h2 className="heading-2">Voting Controls</h2>
      
      <div className="flex flex-col sm:flex-row gap-4 mt-4">
        <motion.button
          className={`flex-1 ${
            !votingOpen
              ? 'btn-primary'
              : 'bg-secondary-300 text-secondary-500 cursor-not-allowed'
          }`}
          onClick={handleStartVoting}
          disabled={votingOpen || isProcessing}
          whileHover={!votingOpen && !isProcessing ? { scale: 1.02 } : {}}
          whileTap={!votingOpen && !isProcessing ? { scale: 0.98 } : {}}
        >
          {isProcessing && !votingOpen ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Starting...
            </span>
          ) : (
            'Start Voting'
          )}
        </motion.button>
        
        <motion.button
          className={`flex-1 ${
            votingOpen
              ? 'bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50'
              : 'bg-secondary-300 text-secondary-500 cursor-not-allowed font-semibold py-2 px-4 rounded-lg shadow-md'
          }`}
          onClick={handleEndVoting}
          disabled={!votingOpen || isProcessing}
          whileHover={votingOpen && !isProcessing ? { scale: 1.02 } : {}}
          whileTap={votingOpen && !isProcessing ? { scale: 0.98 } : {}}
        >
          {isProcessing && votingOpen ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Ending...
            </span>
          ) : (
            'End Voting'
          )}
        </motion.button>
      </div>
      
      <div className="mt-4">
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
      </div>
    </motion.div>
  );
};

export default VotingControls;
