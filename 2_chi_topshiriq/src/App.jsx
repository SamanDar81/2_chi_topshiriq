import React, { useState, useEffect } from 'react';
import { 
  useAccount, 
  useReadContract, 
  useWriteContract, 
  useWaitForTransactionReceipt,
  useConfig
} from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { formatUnits } from 'viem';

// ABI for SimpleStorage
const CONTRACT_ABI = [
  {"inputs":[],"name":"getValue","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},
  {"inputs":[{"internalType":"uint256","name":"_value","type":"uint256"}],"name":"setValue","outputs":[],"stateMutability":"nonpayable","type":"function"},
  {"anonymous":false,"inputs":[{"indexed":false,"internalType":"uint256","name":"newValue","type":"uint256"}],"name":"ValueChanged","type":"event"}
];

const CONTRACT_ADDRESS = '0x6e99999999999999999999999999999999999999'; // Placeholder or User's actual contract

function App() {
  const { address, isConnected } = useAccount();
  const [inputValue, setInputValue] = useState('');
  
  // Read current value
  const { data: contractValue, refetch: refetchValue, isLoading: isReading } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getValue',
  });

  // Write function
  const { 
    data: hash, 
    writeContract, 
    isPending: isWritePending, 
    error: writeError 
  } = useWriteContract();

  // Transaction status
  const { 
    isLoading: isConfirming, 
    isSuccess: isConfirmed,
    error: confirmError 
  } = useWaitForTransactionReceipt({
    hash,
  });

  // Refetch when confirmed
  useEffect(() => {
    if (isConfirmed) {
      refetchValue();
    }
  }, [isConfirmed, refetchValue]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue) return;
    
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'setValue',
      args: [BigInt(inputValue)],
    });
  };

  return (
    <div className="app-container">
      <nav className="nav">
        <div className="brand">DApp v2.0</div>
        <ConnectButton />
      </nav>

      <main className="hero">
        <div className="glass-card main-card">
          <div className="card-header">
            <h1>Blockchain Storage</h1>
            <p>Interacting with Smart Contract on Sepolia</p>
          </div>

          <div className="value-display">
            <span className="label">Current Stored Value:</span>
            <div className="value">
              {isReading ? <div className="skeleton-text"></div> : (contractValue?.toString() || '0')}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="action-form">
            <div className="input-field">
              <input 
                type="number" 
                placeholder="Enter new value..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={!isConnected || isWritePending || isConfirming}
              />
            </div>
            
            <button 
              type="submit" 
              className="btn-submit"
              disabled={!isConnected || !inputValue || isWritePending || isConfirming}
            >
              {isWritePending ? 'Waiting for wallet...' : (isConfirming ? 'Processing...' : 'Update Data')}
            </button>
          </form>

          <footer className="status-footer">
            {isConfirming && (
              <div className="alert alert-pending">
                <div className="spinner-small"></div>
                Transaction pending... <a href={`https://sepolia.etherscan.io/tx/${hash}`} target="_blank" rel="noreferrer">View on Explorer</a>
              </div>
            )}
            
            {isConfirmed && (
              <div className="alert alert-success">
                ✅ Transaction confirmed successfully!
              </div>
            )}

            {(writeError || confirmError) && (
              <div className="alert alert-error">
                ❌ {writeError?.shortMessage || confirmError?.message || 'Something went wrong'}
              </div>
            )}
            
            {!isConnected && <p className="connect-prompt">Connect your wallet to start interacting</p>}
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
