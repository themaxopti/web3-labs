import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const INITIAL_SUPPLY = 1_000_000n * 10n ** 18n;

export default buildModule("MyTokenModule", (m) => {
  const myToken = m.contract("MyToken", [INITIAL_SUPPLY]);

  return { myToken };
});