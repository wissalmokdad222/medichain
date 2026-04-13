from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from database import engine, Base, get_db
import models, schemas, auth
from datetime import timedelta, datetime
from jose import JWTError, jwt

# Init DB Tables
models.Base.metadata.create_all(bind=engine)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="web3/login")

app = FastAPI(title="MediChain API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ────────────────────────────────────────────────
#  AUTHENTICATION HELPERS
# ────────────────────────────────────────────────

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, auth.SECRET_KEY, algorithms=[auth.ALGORITHM])
        address: str = payload.get("sub")
        if address is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = db.query(models.User).filter(models.User.web3_address == address).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# ────────────────────────────────────────────────
#  WEB3 AUTH ENDPOINTS
# ────────────────────────────────────────────────

@app.get("/")
def home():
    return {"message": "MediChain API is running"}

@app.get("/web3/nonce")
def get_nonce(address: str):
    """Return a message for the wallet to sign."""
    message = f"Bienvenue sur MediChain!\n\nSignez ce message pour vous authentifier.\n\nAdresse: {address}\nTimestamp: {datetime.utcnow().isoformat()}"
    return {"message": message}

@app.post("/web3/register", response_model=schemas.UserResponse)
def register_with_metamask(user: schemas.Web3RegisterRequest, db: Session = Depends(get_db)):
    """Register a new user with their MetaMask wallet address."""
    # Check if address already used
    existing = db.query(models.User).filter(
        models.User.web3_address == user.address.lower()
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Cette adresse wallet est déjà enregistrée")

    # Check if email already used
    existing_email = db.query(models.User).filter(models.User.email == user.email).first()
    if existing_email:
        raise HTTPException(status_code=400, detail="Cet email est déjà enregistré")

    new_user = models.User(
        email=user.email,
        first_name=user.first_name,
        last_name=user.last_name,
        role=user.role,
        web3_address=user.address.lower(),
        is_verified=True,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/web3/login")
def login_with_metamask(request: schemas.Web3AuthRequest, db: Session = Depends(get_db)):
    """Authenticate via MetaMask signature. Returns a JWT token."""
    # Verify signature
    is_valid = auth.verify_web3_signature(request.address, request.signature, request.message)
    if not is_valid:
        raise HTTPException(status_code=401, detail="Signature invalide")

    # Find user by wallet address
    user = db.query(models.User).filter(
        models.User.web3_address == request.address.lower()
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="Aucun compte trouvé pour cette adresse. Veuillez vous inscrire.")

    access_token = auth.create_access_token(
        data={"sub": user.web3_address, "role": user.role},
        expires_delta=timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user.role,
        "web3_address": user.web3_address,
        "id": user.id
    }

# ────────────────────────────────────────────────
#  GENERAL ENDPOINTS
# ────────────────────────────────────────────────

@app.get("/doctors", response_model=list[schemas.UserResponse])
def get_doctors(db: Session = Depends(get_db)):
    return db.query(models.User).filter(models.User.role == "Doctor").all()

@app.post("/consultations", response_model=schemas.ConsultationRequestResponse)
def create_consultation(request: schemas.ConsultationRequestCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "Patient":
        raise HTTPException(status_code=403, detail="Seuls les patients peuvent demander des consultations")

    doctor = db.query(models.User).filter(models.User.id == request.doctor_id, models.User.role == "Doctor").first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Médecin introuvable")

    new_request = models.ConsultationRequest(
        patient_id=current_user.id,
        doctor_id=doctor.id,
        status="Pending"
    )
    db.add(new_request)
    db.commit()
    db.refresh(new_request)
    return new_request

@app.get("/consultations", response_model=list[schemas.ConsultationRequestResponse])
def get_consultations(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role == "Patient":
        return db.query(models.ConsultationRequest).filter(models.ConsultationRequest.patient_id == current_user.id).all()
    elif current_user.role == "Doctor":
        return db.query(models.ConsultationRequest).filter(models.ConsultationRequest.doctor_id == current_user.id).all()
    return []

@app.put("/consultations/{req_id}/status", response_model=schemas.ConsultationRequestResponse)
def update_consultation_status(req_id: int, status_update: str, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "Doctor":
        raise HTTPException(status_code=403, detail="Seuls les médecins peuvent modifier le statut")

    req = db.query(models.ConsultationRequest).filter(
        models.ConsultationRequest.id == req_id,
        models.ConsultationRequest.doctor_id == current_user.id
    ).first()
    if not req:
        raise HTTPException(status_code=404, detail="Demande de consultation introuvable")

    if status_update not in ["Accepted", "Rejected"]:
        raise HTTPException(status_code=400, detail="Statut invalide")

    req.status = status_update
    db.commit()
    db.refresh(req)
    return req

# ────────────────────────────────────────────────
#  DOCTOR ENDPOINTS
# ────────────────────────────────────────────────

@app.get("/patients", response_model=list[schemas.UserResponse])
def get_all_patients(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["Doctor", "Hospital"]:
        raise HTTPException(status_code=403, detail="Accès réservé aux médecins et hôpitaux")

    patients = db.query(models.User).filter(models.User.role == "Patient").all()
    for p in patients:
        last_consult = db.query(models.Consultation).filter(models.Consultation.patient_id == p.id).order_by(models.Consultation.id.desc()).first()
        p.last_consultation = last_consult.date if last_consult else "Aucune"
    return patients

@app.get("/patients/search", response_model=list[schemas.UserResponse])
def search_patients(name: str, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "Doctor":
        raise HTTPException(status_code=403, detail="Accès réservé aux médecins")

    return db.query(models.User).filter(
        models.User.role == "Patient",
        (models.User.first_name.ilike(f"%{name}%")) | (models.User.last_name.ilike(f"%{name}%"))
    ).all()

@app.get("/patients/{patient_id}/details", response_model=schemas.PatientDetailsResponse)
def get_patient_details(patient_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "Doctor":
        raise HTTPException(status_code=403, detail="Accès réservé aux médecins")

    patient = db.query(models.User).filter(models.User.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient non trouvé")

    return {
        "user": patient,
        "documents": db.query(models.Document).filter(models.Document.patient_id == patient_id).all(),
        "consultations": db.query(models.Consultation).filter(models.Consultation.patient_id == patient_id).all(),
        "lab_results": db.query(models.LabResult).filter(models.LabResult.patient_id == patient_id).all(),
    }

@app.post("/doctor/consultations", response_model=schemas.ConsultationResponse)
def create_doctor_consultation(request: schemas.ConsultationCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "Doctor":
        raise HTTPException(status_code=403, detail="Accès réservé aux médecins")

    new_consultation = models.Consultation(
        patient_id=request.patient_id,
        doctor_id=current_user.id,
        notes=request.notes,
        diagnosis=request.diagnosis,
        prescription=request.prescription,
        alert=False,
        analysis_result="",
        date=datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
    )
    db.add(new_consultation)
    db.commit()
    db.refresh(new_consultation)
    return new_consultation

@app.get("/doctor/alerts", response_model=list[schemas.ConsultationResponse])
def get_critical_alerts(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "Doctor":
        raise HTTPException(status_code=403, detail="Accès réservé aux médecins")
    return db.query(models.Consultation).filter(
        models.Consultation.doctor_id == current_user.id,
        models.Consultation.alert == True
    ).all()

@app.get("/search/record", response_model=schemas.DocumentResponse)
def search_by_ipfs(hash: str, db: Session = Depends(get_db)):
    doc = db.query(models.Document).filter(models.Document.ipfs_hash == hash).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document non trouvé")
    return doc

# ────────────────────────────────────────────────
#  PATIENT ENDPOINTS
# ────────────────────────────────────────────────

@app.get("/patient/records", response_model=list[schemas.ConsultationResponse])
def get_patient_history(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "Patient":
        raise HTTPException(status_code=403, detail="Accès réservé aux patients")
    return db.query(models.Consultation).filter(models.Consultation.patient_id == current_user.id).all()

@app.get("/patient/full-record", response_model=schemas.PatientFullRecordResponse)
def get_patient_full_record(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "Patient":
        raise HTTPException(status_code=403, detail="Accès réservé aux patients")

    return {
        "consultations": db.query(models.Consultation).filter(models.Consultation.patient_id == current_user.id).all(),
        "documents": db.query(models.Document).filter(models.Document.patient_id == current_user.id).all(),
        "lab_results": db.query(models.LabResult).filter(models.LabResult.patient_id == current_user.id).all(),
    }

# ────────────────────────────────────────────────
#  MEDIA / IPFS STUB
# ────────────────────────────────────────────────

@app.post("/upload/ipfs")
async def upload_to_ipfs(file: UploadFile = File(...), current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    file_content = await file.read()

    import hashlib
    ipfs_hash = "Qm" + hashlib.sha256(file_content).hexdigest()

    new_doc = models.Document(
        title=file.filename,
        ipfs_hash=ipfs_hash,
        patient_id=current_user.id
    )
    db.add(new_doc)

    log = models.ActivityLog(
        user_id=current_user.id,
        action=f"Uploaded document {file.filename} to IPFS",
        timestamp=datetime.utcnow().isoformat()
    )
    db.add(log)
    db.commit()

    return {"filename": file.filename, "ipfs_hash": ipfs_hash}

# ────────────────────────────────────────────────
#  HOSPITAL ENDPOINTS
# ────────────────────────────────────────────────

@app.post("/hospital/results", response_model=schemas.LabResultResponse)
def upload_lab_result(request: schemas.LabResultCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "Hospital":
        raise HTTPException(status_code=403, detail="Seuls les hôpitaux peuvent uploader des résultats")

    patient = db.query(models.User).filter(models.User.id == request.patient_id, models.User.role == "Patient").first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient non trouvé")

    new_result = models.LabResult(
        hospital_id=current_user.id,
        patient_id=patient.id,
        result_data=request.result_data,
        uploaded_at=datetime.utcnow().isoformat()
    )
    db.add(new_result)

    log = models.ActivityLog(
        user_id=current_user.id,
        action=f"Uploaded lab result for patient {patient.id}",
        timestamp=datetime.utcnow().isoformat()
    )
    db.add(log)
    db.commit()
    db.refresh(new_result)
    return new_result

@app.get("/hospital/my-results", response_model=list[schemas.LabResultResponse])
def get_my_lab_results(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "Hospital":
        raise HTTPException(status_code=403, detail="Accès réservé aux hôpitaux")
    return db.query(models.LabResult).filter(models.LabResult.hospital_id == current_user.id).all()

# ────────────────────────────────────────────────
#  ADMIN ENDPOINTS
# ────────────────────────────────────────────────

@app.delete("/admin/users/{user_id}")
def delete_user(user_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "Admin":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    if current_user.id == user_id:
        raise HTTPException(status_code=400, detail="Vous ne pouvez pas supprimer votre propre compte")
    target_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    db.delete(target_user)
    db.commit()
    return {"message": f"Utilisateur {target_user.email} supprimé avec succès"}

@app.get("/admin/logs", response_model=list[schemas.ActivityLogResponse])
def get_activity_logs(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "Admin":
        raise HTTPException(status_code=403, detail="Seuls les admins peuvent voir les logs")
    return db.query(models.ActivityLog).all()

@app.get("/admin/users", response_model=list[schemas.UserResponse])
def get_all_users_admin(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "Admin":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    return db.query(models.User).all()

@app.put("/admin/users/{user_id}/verify", response_model=schemas.UserResponse)
def verify_user(user_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "Admin":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    target_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    target_user.is_verified = not target_user.is_verified
    db.commit()
    db.refresh(target_user)
    return target_user

@app.post("/admin/users", response_model=schemas.UserResponse)
def admin_create_user(user: schemas.AdminUserCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "Admin":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")

    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=400, detail="L'email est déjà enregistré")
    if db.query(models.User).filter(models.User.web3_address == user.address.lower()).first():
        raise HTTPException(status_code=400, detail="Cette adresse wallet est déjà enregistrée")

    new_user = models.User(
        email=user.email,
        first_name=user.first_name,
        last_name=user.last_name,
        role=user.role,
        web3_address=user.address.lower(),
        is_verified=user.is_verified,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user
