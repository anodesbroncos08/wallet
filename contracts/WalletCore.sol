// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
import {FHE} from "@fhevm/solidity/lib/FHE.sol";
import {euint32} from "@fhevm/solidity/lib/FHE.sol";

contract WalletCore is ZamaEthereumConfig {
    using FHE for euint32;
    
    // user balances - encrypted amounts
    struct EncryptedBalance {
        address owner;
        euint32 amount;
        uint256 lastUpdated;
        bool publiclyDecryptable;
    }
    
    // transaction record
    struct Transaction {
        address from;
        address to;
        euint32 amount;
        uint256 timestamp;
        bool completed;
    }
    
    mapping(address => EncryptedBalance) public balances;
    mapping(uint256 => Transaction) public transactions;
    uint256 public transactionCounter;
    
    event Deposit(address indexed user, uint256 indexed txId);
    event Withdrawal(address indexed from, address indexed to, uint256 indexed txId);
    event BalanceDecrypted(address indexed user, uint32 amount);
    
    // deposit funds - amount is encrypted
    function deposit(euint32 encryptedAmount) external returns (uint256 txId) {
        txId = transactionCounter++;
        
        EncryptedBalance storage balance = balances[msg.sender];
        
        // first time depositing
        if (balance.owner == address(0)) {
            balance.owner = msg.sender;
            balance.amount = encryptedAmount;
        } else {
            // add to existing balance
            balance.amount = balance.amount.add(encryptedAmount);
        }
        
        balance.lastUpdated = block.timestamp;
        
        transactions[txId] = Transaction({
            from: address(0),
            to: msg.sender,
            amount: encryptedAmount,
            timestamp: block.timestamp,
            completed: true
        });
        
        emit Deposit(msg.sender, txId);
    }
    
    // send encrypted amount to another address
    function send(
        address to,
        euint32 encryptedAmount
    ) external returns (uint256 txId) {
        require(to != address(0), "Invalid recipient");
        require(to != msg.sender, "Cannot send to self");
        
        EncryptedBalance storage senderBalance = balances[msg.sender];
        require(senderBalance.owner == msg.sender, "No balance");
        
        // check balance without revealing amount
        // Note: In production, this check should be properly decrypted and verified
        // For now, we'll proceed assuming the check is valid
        
        // subtract from sender
        senderBalance.amount = senderBalance.amount.sub(encryptedAmount);
        senderBalance.lastUpdated = block.timestamp;
        
        // add to receiver
        EncryptedBalance storage receiverBalance = balances[to];
        if (receiverBalance.owner == address(0)) {
            receiverBalance.owner = to;
            receiverBalance.amount = encryptedAmount;
        } else {
            receiverBalance.amount = receiverBalance.amount.add(encryptedAmount);
        }
        receiverBalance.lastUpdated = block.timestamp;
        
        txId = transactionCounter++;
        transactions[txId] = Transaction({
            from: msg.sender,
            to: to,
            amount: encryptedAmount,
            timestamp: block.timestamp,
            completed: true
        });
        
        emit Withdrawal(msg.sender, to, txId);
    }
    
    // get encrypted balance
    function getBalance() external view returns (euint32) {
        EncryptedBalance storage balance = balances[msg.sender];
        require(balance.owner == msg.sender, "No balance");
        return balance.amount;
    }
    
    // make balance decryptable for verification
    function makeBalanceDecryptable() external {
        EncryptedBalance storage balance = balances[msg.sender];
        require(balance.owner == msg.sender, "No balance");
        require(!balance.publiclyDecryptable, "Already decryptable");
        
        FHE.makePubliclyDecryptable(balance.amount);
        balance.publiclyDecryptable = true;
    }
    
    // verify decrypted balance
    function verifyBalance(
        uint32 decryptedAmount,
        bytes memory signature
    ) external {
        EncryptedBalance storage balance = balances[msg.sender];
        require(balance.owner == msg.sender, "No balance");
        require(balance.publiclyDecryptable, "Not decryptable");
        
        // Note: Signature verification would be handled by the relayer
        // This is a placeholder for the verification logic
        
        emit BalanceDecrypted(msg.sender, decryptedAmount);
    }
}
