
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from backend.database import Base


class Doctor(Base):
    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    specialty = Column(String(150), nullable=False)
    qualification = Column(String(200))
    consultation_fee = Column(Float, nullable=False)
    experience_years = Column(Integer, default=0)
    is_available = Column(Integer, default=1)


class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("chat_sessions.id"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("doctors.id"), nullable=False)
    patient_name = Column(String(150), nullable=False)
    phone_number = Column(String(20), nullable=False)
    customer_email = Column(String(254), nullable=True)
    appointment_date = Column(String(20), nullable=False)
    appointment_time = Column(String(30), nullable=False)
    consultation_fee = Column(Float, nullable=False)
    status = Column(String(50), default="Pending")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    doctor = relationship("Doctor")
