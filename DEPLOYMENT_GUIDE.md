# Tax Registry System - Deployment Guide

## Prerequisites

- Node.js (v16 or higher)
- npm (v7 or higher)
- Git (optional, for cloning)

## Quick Start

### 1. Setup the Project

\`\`\`bash
# Make setup script executable (Linux/Mac)
chmod +x scripts/setup.sh

# Run setup script
./scripts/setup.sh

# Or manually:
npm install
npm run compile
\`\`\`

### 2. Start the Local Blockchain

Open a terminal and run:

\`\`\`bash
npm run node
\`\`\`

This will start a local Hardhat network on `http://127.0.0.1:8545` with 20 test accounts.

**Keep this terminal running throughout development.**

### 3. Deploy the Smart Contract

In a new terminal, run:

\`\`\`bash
npm run deploy
\`\`\`

This will:
- Deploy the TaxRegistry contract to the local network
- Save the contract address to your `.env` file
- Display the contract owner address

### 4. Start the Backend API

In another terminal, run:

\`\`\`bash
npm run dev
\`\`\`

This will start the Express server on `http://localhost:3001`.

### 5. Open the Frontend

Open `frontend/index.html` in your web browser. The interface will automatically connect to your local blockchain and backend API.

## Testing

### Run Unit Tests

\`\`\`bash
npm test
\`\`\`

### Run Integration Tests

\`\`\`bash
npm run test:integration
\`\`\`

This comprehensive test will:
- Test smart contract functionality
- Test backend API endpoints
- Test error handling
- Verify full system integration

### Manual Testing

1. **Register a Taxpayer**: Use the Register tab to add new taxpayers
2. **Search Taxpayers**: Use the Search tab to find existing taxpayers
3. **Update Payments**: Use the Update Payment tab to modify tax amounts

## Project Structure

\`\`\`
├── contracts/
│   └── TaxRegistry.sol          # Smart contract
├── scripts/
│   ├── deploy.js               # Deployment script
│   ├── interact.js             # Contract interaction examples
│   ├── test-integration.js     # Integration tests
│   └── setup.sh                # Setup script
├── test/
│   └── TaxRegistry.test.js     # Unit tests
├── backend/
│   └── server.js               # Express API server
├── frontend/
│   ├── index.html              # Web interface
│   ├── style.css               # Styling
│   └── app.js                  # Frontend JavaScript
├── hardhat.config.js           # Hardhat configuration
├── package.json                # Dependencies and scripts
└── .env                        # Environment variables
\`\`\`

## Environment Variables

The `.env` file contains:

\`\`\`env
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
CONTRACT_ADDRESS=                # Filled automatically after deployment
RPC_URL=http://127.0.0.1:8545
PORT=3001
\`\`\`

**Note**: The default private key is from Hardhat's first test account. Never use this in production.

## API Endpoints

- `GET /health` - Health check
- `GET /contractInfo` - Contract information
- `POST /registerTaxpayer` - Register new taxpayer
- `GET /getTaxpayer/:id` - Get taxpayer by ID
- `POST /updateTaxPayment` - Update tax payment
- `GET /getAllTaxpayers` - Get all taxpayer IDs

## Troubleshooting

### Common Issues

1. **"Contract not deployed" error**
   - Make sure you ran `npm run deploy` after starting the local node
   - Check that CONTRACT_ADDRESS is set in `.env`

2. **"Connection failed" in frontend**
   - Ensure the local Hardhat node is running (`npm run node`)
   - Check that the backend server is running (`npm run dev`)

3. **"Only the contract owner can perform this action"**
   - The backend uses the private key from `.env` to interact with the contract
   - Make sure the private key matches the deployer account

4. **Port already in use**
   - Change the PORT in `.env` if 3001 is occupied
   - For the blockchain, Hardhat uses port 8545 by default

### Reset Everything

To start fresh:

\`\`\`bash
# Stop all running processes (Ctrl+C)
# Clean compiled contracts
npm run clean

# Remove deployed contract address
# Edit .env and clear CONTRACT_ADDRESS=

# Restart from step 2
npm run node
npm run deploy
npm run dev
\`\`\`

## Production Deployment

For production deployment:

1. **Use a real Ethereum network** (mainnet, testnet)
2. **Secure private keys** (use environment variables, not hardcoded)
3. **Update RPC URLs** to point to your chosen network
4. **Add proper authentication** to the API
5. **Use HTTPS** for the frontend
6. **Add rate limiting** and other security measures

## Security Considerations

- The smart contract has owner-only functions for registration and updates
- All monetary values are handled in Wei (smallest ETH unit)
- Input validation is performed both in the frontend and backend
- The system uses ethers.js for secure blockchain interactions

## Support

If you encounter issues:

1. Check the console logs in your browser's developer tools
2. Check the terminal outputs for error messages
3. Run the integration tests to identify specific problems
4. Ensure all prerequisites are installed and up to date
