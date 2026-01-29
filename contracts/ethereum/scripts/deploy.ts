import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

  // For production, these should be multi-sig addresses
  // For testing, we use the deployer as both admin and operator
  const adminAddress = process.env.ADMIN_ADDRESS || deployer.address;
  const operatorAddress = process.env.OPERATOR_ADDRESS || deployer.address;

  console.log("Admin address:", adminAddress);
  console.log("Operator address:", operatorAddress);

  // Deploy Bridge contract
  const BridgeFactory = await ethers.getContractFactory("Bridge");
  const bridge = await BridgeFactory.deploy(adminAddress, operatorAddress);
  await bridge.waitForDeployment();

  const bridgeAddress = await bridge.getAddress();
  console.log("Bridge deployed to:", bridgeAddress);

  // If token addresses are provided, add them to the whitelist
  const tokenAddresses = process.env.TOKEN_ADDRESSES
    ? process.env.TOKEN_ADDRESSES.split(",")
    : [];

  if (tokenAddresses.length > 0) {
    console.log("Adding tokens to whitelist...");
    for (const tokenAddress of tokenAddresses) {
      const tx = await bridge.connect(deployer).addToken(tokenAddress);
      await tx.wait();
      console.log(`Added token ${tokenAddress} to whitelist`);
    }
  } else {
    console.log("No token addresses provided. Add tokens using: bridge.addToken(tokenAddress)");
  }

  console.log("\n=== Deployment Summary ===");
  console.log("Bridge Address:", bridgeAddress);
  console.log("Admin Address:", adminAddress);
  console.log("Operator Address:", operatorAddress);
  console.log("Supported Tokens:", tokenAddresses.length);

  // Save deployment info (for verification or frontend integration)
  const deploymentInfo = {
    network: await ethers.provider.getNetwork(),
    bridgeAddress,
    adminAddress,
    operatorAddress,
    tokenAddresses,
    deployer: deployer.address,
    blockNumber: await ethers.provider.getBlockNumber(),
  };

  console.log("\nDeployment Info:", JSON.stringify(deploymentInfo, null, 2));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
