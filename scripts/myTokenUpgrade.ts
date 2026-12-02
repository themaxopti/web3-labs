import { network } from "hardhat";
import { Contract, formatEther, getAddress, isAddress } from "ethers";

const ADMIN_SLOT =
  "0xb53127684a568b3173ae13b9f8a6016e243e63b6e8ee1178d6a717850b5d6103";

async function main(): Promise<void> {
  const proxyAddress = process.env.MYTOKEN_PROXY_ADDRESS;
  if (!proxyAddress || !isAddress(proxyAddress)) {
    throw new Error("Set MYTOKEN_PROXY_ADDRESS in .env");
  }

  const { ethers } = await network.create();
  const [owner] = await ethers.getSigners();
  if (!owner) throw new Error("No account configured");

  const tokenV1 = await ethers.getContractAt("MyToken", proxyAddress, owner);
  const balanceBefore = await tokenV1.balanceOf(owner.address);
  const supplyBefore = await tokenV1.totalSupply();
  console.log("Before:", formatEther(balanceBefore), "MTK | supply:", formatEther(supplyBefore));

  const MyTokenV2 = await ethers.getContractFactory("MyTokenV2", owner);
  const v2Impl = await MyTokenV2.deploy();
  await v2Impl.waitForDeployment();
  const v2Address = await v2Impl.getAddress();
  console.log("MyTokenV2 deployed to:", v2Address);

  const storage = await ethers.provider.getStorage(proxyAddress, ADMIN_SLOT);
  const adminAddress = getAddress(`0x${storage.slice(-40)}`);
  const proxyAdmin = new Contract(
    adminAddress,
    ["function upgradeAndCall(address proxy, address implementation, bytes data) payable"],
    owner,
  );

  const tx = await proxyAdmin.upgradeAndCall(proxyAddress, v2Address, "0x");
  await tx.wait();
  console.log("Upgrade tx:", tx.hash);

  const tokenV2 = await ethers.getContractAt("MyTokenV2", proxyAddress, owner);
  const balanceAfter = await tokenV2.balanceOf(owner.address);
  const supplyAfter = await tokenV2.totalSupply();
  console.log("After:", formatEther(balanceAfter), "MTK | supply:", formatEther(supplyAfter));

  const version = await tokenV2.version();
  console.log("Version:", version);
}

await main();