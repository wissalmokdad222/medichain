from database import SessionLocal, engine
import models
from datetime import datetime

def reset_and_seed():
    print("Dropping all tables to apply schema changes...")
    models.Base.metadata.drop_all(bind=engine)
    print("Creating all tables from scratch...")
    models.Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # 1. Create Patient
        patient = models.User(
            email="patient@test.com",
            first_name="Yassine",
            last_name="Salihi",
            role="Patient",
            is_verified=True,
            web3_address="0x123",
        )
        db.add(patient)
        db.flush()

        # 2. Create Doctor
        doctor = models.User(
            email="doctor@test.com",
            first_name="Dr.",
            last_name="Martin",
            role="Doctor",
            is_verified=True,
            web3_address="0x456",
        )
        db.add(doctor)
        db.flush()

        # 3. Create Hospital (for lab results)
        hospital = models.User(
            email="hospital@test.com",
            first_name="Hopital",
            last_name="Central",
            role="Hospital",
            is_verified=True,
            web3_address="0x789",
        )
        db.add(hospital)
        db.flush()

        # 4. Add a sample document for Yassine
        doc = models.Document(
            title="Analyse de Sang - Mars 2026",
            ipfs_hash="QmY3aZ...SAMPLE_HASH",
            patient_id=patient.id
        )
        db.add(doc)

        # 5. Add a sample Lab Result
        lab = models.LabResult(
            hospital_id=hospital.id,
            patient_id=patient.id,
            result_data="Glycémie à jeun : 0.95 g/L",
            uploaded_at=datetime.utcnow().isoformat()
        )
        db.add(lab)

        # 6. Create Consultation with Prescription
        consult = models.Consultation(
            patient_id=patient.id,
            doctor_id=doctor.id,
            notes="Le patient présente une fatigue intense et des douleurs thoraciques.",
            prescription="Repos strict, paracétamol 1g 3x/jour.",
            diagnosis="Fatigue Chronique",
            alert=False,
            analysis_result="Suivi standard recommandé.",
            date=datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        )
        db.add(consult)
        
        # 7. Create Admin
        admin = models.User(
            email="admin@test.com",
            first_name="MediChain",
            last_name="Staff",
            role="Admin",
            web3_address="0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266",
            is_verified=True
        )
        db.add(admin)
        
        db.commit()
        print("Database reset and Seeded successfully with Web3 only records!")
    except Exception as e:
        db.rollback()
        print(f"Error during reset: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    reset_and_seed()
