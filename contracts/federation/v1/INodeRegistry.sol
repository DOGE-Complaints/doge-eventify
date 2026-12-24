// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

/// @title Node registry of the DOGEstonia federation (interface)
/// @notice What events hubs and their clients expect from the registry on DogeOS (docs/07-FEDERATION.md §5).
///         The implementation, its tests and deployment belong to the contracts project.
/// @dev The contract cannot read Arweave and does not verify Ed25519 signatures. Attesters check the manifest
///      off chain; readers check its hash and signature again.
interface INodeRegistry {
    enum Status { Unknown, Pending, Listed, Stale, Suspended, Revoked, Withdrawn }

    /// @dev Approvals with 3 stewards / with 5, and notice: Suspend 2/2, none; Revoke 2/3, 14 days;
    ///      Reinstate 2/3, none; SetAttester 2/3, none; SetRelease 2/3, none; SetStewards 2/4, none;
    ///      Upgrade 2/4, 14 days. SetStewards sets the whole list: 3 or 5 accounts, never from 5 back to 3.
    enum ActionType { Suspend, Revoke, Reinstate, SetAttester, SetRelease, SetStewards, Upgrade }

    struct ManifestRef {
        bytes32 arweaveTx;      // Arweave id, 32 raw bytes
        bytes32 manifestSha256; // sha256 of the canonical form of the manifest
        bytes32 releaseDigest;  // sha256 of the container image
    }

    struct Node {
        address operator;
        bytes32 kind;           // keccak256("events_hub"), keccak256("story_node"), ...
        ManifestRef current;    // the manifest clients use; empty while Pending
        ManifestRef proposed;   // waits for attestations; empty if none
        uint64 registeredAt;
        uint64 suspendedUntil;
    }

    // ---------------------------------------------------------------- operator
    /// @notice Free of charge: no payment and no deposit, only the network fee.
    /// @param nodeId raw Ed25519 public key of the node's first key
    function registerNode(bytes32 nodeId, bytes32 kind, ManifestRef calldata manifest) external;

    /// @notice The current manifest stays in force until the new one has enough attestations.
    function proposeManifest(bytes32 nodeId, ManifestRef calldata manifest) external;

    function withdrawNode(bytes32 nodeId) external;
    function offerOperator(bytes32 nodeId, address newOperator) external;
    function acceptOperator(bytes32 nodeId) external;

    // ---------------------------------------------------------------- attesters (conformance runners)
    /// @notice The attester checked the manifest and the running node. Reverts for the node's own operator,
    ///         for an unknown manifest and for a release that is not allowed.
    function attest(bytes32 nodeId, bytes32 manifestSha256, bytes32 reportTx) external;

    /// @notice The node failed a later run: the attester's attestation ends at once.
    function withdrawAttestation(bytes32 nodeId, bytes32 reportTx) external;

    // ---------------------------------------------------------------- stewards
    /// @param data ABI-encoded arguments of the action; evidenceTx points to the reasons on Arweave
    function proposeAction(ActionType action, bytes calldata data, bytes32 evidenceTx) external returns (uint256 actionId);
    function approveAction(uint256 actionId) external;
    function cancelAction(uint256 actionId) external;
    function executeAction(uint256 actionId) external;

    // ---------------------------------------------------------------- reading
    /// @notice Computed at the time of the call: attestations run out without a transaction.
    function statusOf(bytes32 nodeId) external view returns (Status);
    function getNode(bytes32 nodeId) external view returns (Node memory);
    function nodeCount() external view returns (uint256);
    function nodeAt(uint256 index) external view returns (bytes32 nodeId);
    function freshAttestations(bytes32 nodeId, bytes32 manifestSha256) external view returns (uint256);
    function isReleaseAllowed(bytes32 releaseDigest) external view returns (bool);
    function isAttester(address account) external view returns (bool);
    function isSteward(address account) external view returns (bool);
    function stewardCount() external view returns (uint256);
    function requirementOf(ActionType action) external view returns (uint8 approvals, uint64 noticePeriod);
    function attestationThreshold() external view returns (uint256);
    function attestationValidity() external view returns (uint64);

    // ---------------------------------------------------------------- events
    event NodeRegistered(bytes32 indexed nodeId, address indexed operator, bytes32 indexed kind, bytes32 arweaveTx);
    event ManifestProposed(bytes32 indexed nodeId, bytes32 arweaveTx, bytes32 manifestSha256, bytes32 releaseDigest);
    event ManifestActivated(bytes32 indexed nodeId, bytes32 arweaveTx, bytes32 manifestSha256);
    event NodeWithdrawn(bytes32 indexed nodeId);
    event OperatorChanged(bytes32 indexed nodeId, address indexed from, address indexed to);
    event Attested(bytes32 indexed nodeId, address indexed attester, bytes32 manifestSha256, bytes32 reportTx, uint64 expiresAt);
    event AttestationWithdrawn(bytes32 indexed nodeId, address indexed attester, bytes32 reportTx);
    event ActionProposed(uint256 indexed actionId, ActionType indexed action, address indexed steward, bytes data, bytes32 evidenceTx);
    event ActionApproved(uint256 indexed actionId, address indexed steward);
    event ActionCancelled(uint256 indexed actionId, address indexed steward);
    event ActionExecuted(uint256 indexed actionId, ActionType indexed action);

    // ---------------------------------------------------------------- errors
    error NodeExists(bytes32 nodeId);
    error NodeUnknown(bytes32 nodeId);
    error NotOperator();
    error NotAttester();
    error NotSteward();
    error OwnNode();
    error ManifestUnknown(bytes32 manifestSha256);
    error ReleaseNotAllowed(bytes32 releaseDigest);
    error WrongStatus(Status status);
    error AlreadyApproved();
    error NotEnoughApprovals(uint256 have, uint256 need);
    error NoticePeriod(uint64 until);
    error SuspensionNotRenewable();
    error WrongStewardCount(uint256 count);
}
