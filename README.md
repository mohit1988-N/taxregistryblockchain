# Tax Registry Blockchain System

A blockchain-based tax registry system built with Solidity, Hardhat, Node.js, and vanilla JavaScript.

## Project Structure

\`\`\`
├── contracts/
│   └── TaxRegistry.sol          # Smart contract
├── scripts/
│   ├── deploy.js               # Deployment script
│   └── interact.js             # Contract interaction examples
├── test/
│   └── TaxRegistry.test.js     # Contract tests
├── backend/
│   └── server.js               # Node.js API server
├── frontend/
│   ├── index.html              # Frontend interface
│   ├── style.css               # Styling
│   └── app.js                  # Frontend JavaScript
├── hardhat.config.js           # Hardhat configuration
├── package.json                # Dependencies
└── .env                        # Environment variables
\`\`\`

## Setup Instructions

1. **Install Dependencies**
   \`\`\`bash
   npm install
   \`\`\`

2. **Start Local Blockchain**
   \`\`\`bash
   npm run node
   \`\`\`

3. **Deploy Contract** (in a new terminal)
   \`\`\`bash
   npm run compile
   npm run deploy
   \`\`\`

4. **Run Tests**
   \`\`\`bash
   npm test
   \`\`\`

5. **Start Backend API**
   \`\`\`bash
   npm run dev
   \`\`\`

6. **Open Frontend**
   Open `frontend/index.html` in your browser

## Smart Contract Features

- **registerTaxpayer**: Register new taxpayers (owner only)
- **getTaxpayer**: Retrieve taxpayer details
- **updateTaxPayment**: Update tax payment amounts (owner only)
- **getAllTaxpayerIDs**: Get list of all registered taxpayer IDs
- **getTaxpayerCount**: Get total number of registered taxpayers

## API Endpoints

- `POST /registerTaxpayer` - Register a new taxpayer
- `GET /getTaxpayer/:id` - Get taxpayer details
- `POST /updateTaxPayment` - Update tax payment

## Usage

1. Start the local Hardhat network
2. Deploy the smart contract
3. Start the backend server
4. Use the frontend interface to interact with the system
