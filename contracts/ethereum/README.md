# Ethereum Bridge Smart Contract

This directory contains the Ethereum Bridge smart contract implementation for the Age of Empires Token Bridge project.

## Overview

The Bridge contract handles the burning of resource tokens (Wood, Coal, Water, Gas) on Ethereum and emits detailed events for off-chain processing. It implements security best practices using OpenZeppelin's audited libraries.

## Features

- **Token Burning**: Securely burns tokens when bridging to another chain
- **Access Control**: Role-based access control for admin and operator functions
- **Pausable**: Emergency pause functionality to halt bridge operations
- **Reentrancy Protection**: Guards against reentrancy attacks
- **Token Whitelist**: Only approved tokens can be bridged
- **Event Emission**: Emits detailed `Bridged` events for off-chain relayer processing

## Prerequisites

- Node.js 18+ and npm
- Hardhat installed globally (optional): `npm install -g hardhat`

## Installation

```bash
# Install dependencies
npm install
```

## Compilation

```bash
# Compile contracts
npm run compile
```

## Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage
```

### Test Cases

The test suite covers:

- ✅ **TC-018-01**: Successful bridge and burn with event emission
- ✅ **TC-018-02**: Revert on paused contract
- ✅ **TC-018-03**: Admin and operator access control
- ✅ **TC-018-04**: Unsupported token rejection
- Additional edge cases (zero amounts, empty addresses, etc.)

## Deployment

### Local Network

```bash
# Start local Hardhat node
npx hardhat node

# In another terminal, deploy to local network
npm run deploy:local
```

### Testnet (Sepolia)

```bash
# Set environment variables
export SEPOLIA_RPC_URL="your_rpc_url"
export PRIVATE_KEY="your_private_key"
export ADMIN_ADDRESS="multi_sig_address"
export OPERATOR_ADDRESS="operator_address"
export TOKEN_ADDRESSES="token1,token2,token3"

# Deploy
npm run deploy:sepolia
```

### Mainnet

```bash
# Set environment variables
export MAINNET_RPC_URL="your_rpc_url"
export PRIVATE_KEY="your_private_key"
export ADMIN_ADDRESS="multi_sig_address"
export OPERATOR_ADDRESS="operator_address"
export TOKEN_ADDRESSES="token1,token2,token3"

# Deploy
npm run deploy:mainnet
```

## Contract Architecture

### Bridge.sol

Main bridge contract that:
- Inherits from OpenZeppelin's `AccessControl`, `Pausable`, and `ReentrancyGuard`
- Implements the `IBridge` interface
- Handles token burning and event emission

### Key Functions

- `bridge(address _token, uint256 _amount, string memory _destAddr)`: Main function to bridge tokens
- `addToken(address _token)`: Add token to whitelist (admin only)
- `removeToken(address _token)`: Remove token from whitelist (admin only)
- `pause()` / `unpause()`: Pause/unpause bridge (operator/admin only)
- `setFeeReceiver(address _feeReceiver)`: Set fee receiver address (admin only)

### Events

```solidity
event Bridged(
    bytes32 indexed sourceTxHash,
    address indexed sourceAddress,
    string destinationAddress,
    address indexed token,
    uint256 amount,
    uint256 timestamp
);
```

## Security Features

- **Reentrancy Guard**: All external calls are protected
- **Access Control**: Role-based permissions for sensitive operations
- **Pausable**: Emergency stop mechanism
- **Input Validation**: All inputs are validated
- **Custom Errors**: Gas-efficient error handling
- **SafeERC20**: Safe token transfer operations

## Development

### Project Structure

```
contracts/ethereum/
├── contracts/
│   ├── Bridge.sol              # Main bridge contract
│   ├── interfaces/
│   │   ├── IBridge.sol         # Bridge interface
│   │   └── IBurnable.sol       # Burnable token interface
│   └── mocks/
│       └── MockToken.sol       # Mock token for testing
├── scripts/
│   └── deploy.ts               # Deployment script
├── test/
│   └── Bridge.test.ts          # Test suite
├── hardhat.config.ts           # Hardhat configuration
└── package.json                # Dependencies
```

### Code Style

- Follow Solidity style guide
- Use NatSpec comments for all public functions
- Use custom errors instead of require strings
- Follow CEI (Checks-Effects-Interactions) pattern

## Verification

After deployment, verify the contract on Etherscan:

```bash
npx hardhat verify --network sepolia <CONTRACT_ADDRESS> <ADMIN_ADDRESS> <OPERATOR_ADDRESS>
```

## License

MIT

## Related Documentation

- [Software Design Document](../../docs/software-design.md)
- [STORY-018 Blueprint](../../docs/blueprints/STORY-018.md)
