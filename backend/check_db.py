from database import SessionLocal
import models
import schemas

def test_get_patients():
    db = SessionLocal()
    try:
        patients = db.query(models.User).filter(models.User.role == "Patient").all()
        print(f"Total patients in DB: {len(patients)}")
        for p in patients:
            last_consult = db.query(models.Consultation).filter(models.Consultation.patient_id == p.id).order_by(models.Consultation.id.desc()).first()
            date = last_consult.date if last_consult else "Aucune"
            print(f"- {p.first_name} {p.last_name}: last_consult={date}")
            
            # Test schema validation
            user_res = schemas.UserResponse.from_orm(p)
            user_res.last_consultation = date
            print(f"  Schema valid: {user_res.dict()}")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    test_get_patients()
