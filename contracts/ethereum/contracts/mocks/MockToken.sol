// SPDX-License-Identifier: MIT
pragma solidity ^0.8.33;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "../interfaces/IBurnable.sol";

/**
 * @title MockToken
 * @dev Mock ERC20 token with burn functionality for testing
 * Represents the resource tokens (Wood, Coal, Water, Gas) used in the bridge
 */
contract MockToken is ERC20, ERC20Burnable, IBurnable {
    /**
     * @dev Constructor that mints initial supply to the deployer
     * @param name The name of the token
     * @param symbol The symbol of the token
     * @param initialSupply The initial supply to mint
     */
    constructor(
        string memory name,
        string memory symbol,
        uint256 initialSupply
    ) ERC20(name, symbol) {
        _mint(msg.sender, initialSupply);
    }

    /**
     * @dev Burns tokens from the caller's account
     * @param amount The amount of tokens to burn
     */
    function burn(uint256 amount) public override(ERC20Burnable, IBurnable) {
        super.burn(amount);
    }

    /**
     * @dev Burns tokens from a specified account (requires allowance)
     * @param from The account to burn tokens from
     * @param amount The amount of tokens to burn
     */
    function burnFrom(
        address from,
        uint256 amount
    ) public override(ERC20Burnable, IBurnable) {
        super.burnFrom(from, amount);
    }
}
