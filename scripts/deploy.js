const { ethers } = require("hardhat")

async function main() {
  console.log("Deploying TaxRegistry contract...")

  // Get the contract factory
  const TaxRegistry = await ethers.getContractFactory("TaxRegistry")

  // Deploy the contract
  const taxRegistry = await TaxRegistry.deploy()
  await taxRegistry.waitForDeployment()

  const contractAddress = await taxRegistry.getAddress()
  console.log("TaxRegistry deployed to:", contractAddress)

  // Get the deployer's address (contract owner)
  const [deployer] = await ethers.getSigners()
  console.log("Contract owner (deployer):", deployer.address)
  console.log("Deployer balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH")

  // Save contract address to .env file
  const fs = require("fs")
  const envContent = fs.readFileSync(".env", "utf8")
  const updatedEnv = envContent.replace(/CONTRACT_ADDRESS=.*/, `CONTRACT_ADDRESS=${contractAddress}`)
  fs.writeFileSync(".env", updatedEnv)

  console.log("Contract address saved to .env file")

  return contractAddress
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
