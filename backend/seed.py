from database import SessionLocal, engine
import models
import auth
from datetime import datetime

def seed_data():
    models.Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    try:
        # Check if already seeded
        if db.query(models.User).filter(models.User.email == "patient@test.com").first():
            print("Already seeded.")
            return

        # Create Patient
        patient = models.User(
            email="patient@test.com",
            hashed_password=auth.get_password_hash("password"),
            first_name="Yassine",
            last_name="Salihi",
            role="Patient",
            web3_address="0x123",
            web3_private_key="key123"
        )
        db.add(patient)
        db.flush() # Get ID

        # Create Doctor
        doctor = models.User(
            email="doctor@test.com",
            hashed_password=auth.get_password_hash("password"),
            first_name="Dr.",
            last_name="Martin",
            role="Doctor",
            web3_address="0x456",
            web3_private_key="key456"
        )
        db.add(doctor)
        db.flush()

        # Create Consultation
        consult = models.Consultation(
            patient_id=patient.id,
            doctor_id=doctor.id,
            notes="Suivi régulier",
            prescription="Repos",
            diagnosis="Grippe",
            ai_alert=False,
            ai_analysis_result="Normal",
            date=datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        )
        db.add(consult)
        db.commit()
        print("Data seeded successfully.")
    except Exception as e:
        db.rollback()
        print(f"Seed error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
