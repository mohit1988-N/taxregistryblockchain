const express = require("express")
const cors = require("cors")
const { ethers } = require("ethers")
require("dotenv").config()

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())

// Contract ABI (Application Binary Interface)
const TAX_REGISTRY_ABI = [
  "function registerTaxpayer(string memory name, string memory taxpayerID, uint256 income, uint256 taxPaid) public",
  "function getTaxpayer(string memory taxpayerID) public view returns (string memory name, string memory id, uint256 income, uint256 taxPaid)",
  "function updateTaxPayment(string memory taxpayerID, uint256 amount) public",
  "function getAllTaxpayerIDs() public view returns (string[] memory)",
  "function getTaxpayerCount() public view returns (uint256)",
  "function owner() public view returns (address)",
  "event TaxpayerRegistered(string indexed taxpayerID, string name, uint256 income)",
  "event TaxPaymentUpdated(string indexed taxpayerID, uint256 newAmount)",
]

// Initialize provider and contract
let provider
let contract
let wallet

async function initializeContract() {
  try {
    // Connect to local Hardhat network
    provider = new ethers.JsonRpcProvider(process.env.RPC_URL || "http://127.0.0.1:8545")

    // Create wallet from private key (contract owner)
    if (!process.env.PRIVATE_KEY) {
      console.error("PRIVATE_KEY not found in environment variables")
      process.exit(1)
    }

    wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider)

    // Get contract address
    const contractAddress = process.env.CONTRACT_ADDRESS
    if (!contractAddress) {
      console.error("CONTRACT_ADDRESS not found in environment variables")
      console.error("Please deploy the contract first using: npm run deploy")
      process.exit(1)
    }

    // Initialize contract instance
    contract = new ethers.Contract(contractAddress, TAX_REGISTRY_ABI, wallet)

    console.log("Contract initialized at:", contractAddress)
    console.log("Connected as owner:", wallet.address)

    // Verify contract owner
    const owner = await contract.owner()
    if (owner.toLowerCase() !== wallet.address.toLowerCase()) {
      console.warn("Warning: Connected wallet is not the contract owner")
      console.warn(`Contract owner: ${owner}`)
      console.warn(`Connected wallet: ${wallet.address}`)
    }
  } catch (error) {
    console.error("Failed to initialize contract:", error.message)
    process.exit(1)
  }
}

// Helper function to handle contract errors
function handleContractError(error) {
  console.error("Contract error:", error)

  if (error.message.includes("Only the contract owner")) {
    return { error: "Unauthorized: Only the contract owner can perform this action" }
  } else if (error.message.includes("Taxpayer already exists")) {
    return { error: "Taxpayer with this ID already exists" }
  } else if (error.message.includes("Taxpayer does not exist")) {
    return { error: "Taxpayer not found" }
  } else if (error.message.includes("Name cannot be empty")) {
    return { error: "Name cannot be empty" }
  } else if (error.message.includes("Taxpayer ID cannot be empty")) {
    return { error: "Taxpayer ID cannot be empty" }
  } else {
    return { error: "Transaction failed: " + error.message }
  }
}

// Routes

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Tax Registry API is running",
    contractAddress: process.env.CONTRACT_ADDRESS,
    network: process.env.RPC_URL || "http://127.0.0.1:8545",
  })
})

// Register a new taxpayer
app.post("/registerTaxpayer", async (req, res) => {
  try {
    const { name, taxpayerID, income, taxPaid } = req.body

    // Validate input
    if (!name || !taxpayerID || income === undefined || taxPaid === undefined) {
      return res.status(400).json({
        error: "Missing required fields: name, taxpayerID, income, taxPaid",
      })
    }

    if (typeof name !== "string" || typeof taxpayerID !== "string") {
      return res.status(400).json({
        error: "Name and taxpayerID must be strings",
      })
    }

    if (isNaN(income) || isNaN(taxPaid) || income < 0 || taxPaid < 0) {
      return res.status(400).json({
        error: "Income and taxPaid must be non-negative numbers",
      })
    }

    console.log(`Registering taxpayer: ${name} (${taxpayerID})`)

    // Convert to Wei (assuming input is in ETH)
    const incomeWei = ethers.parseEther(income.toString())
    const taxPaidWei = ethers.parseEther(taxPaid.toString())

    // Call smart contract
    const tx = await contract.registerTaxpayer(name, taxpayerID, incomeWei, taxPaidWei)
    const receipt = await tx.wait()

    console.log(`Taxpayer registered successfully. Transaction hash: ${receipt.hash}`)

    res.json({
      success: true,
      message: "Taxpayer registered successfully",
      taxpayerID,
      transactionHash: receipt.hash,
      blockNumber: receipt.blockNumber,
    })
  } catch (error) {
    console.error("Error registering taxpayer:", error)
    const errorResponse = handleContractError(error)
    res.status(400).json(errorResponse)
  }
})

// Get taxpayer details
app.get("/getTaxpayer/:id", async (req, res) => {
  try {
    const taxpayerID = req.params.id

    if (!taxpayerID) {
      return res.status(400).json({ error: "Taxpayer ID is required" })
    }

    console.log(`Getting taxpayer details for: ${taxpayerID}`)

    // Call smart contract
    const result = await contract.getTaxpayer(taxpayerID)

    const taxpayer = {
      name: result[0],
      taxpayerID: result[1],
      income: ethers.formatEther(result[2]),
      taxPaid: ethers.formatEther(result[3]),
    }

    console.log(`Taxpayer found: ${taxpayer.name}`)

    res.json({
      success: true,
      taxpayer,
    })
  } catch (error) {
    console.error("Error getting taxpayer:", error)
    const errorResponse = handleContractError(error)
    res.status(404).json(errorResponse)
  }
})

// Update tax payment
app.post("/updateTaxPayment", async (req, res) => {
  try {
    const { taxpayerID, amount } = req.body

    // Validate input
    if (!taxpayerID || amount === undefined) {
      return res.status(400).json({
        error: "Missing required fields: taxpayerID, amount",
      })
    }

    if (typeof taxpayerID !== "string") {
      return res.status(400).json({
        error: "taxpayerID must be a string",
      })
    }

    if (isNaN(amount) || amount < 0) {
      return res.status(400).json({
        error: "Amount must be a non-negative number",
      })
    }

    console.log(`Updating tax payment for ${taxpayerID}: ${amount} ETH`)

    // Convert to Wei
    const amountWei = ethers.parseEther(amount.toString())

    // Call smart contract
    const tx = await contract.updateTaxPayment(taxpayerID, amountWei)
    const receipt = await tx.wait()

    console.log(`Tax payment updated successfully. Transaction hash: ${receipt.hash}`)

    res.json({
      success: true,
      message: "Tax payment updated successfully",
      taxpayerID,
      newAmount: amount,
      transactionHash: receipt.hash,
      blockNumber: receipt.blockNumber,
    })
  } catch (error) {
    console.error("Error updating tax payment:", error)
    const errorResponse = handleContractError(error)
    res.status(400).json(errorResponse)
  }
})

// Get all taxpayer IDs
app.get("/getAllTaxpayers", async (req, res) => {
  try {
    console.log("Getting all taxpayer IDs")

    const taxpayerIDs = await contract.getAllTaxpayerIDs()
    const count = await contract.getTaxpayerCount()

    res.json({
      success: true,
      taxpayerIDs,
      count: count.toString(),
    })
  } catch (error) {
    console.error("Error getting all taxpayers:", error)
    res.status(500).json({ error: "Failed to retrieve taxpayers" })
  }
})

// Get contract info
app.get("/contractInfo", async (req, res) => {
  try {
    const owner = await contract.owner()
    const count = await contract.getTaxpayerCount()

    res.json({
      success: true,
      contractAddress: process.env.CONTRACT_ADDRESS,
      owner,
      taxpayerCount: count.toString(),
      network: process.env.RPC_URL || "http://127.0.0.1:8545",
    })
  } catch (error) {
    console.error("Error getting contract info:", error)
    res.status(500).json({ error: "Failed to retrieve contract information" })
  }
})

// Error handling middleware
app.use((error, req, res, next) => {
  console.error("Unhandled error:", error)
  res.status(500).json({ error: "Internal server error" })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" })
})

// Start server
async function startServer() {
  await initializeContract()

  app.listen(PORT, () => {
    console.log(`Tax Registry API server running on port ${PORT}`)
    console.log(`Health check: http://localhost:${PORT}/health`)
    console.log("\nAvailable endpoints:")
    console.log(`  POST http://localhost:${PORT}/registerTaxpayer`)
    console.log(`  GET  http://localhost:${PORT}/getTaxpayer/:id`)
    console.log(`  POST http://localhost:${PORT}/updateTaxPayment`)
    console.log(`  GET  http://localhost:${PORT}/getAllTaxpayers`)
    console.log(`  GET  http://localhost:${PORT}/contractInfo`)
  })
}

// Handle graceful shutdown
process.on("SIGINT", () => {
  console.log("\nShutting down server...")
  process.exit(0)
})

process.on("SIGTERM", () => {
  console.log("\nShutting down server...")
  process.exit(0)
})

startServer().catch((error) => {
  console.error("Failed to start server:", error)
  process.exit(1)
})
