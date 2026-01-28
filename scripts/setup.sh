#!/bin/bash

# Tax Registry System Setup Script
echo "🏗️  Setting up Tax Registry System..."
echo "=================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are installed"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"

# Compile smart contracts
echo "🔨 Compiling smart contracts..."
npm run compile

if [ $? -ne 0 ]; then
    echo "❌ Failed to compile smart contracts"
    exit 1
fi

echo "✅ Smart contracts compiled successfully"

# Check if .env file exists, create if not
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cat > .env << EOL
# Private key for deployment (use a test account)
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
# Contract address (will be filled after deployment)
CONTRACT_ADDRESS=
# RPC URL for local network
RPC_URL=http://127.0.0.1:8545
# Backend server port
PORT=3001
EOL
    echo "✅ .env file created with default values"
else
    echo "✅ .env file already exists"
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Start the local blockchain: npm run node"
echo "2. Deploy the contract: npm run deploy"
echo "3. Start the backend server: npm run dev"
echo "4. Open frontend/index.html in your browser"
echo ""
echo "Or run the full integration test: npm run test:integration"
