// SPDX-License-Identifier: MIT
pragma solidity ^0.8.33;

/**
 * @title IBurnable
 * @dev Interface for burnable ERC20 tokens
 */
interface IBurnable {
    /**
     * @dev Burns a specific amount of tokens from the caller's account
     * @param amount The amount of tokens to burn
     */
    function burn(uint256 amount) external;

    /**
     * @dev Burns a specific amount of tokens from a specified account
     * @param from The account to burn tokens from
     * @param amount The amount of tokens to burn
     */
    function burnFrom(address from, uint256 amount) external;
}
