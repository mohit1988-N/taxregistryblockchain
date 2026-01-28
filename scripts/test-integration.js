const { ethers } = require("hardhat")
const axios = require("axios")
require("dotenv").config()

// Test configuration
const API_BASE_URL = "http://localhost:3001"
const TEST_TAXPAYERS = [
  {
    name: "Alice Johnson",
    taxpayerID: "TEST001",
    income: "0.05",
    taxPaid: "0.005",
  },
  {
    name: "Bob Smith",
    taxpayerID: "TEST002",
    income: "0.075",
    taxPaid: "0.0075",
  },
  {
    name: "Carol Davis",
    taxpayerID: "TEST003",
    income: "0.1",
    taxPaid: "0.01",
  },
]

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function testAPIEndpoint(endpoint, options = {}) {
  try {
    const response = await axios({
      url: `${API_BASE_URL}${endpoint}`,
      method: options.method || "GET",
      data: options.data,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message,
      status: error.response?.status,
    }
  }
}

async function testSmartContract() {
  console.log("\n🔗 Testing Smart Contract Direct Interaction...")

  try {
    // Get contract address
    const contractAddress = process.env.CONTRACT_ADDRESS
    if (!contractAddress) {
      throw new Error("CONTRACT_ADDRESS not found in .env")
    }

    // Initialize contract
    const TaxRegistry = await ethers.getContractFactory("TaxRegistry")
    const taxRegistry = TaxRegistry.attach(contractAddress)

    // Test contract owner
    const owner = await taxRegistry.owner()
    console.log(`✅ Contract owner: ${owner}`)

    // Test initial taxpayer count
    const initialCount = await taxRegistry.getTaxpayerCount()
    console.log(`✅ Initial taxpayer count: ${initialCount}`)

    // Test registering a taxpayer directly
    const [deployer] = await ethers.getSigners()
    const tx = await taxRegistry.registerTaxpayer(
      "Direct Test User",
      "DIRECT001",
      ethers.parseEther("0.02"),
      ethers.parseEther("0.002"),
    )
    await tx.wait()
    console.log("✅ Direct taxpayer registration successful")

    // Test getting taxpayer
    const taxpayer = await taxRegistry.getTaxpayer("DIRECT001")
    console.log(`✅ Retrieved taxpayer: ${taxpayer[0]} (${taxpayer[1]})`)

    // Test updating tax payment
    const updateTx = await taxRegistry.updateTaxPayment("DIRECT001", ethers.parseEther("0.003"))
    await updateTx.wait()
    console.log("✅ Tax payment update successful")

    // Verify update
    const updatedTaxpayer = await taxRegistry.getTaxpayer("DIRECT001")
    console.log(`✅ Updated tax payment: ${ethers.formatEther(updatedTaxpayer[3])} ETH`)

    return true
  } catch (error) {
    console.error("❌ Smart contract test failed:", error.message)
    return false
  }
}

async function testBackendAPI() {
  console.log("\n🌐 Testing Backend API...")

  // Test health endpoint
  console.log("Testing health endpoint...")
  const healthResult = await testAPIEndpoint("/health")
  if (!healthResult.success) {
    console.error("❌ Health check failed:", healthResult.error)
    return false
  }
  console.log("✅ Health check passed")

  // Test contract info endpoint
  console.log("Testing contract info endpoint...")
  const contractInfoResult = await testAPIEndpoint("/contractInfo")
  if (!contractInfoResult.success) {
    console.error("❌ Contract info failed:", contractInfoResult.error)
    return false
  }
  console.log("✅ Contract info retrieved")

  // Test registering taxpayers via API
  console.log("Testing taxpayer registration via API...")
  for (const taxpayer of TEST_TAXPAYERS) {
    const registerResult = await testAPIEndpoint("/registerTaxpayer", {
      method: "POST",
      data: taxpayer,
    })

    if (!registerResult.success) {
      console.error(`❌ Failed to register ${taxpayer.name}:`, registerResult.error)
      return false
    }
    console.log(`✅ Registered ${taxpayer.name} (${taxpayer.taxpayerID})`)
    await sleep(1000) // Wait between registrations
  }

  // Test getting taxpayers via API
  console.log("Testing taxpayer retrieval via API...")
  for (const taxpayer of TEST_TAXPAYERS) {
    const getResult = await testAPIEndpoint(`/getTaxpayer/${taxpayer.taxpayerID}`)

    if (!getResult.success) {
      console.error(`❌ Failed to get ${taxpayer.taxpayerID}:`, getResult.error)
      return false
    }

    const retrieved = getResult.data.taxpayer
    if (retrieved.name !== taxpayer.name || retrieved.taxpayerID !== taxpayer.taxpayerID) {
      console.error(`❌ Data mismatch for ${taxpayer.taxpayerID}`)
      return false
    }
    console.log(`✅ Retrieved ${retrieved.name} (${retrieved.taxpayerID})`)
  }

  // Test updating tax payments via API
  console.log("Testing tax payment updates via API...")
  const updateData = {
    taxpayerID: TEST_TAXPAYERS[0].taxpayerID,
    amount: "0.008",
  }

  const updateResult = await testAPIEndpoint("/updateTaxPayment", {
    method: "POST",
    data: updateData,
  })

  if (!updateResult.success) {
    console.error("❌ Failed to update tax payment:", updateResult.error)
    return false
  }
  console.log(`✅ Updated tax payment for ${updateData.taxpayerID}`)

  // Verify the update
  const verifyResult = await testAPIEndpoint(`/getTaxpayer/${updateData.taxpayerID}`)
  if (verifyResult.success && verifyResult.data.taxpayer.taxPaid === updateData.amount) {
    console.log("✅ Tax payment update verified")
  } else {
    console.error("❌ Tax payment update verification failed")
    return false
  }

  // Test getting all taxpayers
  console.log("Testing get all taxpayers endpoint...")
  const allTaxpayersResult = await testAPIEndpoint("/getAllTaxpayers")
  if (!allTaxpayersResult.success) {
    console.error("❌ Failed to get all taxpayers:", allTaxpayersResult.error)
    return false
  }
  console.log(`✅ Retrieved ${allTaxpayersResult.data.count} total taxpayers`)

  return true
}

async function testErrorHandling() {
  console.log("\n🚨 Testing Error Handling...")

  // Test duplicate registration
  const duplicateResult = await testAPIEndpoint("/registerTaxpayer", {
    method: "POST",
    data: TEST_TAXPAYERS[0], // Try to register the same taxpayer again
  })

  if (duplicateResult.success) {
    console.error("❌ Duplicate registration should have failed")
    return false
  }
  console.log("✅ Duplicate registration properly rejected")

  // Test getting non-existent taxpayer
  const nonExistentResult = await testAPIEndpoint("/getTaxpayer/NONEXISTENT")
  if (nonExistentResult.success) {
    console.error("❌ Non-existent taxpayer lookup should have failed")
    return false
  }
  console.log("✅ Non-existent taxpayer properly rejected")

  // Test invalid data
  const invalidResult = await testAPIEndpoint("/registerTaxpayer", {
    method: "POST",
    data: {
      name: "",
      taxpayerID: "INVALID",
      income: -1,
      taxPaid: "invalid",
    },
  })

  if (invalidResult.success) {
    console.error("❌ Invalid data should have been rejected")
    return false
  }
  console.log("✅ Invalid data properly rejected")

  return true
}

async function runIntegrationTests() {
  console.log("🧪 Starting Tax Registry System Integration Tests")
  console.log("=".repeat(60))

  let allTestsPassed = true

  // Test smart contract
  const contractTestPassed = await testSmartContract()
  allTestsPassed = allTestsPassed && contractTestPassed

  // Wait for backend to be ready
  console.log("\n⏳ Waiting for backend API to be ready...")
  let backendReady = false
  for (let i = 0; i < 10; i++) {
    const healthResult = await testAPIEndpoint("/health")
    if (healthResult.success) {
      backendReady = true
      break
    }
    console.log(`Attempt ${i + 1}/10: Backend not ready, waiting...`)
    await sleep(2000)
  }

  if (!backendReady) {
    console.error("❌ Backend API is not responding. Please start the backend server.")
    return false
  }

  // Test backend API
  const apiTestPassed = await testBackendAPI()
  allTestsPassed = allTestsPassed && apiTestPassed

  // Test error handling
  const errorTestPassed = await testErrorHandling()
  allTestsPassed = allTestsPassed && errorTestPassed

  // Final results
  console.log("\n" + "=".repeat(60))
  if (allTestsPassed) {
    console.log("🎉 All integration tests passed!")
    console.log("✅ Smart Contract: Working")
    console.log("✅ Backend API: Working")
    console.log("✅ Error Handling: Working")
    console.log("✅ System Integration: Complete")
  } else {
    console.log("❌ Some tests failed. Please check the logs above.")
  }

  return allTestsPassed
}

// Run tests if called directly
if (require.main === module) {
  runIntegrationTests()
    .then((success) => {
      process.exit(success ? 0 : 1)
    })
    .catch((error) => {
      console.error("Test runner error:", error)
      process.exit(1)
    })
}

module.exports = { runIntegrationTests }
