// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
import {euint32} from "@fhevm/solidity/lib/FHE.sol";

contract TransactionHistory is ZamaEthereumConfig {
    struct HistoryEntry {
        address from;
        address to;
        euint32 amount;
        uint256 timestamp;
        string txType; // "deposit", "withdrawal", "transfer"
    }
    
    mapping(address => uint256[]) public userTransactions;
    mapping(uint256 => HistoryEntry) public transactions;
    uint256 public totalTransactions;
    
    event TransactionRecorded(
        uint256 indexed txId,
        address indexed from,
        address indexed to
    );
    
    function recordTransaction(
        address from,
        address to,
        euint32 amount,
        string memory txType
    ) external returns (uint256 txId) {
        txId = totalTransactions++;
        
        transactions[txId] = HistoryEntry({
            from: from,
            to: to,
            amount: amount,
            timestamp: block.timestamp,
            txType: txType
        });
        
        if (from != address(0)) {
            userTransactions[from].push(txId);
        }
        if (to != address(0)) {
            userTransactions[to].push(txId);
        }
        
        emit TransactionRecorded(txId, from, to);
    }
    
    function getUserTransactionCount(address user) external view returns (uint256) {
        return userTransactions[user].length;
    }
    
    function getUserTransaction(address user, uint256 index) external view returns (uint256) {
        return userTransactions[user][index];
    }
}

