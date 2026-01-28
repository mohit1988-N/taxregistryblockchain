const { expect } = require("chai")
const { ethers } = require("hardhat")

describe("TaxRegistry", () => {
  let TaxRegistry
  let taxRegistry
  let owner
  let addr1
  let addr2

  beforeEach(async () => {
    // Get the ContractFactory and Signers here.
    TaxRegistry = await ethers.getContractFactory("TaxRegistry")
    ;[owner, addr1, addr2] = await ethers.getSigners()

    // Deploy a new contract for each test
    taxRegistry = await TaxRegistry.deploy()
    await taxRegistry.waitForDeployment()
  })

  describe("Deployment", () => {
    it("Should set the right owner", async () => {
      expect(await taxRegistry.owner()).to.equal(owner.address)
    })

    it("Should start with zero taxpayers", async () => {
      expect(await taxRegistry.getTaxpayerCount()).to.equal(0)
    })
  })

  describe("Taxpayer Registration", () => {
    it("Should register a new taxpayer", async () => {
      await taxRegistry.registerTaxpayer("John Doe", "TAX001", 50000, 5000)

      const taxpayer = await taxRegistry.getTaxpayer("TAX001")
      expect(taxpayer[0]).to.equal("John Doe")
      expect(taxpayer[1]).to.equal("TAX001")
      expect(taxpayer[2]).to.equal(50000)
      expect(taxpayer[3]).to.equal(5000)
    })

    it("Should emit TaxpayerRegistered event", async () => {
      await expect(taxRegistry.registerTaxpayer("John Doe", "TAX001", 50000, 5000))
        .to.emit(taxRegistry, "TaxpayerRegistered")
        .withArgs("TAX001", "John Doe", 50000)
    })

    it("Should fail if non-owner tries to register", async () => {
      await expect(taxRegistry.connect(addr1).registerTaxpayer("John Doe", "TAX001", 50000, 5000)).to.be.revertedWith(
        "Only the contract owner can perform this action",
      )
    })

    it("Should fail to register duplicate taxpayer", async () => {
      await taxRegistry.registerTaxpayer("John Doe", "TAX001", 50000, 5000)

      await expect(taxRegistry.registerTaxpayer("Jane Doe", "TAX001", 60000, 6000)).to.be.revertedWith(
        "Taxpayer already exists",
      )
    })

    it("Should fail with empty name or ID", async () => {
      await expect(taxRegistry.registerTaxpayer("", "TAX001", 50000, 5000)).to.be.revertedWith("Name cannot be empty")

      await expect(taxRegistry.registerTaxpayer("John Doe", "", 50000, 5000)).to.be.revertedWith(
        "Taxpayer ID cannot be empty",
      )
    })
  })

  describe("Tax Payment Updates", () => {
    beforeEach(async () => {
      await taxRegistry.registerTaxpayer("John Doe", "TAX001", 50000, 5000)
    })

    it("Should update tax payment", async () => {
      await taxRegistry.updateTaxPayment("TAX001", 7500)

      const taxpayer = await taxRegistry.getTaxpayer("TAX001")
      expect(taxpayer[3]).to.equal(7500)
    })

    it("Should emit TaxPaymentUpdated event", async () => {
      await expect(taxRegistry.updateTaxPayment("TAX001", 7500))
        .to.emit(taxRegistry, "TaxPaymentUpdated")
        .withArgs("TAX001", 7500)
    })

    it("Should fail if non-owner tries to update", async () => {
      await expect(taxRegistry.connect(addr1).updateTaxPayment("TAX001", 7500)).to.be.revertedWith(
        "Only the contract owner can perform this action",
      )
    })

    it("Should fail for non-existent taxpayer", async () => {
      await expect(taxRegistry.updateTaxPayment("TAX999", 7500)).to.be.revertedWith("Taxpayer does not exist")
    })
  })

  describe("Taxpayer Retrieval", () => {
    beforeEach(async () => {
      await taxRegistry.registerTaxpayer("John Doe", "TAX001", 50000, 5000)
      await taxRegistry.registerTaxpayer("Jane Smith", "TAX002", 75000, 7500)
    })

    it("Should get taxpayer details", async () => {
      const taxpayer = await taxRegistry.getTaxpayer("TAX001")
      expect(taxpayer[0]).to.equal("John Doe")
      expect(taxpayer[1]).to.equal("TAX001")
      expect(taxpayer[2]).to.equal(50000)
      expect(taxpayer[3]).to.equal(5000)
    })

    it("Should fail for non-existent taxpayer", async () => {
      await expect(taxRegistry.getTaxpayer("TAX999")).to.be.revertedWith("Taxpayer does not exist")
    })

    it("Should get all taxpayer IDs", async () => {
      const ids = await taxRegistry.getAllTaxpayerIDs()
      expect(ids).to.deep.equal(["TAX001", "TAX002"])
    })

    it("Should get correct taxpayer count", async () => {
      expect(await taxRegistry.getTaxpayerCount()).to.equal(2)
    })
  })
})
