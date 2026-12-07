// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title TipJar
/// @notice Permissionless tips using Arc Testnet's native USDC, with 18-decimal amounts.
/// @dev Tips are forwarded immediately; forcibly sent native funds cannot be rejected.
contract TipJar is ReentrancyGuard {
    /// @notice The tip amount must be greater than zero.
    error ZeroAmount();
    /// @notice The recipient cannot be the zero address.
    error ZeroRecipient();
    /// @notice The sender cannot tip themselves.
    error SelfTip();
    /// @notice The message exceeds 140 bytes.
    error MessageTooLong();
    /// @notice The recipient rejected the native USDC transfer.
    error TransferFailed();
    /// @notice Direct transfers and unknown function calls are not accepted.
    error DirectTransferRejected();

    /// @notice Total successful tips received by each recipient, in native 18-decimal units.
    mapping(address => uint256) public totalReceived;
    /// @notice Number of successful tips received by each recipient.
    mapping(address => uint256) public tipCount;

    /// @notice Emitted after a tip is successfully forwarded.
    /// @param to The recipient.
    /// @param from The tipper.
    /// @param amount The native USDC amount in 18-decimal units.
    /// @param message The tipper's message.
    event Tipped(address indexed to, address indexed from, uint256 amount, string message);

    /// @notice Forward all attached native USDC to a recipient.
    /// @dev Updates accounting before calling the recipient; failure reverts all changes.
    /// @param to A nonzero recipient other than the sender.
    /// @param message A message of at most 140 bytes, not necessarily 140 characters.
    function tip(address to, string calldata message) external payable nonReentrant {
        if (msg.value == 0) revert ZeroAmount();
        if (to == address(0)) revert ZeroRecipient();
        if (to == msg.sender) revert SelfTip();
        if (bytes(message).length > 140) revert MessageTooLong();

        totalReceived[to] += msg.value;
        tipCount[to] += 1;

        (bool success, ) = to.call{value: msg.value}("");
        if (!success) revert TransferFailed();

        emit Tipped(to, msg.sender, msg.value, message);
    }

    /// @notice Reject native USDC sent without calling tip.
    receive() external payable {
        revert DirectTransferRejected();
    }

    /// @notice Reject unknown function calls, with or without native USDC.
    fallback() external payable {
        revert DirectTransferRejected();
    }
}
