import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const INITIAL_SUPPLY = 1_000_000n * 10n ** 18n;

export default buildModule("MyTokenVModule", (m) => {
  const implementation = m.contract("MyToken");
  const initializationCall = m.encodeFunctionCall(
    implementation,
    "initialize",
    [INITIAL_SUPPLY],
  );
  const proxy = m.contract("MyTokenProxy", [
    implementation,
    m.getAccount(0),
    initializationCall,
  ]);
  const myToken = m.contractAt("MyToken", proxy, { id: "MyTokenAtProxy" });

  return { myToken };
});
