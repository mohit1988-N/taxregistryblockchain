const { ethers } = require("hardhat")
require("dotenv").config()

async function main() {
  // Get contract address from environment
  const contractAddress = process.env.CONTRACT_ADDRESS

  if (!contractAddress) {
    console.error("Please deploy the contract first and set CONTRACT_ADDRESS in .env")
    return
  }

  // Get the contract factory and attach to deployed contract
  const TaxRegistry = await ethers.getContractFactory("TaxRegistry")
  const taxRegistry = TaxRegistry.attach(contractAddress)

  // Get signers
  const [owner] = await ethers.getSigners()
  console.log("Interacting with contract as:", owner.address)

  try {
    // Example interactions
    console.log("\n--- Registering sample taxpayers ---")

    // Register first taxpayer
    let tx = await taxRegistry.registerTaxpayer(
      "Alice Johnson",
      "TAX001",
      ethers.parseEther("0.05"),
      ethers.parseEther("0.005"),
    )
    await tx.wait()
    console.log("Registered taxpayer: Alice Johnson (TAX001)")

    // Register second taxpayer
    tx = await taxRegistry.registerTaxpayer(
      "Bob Smith",
      "TAX002",
      ethers.parseEther("0.075"),
      ethers.parseEther("0.0075"),
    )
    await tx.wait()
    console.log("Registered taxpayer: Bob Smith (TAX002)")

    console.log("\n--- Retrieving taxpayer information ---")

    // Get taxpayer details
    const alice = await taxRegistry.getTaxpayer("TAX001")
    console.log(
      `Alice: Name=${alice[0]}, ID=${alice[1]}, Income=${ethers.formatEther(alice[2])} ETH, Tax Paid=${ethers.formatEther(alice[3])} ETH`,
    )

    const bob = await taxRegistry.getTaxpayer("TAX002")
    console.log(
      `Bob: Name=${bob[0]}, ID=${bob[1]}, Income=${ethers.formatEther(bob[2])} ETH, Tax Paid=${ethers.formatEther(bob[3])} ETH`,
    )

    console.log("\n--- Updating tax payment ---")

    // Update Alice's tax payment
    tx = await taxRegistry.updateTaxPayment("TAX001", ethers.parseEther("0.008"))
    await tx.wait()
    console.log("Updated Alice's tax payment")

    // Get updated details
    const aliceUpdated = await taxRegistry.getTaxpayer("TAX001")
    console.log(`Alice (updated): Tax Paid=${ethers.formatEther(aliceUpdated[3])} ETH`)

    console.log("\n--- Getting all taxpayers ---")
    const allIDs = await taxRegistry.getAllTaxpayerIDs()
    console.log("All taxpayer IDs:", allIDs)
    console.log("Total taxpayers:", await taxRegistry.getTaxpayerCount())
  } catch (error) {
    console.error("Error interacting with contract:", error.message)
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
