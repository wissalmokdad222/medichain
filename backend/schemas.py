from pydantic import BaseModel, EmailStr
from typing import Optional, List
from models import RoleEnum, RequestStatus

# ----------------- Web3 Auth -----------------
class Web3AuthRequest(BaseModel):
    address: str
    signature: str
    message: str

class Web3RegisterRequest(BaseModel):
    address: str
    first_name: str
    last_name: str
    email: EmailStr
    role: RoleEnum

# ----------------- User -----------------
class UserBase(BaseModel):
    email: EmailStr
    first_name: str
    last_name: str
    role: RoleEnum

class UserResponse(UserBase):
    id: int
    web3_address: str
    is_verified: bool
    last_consultation: Optional[str] = None

    class Config:
        from_attributes = True

# ----------------- Document -----------------
class DocumentBase(BaseModel):
    title: str
    ipfs_hash: str

class DocumentCreate(DocumentBase):
    patient_id: int

class DocumentResponse(DocumentBase):
    id: int
    patient_id: int

    class Config:
        from_attributes = True

# ----------------- Consultation -----------------
class ConsultationRequestCreate(BaseModel):
    doctor_id: int

class ConsultationRequestResponse(BaseModel):
    id: int
    patient_id: int
    doctor_id: int
    status: RequestStatus

    patient: Optional[UserResponse] = None
    doctor: Optional[UserResponse] = None

    class Config:
        from_attributes = True

# ----------------- Logs & Lab Results -----------------
class ActivityLogResponse(BaseModel):
    id: int
    user_id: int
    action: str
    timestamp: str

    class Config:
        from_attributes = True

class LabResultCreate(BaseModel):
    patient_id: int
    result_data: str

class LabResultResponse(BaseModel):
    id: int
    hospital_id: int
    patient_id: int
    result_data: str
    uploaded_at: str

    class Config:
        from_attributes = True

# ----------------- Consultation (Actual) -----------------
class ConsultationCreate(BaseModel):
    patient_id: int
    notes: str
    diagnosis: str
    prescription: str

class ConsultationResponse(BaseModel):
    id: int
    patient_id: int
    doctor_id: int
    notes: str
    prescription: str
    diagnosis: str
    alert: bool
    analysis_result: str
    date: str

    patient: Optional[UserResponse] = None
    doctor: Optional[UserResponse] = None

    class Config:
        from_attributes = True

class PatientFullRecordResponse(BaseModel):
    consultations: List[ConsultationResponse]
    documents: List[DocumentResponse]
    lab_results: List[LabResultResponse]

class AdminUserCreate(BaseModel):
    address: str
    first_name: str
    last_name: str
    email: EmailStr
    role: RoleEnum
    is_verified: bool = True

    class Config:
        from_attributes = True

class PatientDetailsResponse(BaseModel):
    user: UserResponse
    documents: List[DocumentResponse]
    consultations: List[ConsultationResponse]
    lab_results: List[LabResultResponse]

    class Config:
        from_attributes = True
