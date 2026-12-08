
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from backend.database import Base


class BloodTest(Base):
    __tablename__ = "blood_tests"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    description = Column(Text)
    price = Column(Float, nullable=False)
    sample_type = Column(String(100))
    preparation_instructions = Column(Text)
    is_available = Column(Integer, default=1)


class BloodTestBooking(Base):
    __tablename__ = "blood_test_bookings"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("chat_sessions.id"), nullable=False)
    customer_name = Column(String(150), nullable=False)
    phone_number = Column(String(20), nullable=False)
    customer_email = Column(String(254), nullable=True)
    collection_address = Column(Text, nullable=False)
    booking_date = Column(String(20), nullable=False)
    booking_time = Column(String(30), nullable=False)
    total_amount = Column(Float, nullable=False)
    status = Column(String(50), default="Pending")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    items = relationship(
        "BloodTestBookingItem",
        back_populates="booking",
        cascade="all, delete-orphan"
    )


class BloodTestBookingItem(Base):
    __tablename__ = "blood_test_booking_items"

    id = Column(Integer, primary_key=True, index=True)
    booking_id = Column(Integer, ForeignKey("blood_test_bookings.id"), nullable=False)
    blood_test_id = Column(Integer, ForeignKey("blood_tests.id"), nullable=False)
    test_name = Column(String(200), nullable=False)
    price = Column(Float, nullable=False)

    booking = relationship("BloodTestBooking", back_populates="items")
    blood_test = relationship("BloodTest")
