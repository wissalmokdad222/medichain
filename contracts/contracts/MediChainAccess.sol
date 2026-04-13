// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract MediChainAccess {
    address public admin;

    struct AccessLog {
        address user;
        string documentIpfsHash;
        uint256 timestamp;
        string action; // e.g., "UPLOAD", "VIEW", "SHARE"
    }

    // Mapping from document hash to its access logs
    mapping(string => AccessLog[]) public documentLogs;

    // Mapping from user address to their role (1: Patient, 2: Doctor, 3: Hospital, 4: Admin)
    mapping(address => uint8) public userRoles;

    event AccessLogged(
        address indexed user,
        string indexed documentIpfsHash,
        uint256 timestamp,
        string action
    );

    event RoleAssigned(address indexed user, uint8 role);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    constructor() {
        admin = msg.sender;
        userRoles[msg.sender] = 4; // Admin role
    }

    function assignRole(address _user, uint8 _role) external onlyAdmin {
        require(_role >= 1 && _role <= 4, "Invalid role");
        userRoles[_user] = _role;
        emit RoleAssigned(_user, _role);
    }

    function logAccess(string memory _ipfsHash, string memory _action) external {
        // Anyone with a registered role can potentially log an access, 
        // backend logic handles whether they actually HAVE the right to do so.
        // The blockchain merely acts as the immutable audit trail.
        require(userRoles[msg.sender] != 0, "User has no role assigned");

        AccessLog memory newLog = AccessLog({
            user: msg.sender,
            documentIpfsHash: _ipfsHash,
            timestamp: block.timestamp,
            action: _action
        });

        documentLogs[_ipfsHash].push(newLog);

        emit AccessLogged(msg.sender, _ipfsHash, block.timestamp, _action);
    }

    function getDocumentLogs(string memory _ipfsHash) external view returns (AccessLog[] memory) {
         // Optionally, restrict who can view logs. 
         // For now, anyone registered can see the audit trail of a document.
         require(userRoles[msg.sender] != 0, "User has no role assigned");
         return documentLogs[_ipfsHash];
    }
}
