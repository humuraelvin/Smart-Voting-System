import web3 from './web3';
import VotingContract from '../../../build/contracts/Voting.json';

let instance: any = null;

const getContract = async () => {
  if (instance) return instance;
  
  try {
    // Get the network ID
    const networkId = await web3.eth.net.getId();
    
    // Get the deployed contract address for this network
    const deployedNetwork = (VotingContract.networks as any)[networkId];
    
    if (!deployedNetwork) {
      throw new Error('Contract not deployed on the current network. Please switch to the correct network in MetaMask.');
    }
    
    // Create a new contract instance
    instance = new web3.eth.Contract(
      VotingContract.abi as any,
      deployedNetwork.address
    );
    
    return instance;
  } catch (error) {
    console.error('Error initializing contract:', error);
    throw error;
  }
};

export default getContract;
