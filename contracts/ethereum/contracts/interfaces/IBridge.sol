// SPDX-License-Identifier: MIT
pragma solidity ^0.8.33;

/**
 * @title IBridge
 * @dev Interface for the Ethereum Bridge contract
 */
interface IBridge {
    /**
     * @dev Emitted when tokens are bridged
     * @param sourceTxHash The hash of the source transaction
     * @param sourceAddress The address of the user bridging tokens
     * @param destinationAddress The destination address (e.g., Solana address)
     * @param token The address of the token being bridged
     * @param amount The amount of tokens being bridged
     * @param timestamp The block timestamp
     */
    event Bridged(
        bytes32 indexed sourceTxHash,
        address indexed sourceAddress,
        string destinationAddress,
        address indexed token,
        uint256 amount,
        uint256 timestamp
    );

    /**
     * @dev Bridges tokens from Ethereum to another chain
     * @param _token The address of the token to bridge
     * @param _amount The amount of tokens to bridge
     * @param _destAddr The destination address on the target chain
     */
    function bridge(
        address _token,
        uint256 _amount,
        string memory _destAddr
    ) external;

    /**
     * @dev Adds a token to the supported tokens whitelist
     * @param _token The address of the token to add
     */
    function addToken(address _token) external;

    /**
     * @dev Removes a token from the supported tokens whitelist
     * @param _token The address of the token to remove
     */
    function removeToken(address _token) external;

    /**
     * @dev Pauses the bridge contract
     */
    function pause() external;

    /**
     * @dev Unpauses the bridge contract
     */
    function unpause() external;

    /**
     * @dev Sets the fee receiver address
     * @param _feeReceiver The address to receive bridge fees
     */
    function setFeeReceiver(address _feeReceiver) external;

    /**
     * @dev Checks if a token is supported
     * @param _token The address of the token to check
     * @return True if the token is supported
     */
    function isTokenSupported(address _token) external view returns (bool);
}
