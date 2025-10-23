import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";
import { parseEther } from "ethers";

export default buildModule("NFTModule", (m) => {
  // 部署参数
  const name = m.getParameter("name", "Prime NFT Collection");
  const symbol = m.getParameter("symbol", "PNFT");
  const baseTokenURI = m.getParameter("baseTokenURI", "https://example.com/api/token/");
  const mintPrice = m.getParameter("mintPrice", parseEther("0.01"));
  const maxSupply = m.getParameter("maxSupply", 50000n);

  // 部署 NFT 合约
  const nft = m.contract("NFT", [
    name,
    symbol,
    baseTokenURI,
    mintPrice,
    maxSupply
  ]);

  return { nft };
});