const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // Deploy MediChain
  const MediChain = await hre.ethers.getContractFactory("MediChain");
  const mediChain = await MediChain.deploy();
  await mediChain.waitForDeployment();
  const mediChainAddress = await mediChain.getAddress();
  console.log("MediChain deployed to:", mediChainAddress);

  // Deploy MediChainAccess
  const MediChainAccess = await hre.ethers.getContractFactory("MediChainAccess");
  const mediChainAccess = await MediChainAccess.deploy();
  await mediChainAccess.waitForDeployment();
  const mediChainAccessAddress = await mediChainAccess.getAddress();
  console.log("MediChainAccess deployed to:", mediChainAccessAddress);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
