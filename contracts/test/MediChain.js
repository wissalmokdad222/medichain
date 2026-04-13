const { expect } = require("chai");

describe("MediChain", function () {
  let MediChain, mediChain, admin, hospital, doctor, patient;

  beforeEach(async function () {
    [admin, hospital, doctor, patient] = await ethers.getSigners();
    MediChain = await ethers.getContractFactory("MediChain");
    mediChain = await MediChain.deploy();
  });

  it("Should set the right admin", async function () {
    expect(await mediChain.admin()).to.equal(admin.address);
  });

  it("Admin should be able to register a hospital", async function () {
    await mediChain.registerHospital(hospital.address);
    const user = await mediChain.users(hospital.address);
    expect(user.role).to.equal(2); // Role.Hospital
    expect(user.isRegistered).to.be.true;
  });

  it("Hospital should be able to register a doctor", async function () {
    await mediChain.registerHospital(hospital.address);
    await mediChain.connect(hospital).registerDoctor(doctor.address);
    const user = await mediChain.users(doctor.address);
    expect(user.role).to.equal(3); // Role.Doctor
    expect(user.isRegistered).to.be.true;
  });

  it("Patient can self register and grant access to doctor", async function () {
    await mediChain.connect(patient).registerPatient();
    
    // Register hospital and doctor
    await mediChain.registerHospital(hospital.address);
    await mediChain.connect(hospital).registerDoctor(doctor.address);

    // Patient grants access
    await mediChain.connect(patient).grantAccess(doctor.address);
    expect(await mediChain.patientToDoctorAccess(patient.address, doctor.address)).to.be.true;
  });

  it("Doctor can add records to an authorized patient", async function () {
    await mediChain.connect(patient).registerPatient();
    await mediChain.registerHospital(hospital.address);
    await mediChain.connect(hospital).registerDoctor(doctor.address);
    await mediChain.connect(patient).grantAccess(doctor.address);

    await mediChain.connect(doctor).addRecord(
      patient.address,
      "QmHash12345",
      "Routine Checkup - All Good"
    );

    const records = await mediChain.connect(doctor).getPatientRecords(patient.address);
    expect(records.length).to.equal(1);
    expect(records[0].ipfsHash).to.equal("QmHash12345");
  });

  it("Should fail if unauthorized doctor tries to add record", async function () {
    await mediChain.connect(patient).registerPatient();
    await mediChain.registerHospital(hospital.address);
    await mediChain.connect(hospital).registerDoctor(doctor.address);
    
    // Missing grantAccess
    await expect(
        mediChain.connect(doctor).addRecord(
            patient.address,
            "QmHash12345",
            "Routine Checkup"
        )
    ).to.be.revertedWith("Doctor does not have access to this patient");
  });
});
