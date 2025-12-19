# Wallet

Simple wallet where balances are completely hidden. You can send and receive, but nobody sees how much you have inside.

## Why?

Sometimes you don't want to show off your holdings. This wallet keeps everything private until you decide to reveal it.

## Features

- 🔒 Encrypted balances
- 🚀 Fast transfers
- 📱 Mobile friendly
- 🔐 Private transaction history

## Quick Start

```bash
npm install
cp .env.example .env
# fill in your .env file
npm run compile
npm run test
```

## Deploy

```bash
npm run deploy:sepolia
```

## Usage

1. Connect MetaMask
2. Deposit funds (amount gets encrypted automatically)
3. Send funds without revealing amounts
4. Decrypt balance only when you need to see it

## Tech Stack

- FHEVM v0.9
- Solidity 0.8.20
- Hardhat
- React/Next.js (frontend coming soon)

## Notes

The balance stays encrypted on-chain. Only you can decrypt it using the relayer SDK. Pretty neat, right?
