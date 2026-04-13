from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, Enum
from sqlalchemy.orm import relationship
import enum
from database import Base

class RoleEnum(str, enum.Enum):
    Patient = "Patient"
    Doctor = "Doctor"
    Hospital = "Hospital"
    Admin = "Admin"

class RequestStatus(str, enum.Enum):
    Pending = "Pending"
    Accepted = "Accepted"
    Rejected = "Rejected"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    first_name = Column(String)
    last_name = Column(String)
    role = Column(Enum(RoleEnum))
    is_verified = Column(Boolean, default=True)

    # MetaMask wallet address (unique identifier)
    web3_address = Column(String, unique=True, index=True, nullable=False)

    # Relationships
    documents = relationship("Document", back_populates="patient", foreign_keys="[Document.patient_id]")
    patient_requests = relationship("ConsultationRequest", back_populates="patient", foreign_keys="[ConsultationRequest.patient_id]")
    doctor_requests = relationship("ConsultationRequest", back_populates="doctor", foreign_keys="[ConsultationRequest.doctor_id]")
    consultations_as_patient = relationship("Consultation", back_populates="patient", foreign_keys="[Consultation.patient_id]")
    consultations_as_doctor = relationship("Consultation", back_populates="doctor", foreign_keys="[Consultation.doctor_id]")

class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    ipfs_hash = Column(String)
    patient_id = Column(Integer, ForeignKey("users.id"))

    patient = relationship("User", back_populates="documents", foreign_keys=[patient_id])

class ConsultationRequest(Base):
    __tablename__ = "consultation_requests"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id"))
    doctor_id = Column(Integer, ForeignKey("users.id"))
    status = Column(Enum(RequestStatus), default=RequestStatus.Pending)

    patient = relationship("User", back_populates="patient_requests", foreign_keys=[patient_id])
    doctor = relationship("User", back_populates="doctor_requests", foreign_keys=[doctor_id])

class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    action = Column(String)
    timestamp = Column(String)

class LabResult(Base):
    __tablename__ = "lab_results"

    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("users.id"))
    patient_id = Column(Integer, ForeignKey("users.id"))
    result_data = Column(String)
    uploaded_at = Column(String)

class Consultation(Base):
    __tablename__ = "consultations"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id"))
    doctor_id = Column(Integer, ForeignKey("users.id"))
    notes = Column(String)
    prescription = Column(String)
    diagnosis = Column(String)
    alert = Column(Boolean, default=False)
    analysis_result = Column(String, default="")
    date = Column(String)

    patient = relationship("User", back_populates="consultations_as_patient", foreign_keys=[patient_id])
    doctor = relationship("User", back_populates="consultations_as_doctor", foreign_keys=[doctor_id])
