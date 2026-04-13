// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MediChain {
    address public admin;

    enum Role { None, Admin, Hospital, Doctor, Patient }

    struct User {
        Role role;
        bool isRegistered;
        address registeredBy; // Admin registers Hospital, Hospital registers Doctor
    }

    struct Record {
        uint256 id;
        string ipfsHash;
        address patient;
        address doctor;
        uint256 timestamp;
        string summary; // Encrypted summary or basic info
    }

    mapping(address => User) public users;
    
    // Patient address => Doctor address => bool (Access granted)
    mapping(address => mapping(address => bool)) public patientToDoctorAccess;

    Record[] public records;
    mapping(address => uint256[]) public patientRecords; // Maps patient to record IDs

    // Events
    event UserRegistered(address userAddress, Role role, address registeredBy);
    event AccessGranted(address patient, address doctor);
    event AccessRevoked(address patient, address doctor);
    event RecordAdded(uint256 recordId, address patient, address doctor, string ipfsHash);

    modifier onlyAdmin() {
        require(users[msg.sender].role == Role.Admin, "Only admin can call this");
        _;
    }

    modifier onlyHospital() {
        require(users[msg.sender].role == Role.Hospital, "Only hospital can call this");
        _;
    }

    modifier onlyDoctor() {
        require(users[msg.sender].role == Role.Doctor, "Only doctor can call this");
        _;
    }

    modifier onlyPatient() {
        // Any registered patient
        require(users[msg.sender].role == Role.Patient, "Only patient can call this");
        _;
    }

    constructor() {
        admin = msg.sender;
        users[msg.sender] = User({
            role: Role.Admin,
            isRegistered: true,
            registeredBy: msg.sender
        });
        emit UserRegistered(msg.sender, Role.Admin, msg.sender);
    }

    function registerHospital(address _hospital) external onlyAdmin {
        require(!users[_hospital].isRegistered, "Address already registered");
        users[_hospital] = User({
            role: Role.Hospital,
            isRegistered: true,
            registeredBy: msg.sender
        });
        emit UserRegistered(_hospital, Role.Hospital, msg.sender);
    }

    function registerDoctor(address _doctor) external onlyHospital {
        require(!users[_doctor].isRegistered, "Address already registered");
        users[_doctor] = User({
            role: Role.Doctor,
            isRegistered: true,
            registeredBy: msg.sender
        });
        emit UserRegistered(_doctor, Role.Doctor, msg.sender);
    }

    function registerPatient() external {
        require(!users[msg.sender].isRegistered, "Address already registered");
        users[msg.sender] = User({
            role: Role.Patient,
            isRegistered: true,
            registeredBy: msg.sender
        });
        emit UserRegistered(msg.sender, Role.Patient, msg.sender);
    }

    function grantAccess(address _doctor) external onlyPatient {
        require(users[_doctor].role == Role.Doctor, "Can only grant access to a doctor");
        patientToDoctorAccess[msg.sender][_doctor] = true;
        emit AccessGranted(msg.sender, _doctor);
    }

    function revokeAccess(address _doctor) external onlyPatient {
        patientToDoctorAccess[msg.sender][_doctor] = false;
        emit AccessRevoked(msg.sender, _doctor);
    }

    // Hospitals can add test results, Doctors can add diagnosis
    function addRecord(address _patient, string memory _ipfsHash, string memory _summary) external {
        require(
            users[msg.sender].role == Role.Doctor || users[msg.sender].role == Role.Hospital,
            "Only doctor or hospital can add records"
        );
        require(users[_patient].role == Role.Patient, "Target must be a patient");
        
        // If it's a doctor, must have explicit access
        if (users[msg.sender].role == Role.Doctor) {
            require(patientToDoctorAccess[_patient][msg.sender], "Doctor does not have access to this patient");
        }

        uint256 newRecordId = records.length;
        records.push(Record({
            id: newRecordId,
            ipfsHash: _ipfsHash,
            patient: _patient,
            doctor: msg.sender,
            timestamp: block.timestamp,
            summary: _summary
        }));

        patientRecords[_patient].push(newRecordId);
        emit RecordAdded(newRecordId, _patient, msg.sender, _ipfsHash);
    }

    function getPatientRecords(address _patient) external view returns (Record[] memory) {
        require(
            msg.sender == _patient || // Patient viewing their own
            (users[msg.sender].role == Role.Doctor && patientToDoctorAccess[_patient][msg.sender]), // Authorized doctor
            "Access denied"
        );

        uint256[] memory recordIds = patientRecords[_patient];
        Record[] memory pRecords = new Record[](recordIds.length);
        
        for (uint256 i = 0; i < recordIds.length; i++) {
            pRecords[i] = records[recordIds[i]];
        }
        
        return pRecords;
    }
}
