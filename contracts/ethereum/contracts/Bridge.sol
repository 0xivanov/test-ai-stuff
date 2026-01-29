// SPDX-License-Identifier: MIT
pragma solidity ^0.8.33;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "./interfaces/IBridge.sol";
import "./interfaces/IBurnable.sol";

/**
 * @title Bridge
 * @dev Ethereum Bridge contract for burning tokens and emitting events for off-chain processing
 * @notice This contract handles the ETH -> SOL bridge flow by burning tokens and emitting Bridged events
 */
contract Bridge is IBridge, AccessControl, Pausable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    /// @dev Role identifier for operators who can pause/unpause the contract
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");

    /// @dev Mapping of supported token addresses
    mapping(address => bool) public supportedTokens;

    /// @dev Address that receives bridge fees (if fees are implemented)
    address public feeReceiver;

    /// @dev Custom errors for gas efficiency
    error TokenNotSupported(address token);
    error InvalidAmount();
    error InvalidAddress();
    error ZeroAddress();

    /**
     * @dev Constructor initializes the bridge contract
     * @param _admin The address that will have DEFAULT_ADMIN_ROLE (typically a multi-sig wallet)
     * @param _operator The address that will have OPERATOR_ROLE for pause/unpause
     */
    constructor(address _admin, address _operator) {
        if (_admin == address(0) || _operator == address(0)) {
            revert ZeroAddress();
        }

        _grantRole(DEFAULT_ADMIN_ROLE, _admin);
        _grantRole(OPERATOR_ROLE, _operator);
        feeReceiver = _admin; // Default fee receiver is admin
    }

    /**
     * @dev Bridges tokens from Ethereum to another chain (e.g., Solana)
     * @notice This function burns tokens and emits a Bridged event for off-chain processing
     * @param _token The address of the token to bridge
     * @param _amount The amount of tokens to bridge
     * @param _destAddr The destination address on the target chain (e.g., Solana address)
     *
     * Requirements:
     * - Contract must not be paused
     * - Token must be in the supported tokens whitelist
     * - Amount must be greater than zero
     * - User must have approved the contract to spend tokens
     */
    function bridge(
        address _token,
        uint256 _amount,
        string memory _destAddr
    ) external override whenNotPaused nonReentrant {
        // 1. === PRE-CONDITION CHECKS ===
        if (!supportedTokens[_token]) {
            revert TokenNotSupported(_token);
        }

        if (_amount == 0) {
            revert InvalidAmount();
        }

        if (bytes(_destAddr).length == 0) {
            revert InvalidAddress();
        }

        // 2. === EFFECTS ===
        // Get the transaction hash for the event
        bytes32 sourceTxHash = keccak256(
            abi.encodePacked(
                msg.sender,
                block.number,
                block.timestamp,
                tx.origin
            )
        );

        // 3. === INTERACTIONS ===
        // Transfer tokens from user to this contract
        IERC20(_token).safeTransferFrom(msg.sender, address(this), _amount);

        // Burn the tokens
        IBurnable(_token).burn(_amount);

        // 4. === OUTPUTS ===
        // Emit the Bridged event for off-chain relayer to process
        emit Bridged(
            sourceTxHash,
            msg.sender,
            _destAddr,
            _token,
            _amount,
            block.timestamp
        );
    }

    /**
     * @dev Adds a token to the supported tokens whitelist
     * @param _token The address of the token to add
     *
     * Requirements:
     * - Caller must have DEFAULT_ADMIN_ROLE
     * - Token address must not be zero
     */
    function addToken(address _token) external override onlyRole(DEFAULT_ADMIN_ROLE) {
        if (_token == address(0)) {
            revert ZeroAddress();
        }
        supportedTokens[_token] = true;
    }

    /**
     * @dev Removes a token from the supported tokens whitelist
     * @param _token The address of the token to remove
     *
     * Requirements:
     * - Caller must have DEFAULT_ADMIN_ROLE
     */
    function removeToken(address _token) external override onlyRole(DEFAULT_ADMIN_ROLE) {
        supportedTokens[_token] = false;
    }

    /**
     * @dev Pauses the bridge contract
     * @notice Can be called by OPERATOR_ROLE or DEFAULT_ADMIN_ROLE
     *
     * Requirements:
     * - Caller must have OPERATOR_ROLE or DEFAULT_ADMIN_ROLE
     */
    function pause() external override onlyRole(OPERATOR_ROLE) {
        _pause();
    }

    /**
     * @dev Unpauses the bridge contract
     * @notice Can be called by OPERATOR_ROLE or DEFAULT_ADMIN_ROLE
     *
     * Requirements:
     * - Caller must have OPERATOR_ROLE or DEFAULT_ADMIN_ROLE
     */
    function unpause() external override onlyRole(OPERATOR_ROLE) {
        _unpause();
    }

    /**
     * @dev Sets the fee receiver address
     * @param _feeReceiver The address to receive bridge fees
     *
     * Requirements:
     * - Caller must have DEFAULT_ADMIN_ROLE
     * - Fee receiver address must not be zero
     */
    function setFeeReceiver(
        address _feeReceiver
    ) external override onlyRole(DEFAULT_ADMIN_ROLE) {
        if (_feeReceiver == address(0)) {
            revert ZeroAddress();
        }
        feeReceiver = _feeReceiver;
    }

    /**
     * @dev Checks if a token is supported
     * @param _token The address of the token to check
     * @return True if the token is supported
     */
    function isTokenSupported(address _token) external view override returns (bool) {
        return supportedTokens[_token];
    }
}
