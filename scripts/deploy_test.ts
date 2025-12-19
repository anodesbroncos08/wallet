import { ethers } from "hardhat";
import * as dotenv from "dotenv";
import * as fs from "fs";
import * as path from "path";

dotenv.config();

async function main() {
  const [deployer] = await ethers.getSigners();
  
  console.log("=".repeat(60));
  console.log("DEPLOYING STEALTHWALLET CONTRACTS");
  console.log("=".repeat(60));
  console.log("Deploying with account:", deployer.address);
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH");
  console.log("");
  
  const contracts: Record<string, string> = {};
  
  // Deploy WalletCore
  console.log("Deploying WalletCore...");
  const WalletCore = await ethers.getContractFactory("WalletCore");
  const walletCore = await WalletCore.deploy();
  await walletCore.waitForDeployment();
  const walletCoreAddress = await walletCore.getAddress();
  contracts["WalletCore"] = walletCoreAddress;
  console.log("✅ WalletCore deployed to:", walletCoreAddress);
  
  // Deploy BalanceVault
  console.log("\nDeploying BalanceVault...");
  const BalanceVault = await ethers.getContractFactory("BalanceVault");
  const balanceVault = await BalanceVault.deploy();
  await balanceVault.waitForDeployment();
  const balanceVaultAddress = await balanceVault.getAddress();
  contracts["BalanceVault"] = balanceVaultAddress;
  console.log("✅ BalanceVault deployed to:", balanceVaultAddress);
  
  // Deploy TransactionHistory
  console.log("\nDeploying TransactionHistory...");
  const TransactionHistory = await ethers.getContractFactory("TransactionHistory");
  const transactionHistory = await TransactionHistory.deploy();
  await transactionHistory.waitForDeployment();
  const transactionHistoryAddress = await transactionHistory.getAddress();
  contracts["TransactionHistory"] = transactionHistoryAddress;
  console.log("✅ TransactionHistory deployed to:", transactionHistoryAddress);
  
  // Summary
  console.log("\n" + "=".repeat(60));
  console.log("DEPLOYMENT SUMMARY");
  console.log("=".repeat(60));
  for (const [name, address] of Object.entries(contracts)) {
    console.log(`${name}: ${address}`);
  }
  console.log("=".repeat(60));
  
  // Save to contracts.json
  const contractsPath = path.join(__dirname, "..", "contracts.json");
  fs.writeFileSync(contractsPath, JSON.stringify(contracts, null, 2));
  console.log("\nContract addresses saved to contracts.json");
  
  // Save to .env format for frontend
  const envContent = Object.entries(contracts)
    .map(([name, address]) => `NEXT_PUBLIC_${name.toUpperCase()}_ADDRESS=${address}`)
    .join("\n");
  const frontendEnvPath = path.join(__dirname, "..", "frontend", ".env.local");
  fs.writeFileSync(frontendEnvPath, envContent);
  console.log("Frontend .env.local updated");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

