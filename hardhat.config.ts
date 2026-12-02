import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import hardhatMochaPlugin from "@nomicfoundation/hardhat-mocha";
import hardhatEthersPlugin from "@nomicfoundation/hardhat-ethers";
import hardhatToolboxViemPlugin from "@nomicfoundation/hardhat-toolbox-viem";
import { configVariable, defineConfig } from "hardhat/config";

if (existsSync(".env")) {
  loadEnvFile();
}

export default defineConfig({
  plugins: [
    hardhatMochaPlugin,
    hardhatEthersPlugin,
    hardhatToolboxViemPlugin,
  ],
  solidity: {
    profiles: {
      default: {
        version: "0.8.34",
      },
      production: {
        version: "0.8.34",
        settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
        },
      },
    },
  },
  networks: {
    hardhatMainnet: {
      type: "edr-simulated",
      chainType: "l1",
    },
    hardhatOp: {
      type: "edr-simulated",
      chainType: "op",
    },
    sepolia: {
      type: "http",
      chainType: "l1",
      url: configVariable("SEPOLIA_TEST_RPC_URL"),
      accounts: [configVariable("SEPOLIA_PRIVATE_KEY")],
    },
    polygonAmoy: {
      type: "http",
      chainType: "l1",
      chainId: 80002,
      url: configVariable("POLYGON_AMOY_RPC_URL"),
      accounts: [configVariable("POLIGON_TESTNET_PRIVATE_KEY")],
    },
  },
});
