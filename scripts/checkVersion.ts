import { network } from "hardhat";
import { formatEther, isAddress } from "ethers";

async function main(): Promise<void> {
  const proxyAddress = process.env.MYTOKEN_PROXY_ADDRESS;
  if (!proxyAddress || !isAddress(proxyAddress)) {
    throw new Error("Set MYTOKEN_PROXY_ADDRESS in .env");
  }

  const { ethers } = await network.create();
  const [owner] = await ethers.getSigners();
  if (!owner) throw new Error("No account configured");

  const tokenV2 = await ethers.getContractAt("MyTokenV2", proxyAddress, owner);
  const balance = await tokenV2.balanceOf(owner.address);
  const supply = await tokenV2.totalSupply();
  const version = await tokenV2.version();

  console.log("Balance:", formatEther(balance), "MTK | supply:", formatEther(supply));
  console.log("Version:", version);
}

await main();