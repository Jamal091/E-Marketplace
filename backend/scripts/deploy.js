// scripts/deploy.js
const hre = require("hardhat");

async function main() {
  // 1. Ambil Contract Factory
  const Marketplace = await hre.ethers.getContractFactory("Marketplace");

  // 2. Deploy Contract
  console.log("Deploying Marketplace...");
  const marketplace = await Marketplace.deploy();

  // 3. Tunggu sampai selesai (syntax ini untuk ethers v6 terbaru)
  await marketplace.waitForDeployment();

  // 4. Ambil Address
  const address = await marketplace.getAddress();

  console.log("Marketplace deployed to:", address);

  console.log("Copy Address ini untuk MarketplaceContext.jsx: " + address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});