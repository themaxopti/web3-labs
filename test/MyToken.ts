import { describe, it } from "mocha";
import assert from "node:assert/strict";

import { network } from "hardhat";

describe("MyToken", function () {
  it("Should deploy with correct initial supply", async function () {
    const { viem } = await network.create();
    const [deployer] = await viem.getWalletClients();
    const initialSupply = 1_000_000n * 10n ** 18n;

    const myToken = await viem.deployContract("MyToken", [initialSupply]);

    assert.equal(
      await myToken.read.balanceOf([deployer.account.address]),
      initialSupply,
    );
  });

  it("Should allow the owner to mint tokens", async function () {
    const { viem } = await network.create();
    const [deployer, recipient] = await viem.getWalletClients();
    const myToken = await viem.deployContract("MyToken", [0n]);
    const amount = 100n * 10n ** 18n;

    await myToken.write.mint([recipient.account.address, amount], {
      account: deployer.account,
    });

    assert.equal(
      await myToken.read.balanceOf([recipient.account.address]),
      amount,
    );
  });

  it("Should revert when transferring more tokens than the available balance", async function () {
    const { viem } = await network.create();
    const [deployer, recipient] = await viem.getWalletClients();
    const initialSupply = 100n;
    const myToken = await viem.deployContract("MyToken", [initialSupply]);

    await viem.assertions.revertWithCustomError(
      myToken.write.transfer([recipient.account.address, initialSupply + 1n], {
        account: deployer.account,
      }),
      myToken,
      "ERC20InsufficientBalance",
    );
  });

  it("Should revert when a non-owner tries to mint tokens", async function () {
    const { viem } = await network.create();
    const [, nonOwner, recipient] = await viem.getWalletClients();
    const myToken = await viem.deployContract("MyToken", [0n]);

    await viem.assertions.revertWithCustomError(
      myToken.write.mint([recipient.account.address, 1n], {
        account: nonOwner.account,
      }),
      myToken,
      "OwnableUnauthorizedAccount",
    );
  });
});
