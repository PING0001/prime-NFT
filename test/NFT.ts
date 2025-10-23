import { expect } from "chai";
import { network } from "hardhat";
const { ethers } = await network.connect();
import { NFT } from "../types/ethers-contracts/index.js";

describe("PrimeNFT", function () {
  let nft: NFT;
  let owner: any;
  let user1: any;
  let user2: any;

  const BASE_URI = "https://example.com/api/token/";
  const MINT_PRICE = ethers.parseEther("0.01");
  const MAX_SUPPLY = 500000n;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    const NFTFactory = await ethers.getContractFactory("NFT");
    nft = await NFTFactory.deploy(
      "Prime NFT",
      "PNFT",
      BASE_URI,
      MINT_PRICE,
      MAX_SUPPLY
    );
    await nft.waitForDeployment();
  });

  describe("部署", function () {
    it("应该正确设置初始参数", async function () {
      expect(await nft.name()).to.equal("Prime NFT");
      expect(await nft.symbol()).to.equal("PNFT");
      expect(await nft.mintPrice()).to.equal(MINT_PRICE);
      expect(await nft.maxSupply()).to.equal(MAX_SUPPLY);
    });
  });

  describe("素数验证", function () {
    it("应该正确识别素数", async function () {
      expect(await nft.isPrime(2)).to.equal(true);
      expect(await nft.isPrime(3)).to.equal(true);
      expect(await nft.isPrime(5)).to.equal(true);
      expect(await nft.isPrime(7)).to.equal(true);
      expect(await nft.isPrime(11)).to.equal(true);
      expect(await nft.isPrime(13)).to.equal(true);
      expect(await nft.isPrime(17)).to.equal(true);
      expect(await nft.isPrime(19)).to.equal(true);
      expect(await nft.isPrime(23)).to.equal(true);
      expect(await nft.isPrime(29)).to.equal(true);
    });

    it("应该正确识别非素数", async function () {
      expect(await nft.isPrime(0)).to.equal(false);
      expect(await nft.isPrime(1)).to.equal(false);
      expect(await nft.isPrime(4)).to.equal(false);
      expect(await nft.isPrime(6)).to.equal(false);
      expect(await nft.isPrime(8)).to.equal(false);
      expect(await nft.isPrime(9)).to.equal(false);
      expect(await nft.isPrime(10)).to.equal(false);
      expect(await nft.isPrime(15)).to.equal(false);
      expect(await nft.isPrime(21)).to.equal(false);
      expect(await nft.isPrime(25)).to.equal(false);
    });

    it("应该正确识别较大的素数", async function () {
      expect(await nft.isPrime(97)).to.equal(true);
      expect(await nft.isPrime(101)).to.equal(true);
      expect(await nft.isPrime(103)).to.equal(true);
      expect(await nft.isPrime(107)).to.equal(true);
      expect(await nft.isPrime(109)).to.equal(true);
    });
  });

  describe("铸造", function () {
    it("应该允许用户铸造 NFT（使用素数）", async function () {
      const primeNumber = 2n;
      const tokenURI = "token-1.json";
      
      await nft.connect(user1).mint(user1.address, primeNumber, tokenURI, { value: MINT_PRICE });
      
      expect(await nft.ownerOf(0n)).to.equal(user1.address);
      expect(await nft.balanceOf(user1.address)).to.equal(1n);
      expect(await nft.totalSupply()).to.equal(1n);
      expect(await nft.getPrimeByTokenId(0n)).to.equal(primeNumber);
    });

    it("应该触发 Minted 事件（包含素数）", async function () {
      const primeNumber = 3n;
      const tokenURI = "token-1.json";
      
      await expect(nft.connect(user1).mint(user1.address, primeNumber, tokenURI, { value: MINT_PRICE }))
        .to.emit(nft, "Minted")
        .withArgs(user1.address, 0n, primeNumber, tokenURI);
    });

    it("应该在铸造时拒绝支付不足", async function () {
      const primeNumber = 5n;
      const tokenURI = "token-1.json";
      const insufficientPrice = ethers.parseEther("0.001");
      
      await expect(
        nft.connect(user1).mint(user1.address, primeNumber, tokenURI, { value: insufficientPrice })
      ).to.be.revertedWith("NFT: Insufficient payment");
    });

    it("应该拒绝非素数铸造", async function () {
      const nonPrime = 4n;
      const tokenURI = "token-1.json";
      
      await expect(
        nft.connect(user1).mint(user1.address, nonPrime, tokenURI, { value: MINT_PRICE })
      ).to.be.revertedWith("NFT: Invalid prime number");
    });

    it("应该拒绝重复素数铸造", async function () {
      const primeNumber = 7n;
      const tokenURI = "token-1.json";
      
      // 第一次铸造
      await nft.connect(user1).mint(user1.address, primeNumber, tokenURI, { value: MINT_PRICE });
      
      // 尝试铸造相同的素数
      await expect(
        nft.connect(user2).mint(user2.address, primeNumber, "token-2.json", { value: MINT_PRICE })
      ).to.be.revertedWith("NFT: Prime already used");
    });

    it("应该在达到最大供应量时拒绝铸造", async function () {
      // 铸造到最大供应量（使用不同的素数）
      let primeIndex = 2;
      for (let i = 0; i < Number(MAX_SUPPLY); i++) {
        await nft.connect(user1).mint(
          user1.address, 
          BigInt(primeIndex),
          `token-${i}.json`, 
          { value: MINT_PRICE }
        );
        // 移动到下一个素数
        primeIndex++;
        while (!await nft.isPrime(BigInt(primeIndex))) {
          primeIndex++;
        }
      }
      
      // 尝试铸造超出最大供应量
      await expect(
        nft.connect(user1).mint(user1.address, BigInt(primeIndex), "token-overflow.json", { value: MINT_PRICE })
      ).to.be.revertedWith("NFT: Max supply reached");
    });
  });

  describe("批量铸造", function () {
    it("应该允许批量铸造多个 NFT（使用素数数组）", async function () {
      const primeNumbers = [11n, 13n, 17n];
      const tokenURIs = ["token-1.json", "token-2.json", "token-3.json"];
      const totalPrice = MINT_PRICE * BigInt(primeNumbers.length);
      
      const tx = await nft.connect(user1).batchMint(user1.address, primeNumbers, tokenURIs, { value: totalPrice });
      const receipt = await tx.wait();
      
      expect(await nft.balanceOf(user1.address)).to.equal(3n);
      expect(await nft.totalSupply()).to.equal(3n);
      expect(await nft.getPrimeByTokenId(0n)).to.equal(11n);
      expect(await nft.getPrimeByTokenId(1n)).to.equal(13n);
      expect(await nft.getPrimeByTokenId(2n)).to.equal(17n);
    });

    it("应该在批量铸造时拒绝支付不足", async function () {
      const primeNumbers = [19n, 23n];
      const tokenURIs = ["token-1.json", "token-2.json"];
      const insufficientPrice = MINT_PRICE; // 只支付一个的价格
      
      await expect(
        nft.connect(user1).batchMint(user1.address, primeNumbers, tokenURIs, { value: insufficientPrice })
      ).to.be.revertedWith("NFT: Insufficient payment");
    });

    it("应该拒绝批量铸造非素数", async function () {
      const nonPrimes = [4n, 6n, 8n];
      const tokenURIs = ["token-1.json", "token-2.json", "token-3.json"];
      const totalPrice = MINT_PRICE * BigInt(nonPrimes.length);
      
      await expect(
        nft.connect(user1).batchMint(user1.address, nonPrimes, tokenURIs, { value: totalPrice })
      ).to.be.revertedWith("NFT: Invalid prime number");
    });

    it("应该拒绝批量铸造重复素数", async function () {
      const primeNumbers = [29n, 31n, 29n]; // 重复的素数
      const tokenURIs = ["token-1.json", "token-2.json", "token-3.json"];
      const totalPrice = MINT_PRICE * BigInt(primeNumbers.length);
      
      await expect(
        nft.connect(user1).batchMint(user1.address, primeNumbers, tokenURIs, { value: totalPrice })
      ).to.be.revertedWith("NFT: Prime already used");
    });
  });

  describe("免费铸造", function () {
    it("应该允许所有者免费铸造（使用素数）", async function () {
      const primeNumber = 37n;
      const tokenURI = "token-free.json";
      
      await nft.connect(owner).freeMint(user1.address, primeNumber, tokenURI);
      
      expect(await nft.ownerOf(0n)).to.equal(user1.address);
      expect(await nft.balanceOf(user1.address)).to.equal(1n);
      expect(await nft.getPrimeByTokenId(0n)).to.equal(primeNumber);
    });

    it("应该拒绝非所有者调用免费铸造", async function () {
      const primeNumber = 41n;
      const tokenURI = "token-free.json";
      
      await expect(
        nft.connect(user1).freeMint(user1.address, primeNumber, tokenURI)
      ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
    });

    it("应该拒绝免费铸造非素数", async function () {
      const nonPrime = 42n;
      const tokenURI = "token-free.json";
      
      await expect(
        nft.connect(owner).freeMint(user1.address, nonPrime, tokenURI)
      ).to.be.revertedWith("NFT: Invalid prime number");
    });
  });

  describe("设置铸造价格", function () {
    it("应该允许所有者更新铸造价格", async function () {
      const newPrice = ethers.parseEther("0.02");
      
      await nft.connect(owner).setMintPrice(newPrice);
      
      expect(await nft.mintPrice()).to.equal(newPrice);
    });

    it("应该触发 MintPriceUpdated 事件", async function () {
      const newPrice = ethers.parseEther("0.02");
      
      await expect(nft.connect(owner).setMintPrice(newPrice))
        .to.emit(nft, "MintPriceUpdated")
        .withArgs(newPrice);
    });

    it("应该拒绝非所有者更新铸造价格", async function () {
      const newPrice = ethers.parseEther("0.02");
      
      await expect(
        nft.connect(user1).setMintPrice(newPrice)
      ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
    });
  });

  describe("提取资金", function () {
    it("应该允许所有者提取资金", async function () {
      await nft.connect(user1).mint(user1.address, 2n, "token-1.json", { value: MINT_PRICE });
      
      const ownerBalanceBefore = await ethers.provider.getBalance(owner.address);
      
      const tx = await nft.connect(owner).withdraw();
      const receipt = await tx.wait();
      
      const ownerBalanceAfter = await ethers.provider.getBalance(owner.address);
      const gasUsed = receipt!.gasUsed * receipt!.gasPrice;
      
      expect(ownerBalanceAfter).to.be.closeTo(
        ownerBalanceBefore + MINT_PRICE - gasUsed,
        ethers.parseEther("0.001")
      );
    });

    it("应该拒绝非所有者提取资金", async function () {
      await nft.connect(user1).mint(user1.address, 3n, "token-1.json", { value: MINT_PRICE });
      
      await expect(
        nft.connect(user1).withdraw()
      ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
    });
  });

  describe("查询功能", function () {
    it("应该返回用户拥有的所有代币", async function () {
      // 铸造 3 个 NFT（使用不同的素数）
      const primes = [43n, 47n, 53n];
      for (let i = 0; i < 3; i++) {
        await nft.connect(user1).mint(
          user1.address,
          primes[i],
          `token-${i}.json`, 
          { value: MINT_PRICE }
        );
      }
      
      const tokens = await nft.tokensOfOwner(user1.address);
      
      expect(tokens.length).to.equal(3);
      expect(tokens[0]).to.equal(0n);
      expect(tokens[1]).to.equal(1n);
      expect(tokens[2]).to.equal(2n);
    });

    it("应该返回用户拥有的所有素数", async function () {
      // 铸造 3 个 NFT（使用不同的素数）
      const primes = [59n, 61n, 67n];
      for (let i = 0; i < 3; i++) {
        await nft.connect(user1).mint(
          user1.address,
          primes[i],
          `token-${i}.json`, 
          { value: MINT_PRICE }
        );
      }
      
      const userPrimes = await nft.getPrimesOfOwner(user1.address);
      
      expect(userPrimes.length).to.equal(3);
      expect(userPrimes[0]).to.equal(59n);
      expect(userPrimes[1]).to.equal(61n);
      expect(userPrimes[2]).to.equal(67n);
    });

    it("应该返回剩余可铸造数量", async function () {
      expect(await nft.remainingSupply()).to.equal(MAX_SUPPLY);
      
      await nft.connect(user1).mint(user1.address, 71n, "token-1.json", { value: MINT_PRICE });
      
      expect(await nft.remainingSupply()).to.equal(MAX_SUPPLY - 1n);
    });

    it("应该返回当前代币 ID", async function () {
      expect(await nft.getCurrentTokenId()).to.equal(0n);
      
      await nft.connect(user1).mint(user1.address, 73n, "token-1.json", { value: MINT_PRICE });
      
      expect(await nft.getCurrentTokenId()).to.equal(1n);
    });

    it("应该根据 tokenId 查询素数", async function () {
      const primeNumber = 79n;
      await nft.connect(user1).mint(user1.address, primeNumber, "token-1.json", { value: MINT_PRICE });
      
      expect(await nft.getPrimeByTokenId(0n)).to.equal(primeNumber);
    });

    it("应该根据素数查询 tokenId", async function () {
      const primeNumber = 83n;
      await nft.connect(user1).mint(user1.address, primeNumber, "token-1.json", { value: MINT_PRICE });
      
      expect(await nft.getTokenIdByPrime(primeNumber)).to.equal(0n);
    });

    it("应该检查素数是否已被使用", async function () {
      const primeNumber = 89n;
      
      expect(await nft.isPrimeUsed(primeNumber)).to.equal(false);
      
      await nft.connect(user1).mint(user1.address, primeNumber, "token-1.json", { value: MINT_PRICE });
      
      expect(await nft.isPrimeUsed(primeNumber)).to.equal(true);
    });
  });

  describe("转移", function () {
    it("应该允许 NFT 持有者转移代币", async function () {
      const primeNumber = 97n;
      await nft.connect(user1).mint(user1.address, primeNumber, "token-1.json", { value: MINT_PRICE });
      
      await nft.connect(user1).transferFrom(user1.address, user2.address, 0n);
      
      expect(await nft.ownerOf(0n)).to.equal(user2.address);
      expect(await nft.balanceOf(user1.address)).to.equal(0n);
      expect(await nft.balanceOf(user2.address)).to.equal(1n);
      expect(await nft.getPrimeByTokenId(0n)).to.equal(primeNumber);
    });
  });
});


