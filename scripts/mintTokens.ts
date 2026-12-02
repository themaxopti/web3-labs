import { network } from "hardhat";
import { isAddress } from "viem";

const TOKEN_DECIMALS = 18n;

export async function mintTokens(tokenCount: number): Promise<void> {
  if (!Number.isSafeInteger(tokenCount) || tokenCount <= 0) {
    throw new RangeError("Token count must be a positive safe integer");
  }

  const proxyAddress = process.env.MYTOKEN_PROXY_ADDRESS;
  if (!proxyAddress || !isAddress(proxyAddress)) {
    throw new Error("MYTOKEN_PROXY_ADDRESS must be a valid Ethereum address");
  }

  const { viem } = await network.create({ network: "sepolia" });
  const [ownerClient] = await viem.getWalletClients();
  if (!ownerClient?.account) {
    throw new Error("No wallet account is configured for the Sepolia network");
  }

  const token = await viem.getContractAt("MyToken", proxyAddress, {
    client: { wallet: ownerClient },
  });
  const contractOwner = await token.read.owner();
  if (
    typeof contractOwner !== "string" ||
    contractOwner.toLowerCase() !== ownerClient.account.address.toLowerCase()
  ) {
    throw new Error("Configured Sepolia account is not the MyTokenProxy owner");
  }

  const amount = BigInt(tokenCount) * 10n ** TOKEN_DECIMALS;
  const hash = await token.write.mint(
    [ownerClient.account.address, amount],
    { account: ownerClient.account },
  );

  const publicClient = await viem.getPublicClient();
  await publicClient.waitForTransactionReceipt({ hash });

  console.log(`Minted ${tokenCount} MTK to ${ownerClient.account.address}`);
  console.log(`Transaction: ${hash}`);
}

await mintTokens(2000000);