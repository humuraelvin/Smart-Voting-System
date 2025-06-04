import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface AddCandidateFormProps {
  onAddCandidate: (name: string) => Promise<void>;
  isOwner: boolean;
}

const AddCandidateForm: React.FC<AddCandidateFormProps> = ({ onAddCandidate, isOwner }) => {
  const [candidateName, setCandidateName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!candidateName.trim()) return;
    
    try {
      setIsSubmitting(true);
      await onAddCandidate(candidateName);
      setCandidateName('');
    } catch (error) {
      console.error('Error adding candidate:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOwner) return null;

  return (
    <motion.div 
      className="card my-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <h2 className="heading-2">Add New Candidate</h2>
      
      <form onSubmit={handleSubmit} className="mt-4">
        <div className="mb-4">
          <label htmlFor="candidateName" className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1">
            Candidate Name
          </label>
          <input
            type="text"
            id="candidateName"
            className="input-field bg-white dark:bg-secondary-100 text-black dark:text-secondary-900 placeholder-gray-400 dark:placeholder-secondary-500 border border-primary-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500 focus:outline-none"
            placeholder="Type candidate name..."
            aria-label="Candidate Name"
            value={candidateName}
            onChange={(e) => setCandidateName(e.target.value)}
            autoComplete="off"
            required
          />
        </div>
        
        <motion.button
          type="submit"
          className="btn-primary w-full"
          disabled={isSubmitting || !candidateName.trim()}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Adding...
            </span>
          ) : (
            'Add Candidate'
          )}
        </motion.button>
      </form>
    </motion.div>
  );
};

export default AddCandidateForm;
