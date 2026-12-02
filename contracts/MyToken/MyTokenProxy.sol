// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {TransparentUpgradeableProxy} from "@openzeppelin/contracts/proxy/transparent/TransparentUpgradeableProxy.sol";

contract MyTokenProxy is TransparentUpgradeableProxy {
    constructor(
        address implementation,
        address adminOwner,
        bytes memory initializationCall
    )
        payable
        TransparentUpgradeableProxy(
            implementation,
            adminOwner,
            initializationCall
        )
    {}
}
