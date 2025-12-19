'use client'

import { useState } from 'react'
import { FhevmInstance } from '@zama-fhe/relayer-sdk'
import { Contract, BrowserProvider } from 'ethers'
import WalletCoreABI from '@/abis/WalletCore.json'

interface WalletInterfaceProps {
  fhevm: FhevmInstance
  address: string
}

export default function WalletInterface({ fhevm, address }: WalletInterfaceProps) {
  const [balance, setBalance] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [recipient, setRecipient] = useState('')
  const [amount, setAmount] = useState('')

  const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || ''

  const decryptBalance = async () => {
    if (!contractAddress) return
    
    setLoading(true)
    try {
      const provider = new BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const contract = new Contract(contractAddress, WalletCoreABI, signer)

      // Make balance decryptable
      const tx1 = await contract.makeBalanceDecryptable()
      await tx1.wait()

      // Decrypt off-chain
      const publicKey = await fhevm.getPublicKey(contractAddress, BigInt(0))
      const decrypted = await fhevm.publicDecrypt(contractAddress, publicKey)

      // Verify on-chain
      const tx2 = await contract.verifyBalance(Number(decrypted), decrypted.signature)
      await tx2.wait()

      setBalance(Number(decrypted))
    } catch (error) {
      console.error('Error decrypting balance:', error)
    } finally {
      setLoading(false)
    }
  }

  const sendFunds = async () => {
    if (!contractAddress || !recipient || !amount) return

    setLoading(true)
    try {
      const provider = new BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const contract = new Contract(contractAddress, WalletCoreABI, signer)

      // Encrypt amount
      const encrypted = await fhevm.encrypt32(contractAddress, parseInt(amount))

      // Send transaction
      const tx = await contract.send(recipient, encrypted)
      await tx.wait()

      alert('Transaction sent!')
      setRecipient('')
      setAmount('')
    } catch (error) {
      console.error('Error sending funds:', error)
      alert('Error sending transaction')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 p-6 rounded-lg">
        <h2 className="text-2xl font-bold mb-4">Balance</h2>
        {balance !== null ? (
          <p className="text-3xl">{balance} ETH</p>
        ) : (
          <div>
            <p className="mb-4">🔒 Encrypted Balance</p>
            <button
              onClick={decryptBalance}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded disabled:opacity-50"
            >
              {loading ? 'Decrypting...' : '🔓 Show Balance'}
            </button>
          </div>
        )}
      </div>

      <div className="bg-gray-800 p-6 rounded-lg">
        <h2 className="text-2xl font-bold mb-4">Send</h2>
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Recipient Address"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="w-full bg-gray-700 px-4 py-2 rounded"
          />
          <input
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-gray-700 px-4 py-2 rounded"
          />
          <button
            onClick={sendFunds}
            disabled={loading || !recipient || !amount}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded disabled:opacity-50"
          >
            {loading ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  )
}

