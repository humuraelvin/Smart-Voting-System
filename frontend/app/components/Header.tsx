import React from 'react';
import { motion } from 'framer-motion';

interface HeaderProps {
  isConnected: boolean;
  account: string | null;
  onConnect: () => void;
  onSwitchAccount: () => void;
}

const Header: React.FC<HeaderProps> = ({ isConnected, account, onConnect, onSwitchAccount }) => {
  return (
    <motion.header 
      className="bg-white dark:bg-secondary-900 shadow-md py-4"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100 }}
    >
      <div className="container-custom mx-auto flex justify-between items-center">
        <motion.h1 
          className="text-2xl font-bold text-primary-600 dark:text-primary-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          Smart Voting System
        </motion.h1>
        
        <div className="flex items-center space-x-4">
          {isConnected ? (
            <motion.div 
              className="flex items-center space-x-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="h-3 w-3 bg-accent-500 rounded-full"></div>
              <span className="text-sm text-secondary-600 dark:text-secondary-300">
                {account && `${account.substring(0, 6)}...${account.substring(account.length - 4)}`}
              </span>
              <button
                className="btn-secondary ml-4"
                onClick={onSwitchAccount}
              >
                Switch Account
              </button>
            </motion.div>
          ) : (
            <motion.button 
              className="btn-primary"
              onClick={onConnect}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              Connect MetaMask
            </motion.button>
          )}
        </div>
      </div>
    </motion.header>
  );
};

export default Header;
