import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { Bridge, MockToken } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("Bridge", function () {
  // Fixture for common test setup
  async function deployBridgeFixture() {
    const [admin, operator, user, feeReceiver] = await ethers.getSigners();

    // Deploy MockToken
    const MockTokenFactory = await ethers.getContractFactory("MockToken");
    const mockToken = await MockTokenFactory.deploy(
      "Wood Token",
      "WOOD",
      ethers.parseEther("1000000")
    );
    await mockToken.waitForDeployment();

    // Deploy Bridge
    const BridgeFactory = await ethers.getContractFactory("Bridge");
    const bridge = await BridgeFactory.deploy(admin.address, operator.address);
    await bridge.waitForDeployment();

    // Add token to whitelist
    await bridge.connect(admin).addToken(await mockToken.getAddress());

    // Mint tokens to user
    await mockToken.transfer(user.address, ethers.parseEther("1000"));

    return {
      bridge,
      mockToken,
      admin,
      operator,
      user,
      feeReceiver,
    };
  }

  describe("Deployment", function () {
    it("Should set the right admin and operator roles", async function () {
      const { bridge, admin, operator } = await loadFixture(deployBridgeFixture);

      const adminRole = await bridge.DEFAULT_ADMIN_ROLE();
      const operatorRole = await bridge.OPERATOR_ROLE();

      expect(await bridge.hasRole(adminRole, admin.address)).to.be.true;
      expect(await bridge.hasRole(operatorRole, operator.address)).to.be.true;
    });

    it("Should set fee receiver to admin by default", async function () {
      const { bridge, admin } = await loadFixture(deployBridgeFixture);

      expect(await bridge.feeReceiver()).to.equal(admin.address);
    });
  });

  describe("TC-018-01: Successful Bridge and Burn", function () {
    it("Should burn tokens and emit Bridged event with correct parameters", async function () {
      const { bridge, mockToken, user } = await loadFixture(deployBridgeFixture);

      const tokenAddress = await mockToken.getAddress();
      const amount = ethers.parseEther("100");
      const destinationAddress = "SolanaAddress123456789";

      // Approve bridge to spend tokens
      await mockToken.connect(user).approve(await bridge.getAddress(), amount);

      const initialUserBalance = await mockToken.balanceOf(user.address);
      const initialTotalSupply = await mockToken.totalSupply();

      // Call bridge function
      const tx = await bridge
        .connect(user)
        .bridge(tokenAddress, amount, destinationAddress);
      const receipt = await tx.wait();

      // Check balances
      const finalUserBalance = await mockToken.balanceOf(user.address);
      const finalTotalSupply = await mockToken.totalSupply();

      expect(finalUserBalance).to.equal(initialUserBalance - amount);
      expect(finalTotalSupply).to.equal(initialTotalSupply - amount);

      // Check event emission
      const bridgedEvent = receipt?.logs.find(
        (log: any) =>
          log.topics[0] ===
          ethers.id("Bridged(bytes32,address,string,address,uint256,uint256)")
      );

      expect(bridgedEvent).to.not.be.undefined;

      // Decode event
      const iface = new ethers.Interface([
        "event Bridged(bytes32 indexed sourceTxHash, address indexed sourceAddress, string destinationAddress, address indexed token, uint256 amount, uint256 timestamp)",
      ]);
      const decoded = iface.parseLog({
        topics: bridgedEvent?.topics || [],
        data: bridgedEvent?.data || "",
      });

      expect(decoded?.args.sourceAddress).to.equal(user.address);
      expect(decoded?.args.destinationAddress).to.equal(destinationAddress);
      expect(decoded?.args.token).to.equal(tokenAddress);
      expect(decoded?.args.amount).to.equal(amount);
      expect(decoded?.args.sourceTxHash).to.not.be.undefined;
      expect(decoded?.args.timestamp).to.be.greaterThan(0);
    });
  });

  describe("TC-018-02: Revert on Paused", function () {
    it("Should revert bridge call when contract is paused", async function () {
      const { bridge, mockToken, operator, user } = await loadFixture(
        deployBridgeFixture
      );

      const tokenAddress = await mockToken.getAddress();
      const amount = ethers.parseEther("100");
      const destinationAddress = "SolanaAddress123456789";

      // Pause the contract
      await bridge.connect(operator).pause();

      // Approve bridge to spend tokens
      await mockToken.connect(user).approve(await bridge.getAddress(), amount);

      // Attempt to bridge should revert
      await expect(
        bridge.connect(user).bridge(tokenAddress, amount, destinationAddress)
      ).to.be.revertedWithCustomError(bridge, "EnforcedPause");
    });
  });

  describe("TC-018-03: Admin Control", function () {
    it("Should revert when unauthorized account tries to pause", async function () {
      const { bridge, user } = await loadFixture(deployBridgeFixture);

      await expect(bridge.connect(user).pause()).to.be.revertedWithCustomError(
        bridge,
        "AccessControlUnauthorizedAccount"
      );
    });

    it("Should allow operator to pause and unpause", async function () {
      const { bridge, operator } = await loadFixture(deployBridgeFixture);

      // Pause
      await bridge.connect(operator).pause();
      expect(await bridge.paused()).to.be.true;

      // Unpause
      await bridge.connect(operator).unpause();
      expect(await bridge.paused()).to.be.false;
    });

    it("Should allow admin to pause and unpause", async function () {
      const { bridge, admin } = await loadFixture(deployBridgeFixture);

      // Admin can grant themselves operator role and pause
      const operatorRole = await bridge.OPERATOR_ROLE();
      await bridge.connect(admin).grantRole(operatorRole, admin.address);

      // Pause
      await bridge.connect(admin).pause();
      expect(await bridge.paused()).to.be.true;

      // Unpause
      await bridge.connect(admin).unpause();
      expect(await bridge.paused()).to.be.false;
    });
  });

  describe("TC-018-04: Unsupported Token", function () {
    it("Should revert when trying to bridge unsupported token", async function () {
      const { bridge, user } = await loadFixture(deployBridgeFixture);

      // Deploy a new token that's not in whitelist
      const MockTokenFactory = await ethers.getContractFactory("MockToken");
      const randomToken = await MockTokenFactory.deploy(
        "Random Token",
        "RANDOM",
        ethers.parseEther("1000")
      );
      await randomToken.waitForDeployment();

      const randomTokenAddress = await randomToken.getAddress();
      const amount = ethers.parseEther("100");
      const destinationAddress = "SolanaAddress123456789";

      // Approve bridge
      await randomToken.connect(user).approve(await bridge.getAddress(), amount);

      // Attempt to bridge should revert
      await expect(
        bridge
          .connect(user)
          .bridge(randomTokenAddress, amount, destinationAddress)
      ).to.be.revertedWithCustomError(bridge, "TokenNotSupported");
    });
  });

  describe("Additional Test Cases", function () {
    it("Should revert when amount is zero", async function () {
      const { bridge, mockToken, user } = await loadFixture(deployBridgeFixture);

      const tokenAddress = await mockToken.getAddress();
      const destinationAddress = "SolanaAddress123456789";

      await expect(
        bridge.connect(user).bridge(tokenAddress, 0, destinationAddress)
      ).to.be.revertedWithCustomError(bridge, "InvalidAmount");
    });

    it("Should revert when destination address is empty", async function () {
      const { bridge, mockToken, user } = await loadFixture(deployBridgeFixture);

      const tokenAddress = await mockToken.getAddress();
      const amount = ethers.parseEther("100");

      await mockToken.connect(user).approve(await bridge.getAddress(), amount);

      await expect(
        bridge.connect(user).bridge(tokenAddress, amount, "")
      ).to.be.revertedWithCustomError(bridge, "InvalidAddress");
    });

    it("Should allow admin to add and remove tokens", async function () {
      const { bridge, admin } = await loadFixture(deployBridgeFixture);

      // Deploy new token
      const MockTokenFactory = await ethers.getContractFactory("MockToken");
      const newToken = await MockTokenFactory.deploy(
        "New Token",
        "NEW",
        ethers.parseEther("1000")
      );
      await newToken.waitForDeployment();

      const newTokenAddress = await newToken.getAddress();

      // Add token
      await bridge.connect(admin).addToken(newTokenAddress);
      expect(await bridge.isTokenSupported(newTokenAddress)).to.be.true;

      // Remove token
      await bridge.connect(admin).removeToken(newTokenAddress);
      expect(await bridge.isTokenSupported(newTokenAddress)).to.be.false;
    });

    it("Should allow admin to set fee receiver", async function () {
      const { bridge, admin, feeReceiver } = await loadFixture(
        deployBridgeFixture
      );

      await bridge.connect(admin).setFeeReceiver(feeReceiver.address);
      expect(await bridge.feeReceiver()).to.equal(feeReceiver.address);
    });

    it("Should revert when setting fee receiver to zero address", async function () {
      const { bridge, admin } = await loadFixture(deployBridgeFixture);

      await expect(
        bridge
          .connect(admin)
          .setFeeReceiver(ethers.ZeroAddress)
      ).to.be.revertedWithCustomError(bridge, "ZeroAddress");
    });

    it("Should revert when adding zero address as token", async function () {
      const { bridge, admin } = await loadFixture(deployBridgeFixture);

      await expect(
        bridge.connect(admin).addToken(ethers.ZeroAddress)
      ).to.be.revertedWithCustomError(bridge, "ZeroAddress");
    });

    it("Should revert when user has insufficient balance", async function () {
      const { bridge, mockToken, user } = await loadFixture(deployBridgeFixture);

      const tokenAddress = await mockToken.getAddress();
      const userBalance = await mockToken.balanceOf(user.address);
      const excessiveAmount = userBalance + ethers.parseEther("1");
      const destinationAddress = "SolanaAddress123456789";

      await mockToken
        .connect(user)
        .approve(await bridge.getAddress(), excessiveAmount);

      await expect(
        bridge
          .connect(user)
          .bridge(tokenAddress, excessiveAmount, destinationAddress)
      ).to.be.reverted;
    });

    it("Should revert when user has not approved tokens", async function () {
      const { bridge, mockToken, user } = await loadFixture(deployBridgeFixture);

      const tokenAddress = await mockToken.getAddress();
      const amount = ethers.parseEther("100");
      const destinationAddress = "SolanaAddress123456789";

      await expect(
        bridge.connect(user).bridge(tokenAddress, amount, destinationAddress)
      ).to.be.reverted;
    });

    it("Should support multiple tokens", async function () {
      const { bridge, admin, user } = await loadFixture(deployBridgeFixture);

      // Deploy multiple tokens
      const MockTokenFactory = await ethers.getContractFactory("MockToken");
      const token1 = await MockTokenFactory.deploy(
        "Coal Token",
        "COAL",
        ethers.parseEther("1000")
      );
      await token1.waitForDeployment();

      const token2 = await MockTokenFactory.deploy(
        "Water Token",
        "WATER",
        ethers.parseEther("1000")
      );
      await token2.waitForDeployment();

      // Add both tokens
      await bridge.connect(admin).addToken(await token1.getAddress());
      await bridge.connect(admin).addToken(await token2.getAddress());

      expect(await bridge.isTokenSupported(await token1.getAddress())).to.be.true;
      expect(await bridge.isTokenSupported(await token2.getAddress())).to.be.true;
    });
  });
});
