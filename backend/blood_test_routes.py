
from fastapi import APIRouter, HTTPException

from backend.database import SessionLocal
from backend.blood_test_models import (
    BloodTest,
    BloodTestBooking,
    BloodTestBookingItem
)

router = APIRouter(prefix="/blood-tests", tags=["Blood Tests"])


@router.get("/")
def get_blood_tests():
    db = SessionLocal()

    try:
        tests = db.query(BloodTest).filter(
            BloodTest.is_available == 1
        ).all()

        return {
            "success": True,
            "total": len(tests),
            "blood_tests": [
                {
                    "id": test.id,
                    "name": test.name,
                    "description": test.description,
                    "price": test.price,
                    "sample_type": test.sample_type,
                    "preparation_instructions": test.preparation_instructions
                }
                for test in tests
            ]
        }

    finally:
        db.close()


@router.get("/{test_id}")
def get_blood_test(test_id: int):
    db = SessionLocal()

    try:
        test = db.query(BloodTest).filter(
            BloodTest.id == test_id,
            BloodTest.is_available == 1
        ).first()

        if not test:
            raise HTTPException(
                status_code=404,
                detail="Blood test not found or unavailable."
            )

        return {
            "success": True,
            "blood_test": {
                "id": test.id,
                "name": test.name,
                "description": test.description,
                "price": test.price,
                "sample_type": test.sample_type,
                "preparation_instructions": test.preparation_instructions
            }
        }

    finally:
        db.close()


@router.get("/bookings/all")
def get_blood_test_bookings():
    db = SessionLocal()

    try:
        bookings = db.query(BloodTestBooking).order_by(
            BloodTestBooking.created_at.desc()
        ).all()

        return {
            "success": True,
            "total": len(bookings),
            "bookings": [
                {
                    "id": booking.id,
                    "session_id": booking.session_id,
                    "customer_name": booking.customer_name,
                    "phone_number": booking.phone_number,
                    "collection_address": booking.collection_address,
                    "booking_date": booking.booking_date,
                    "booking_time": booking.booking_time,
                    "total_amount": booking.total_amount,
                    "status": booking.status,
                    "created_at": booking.created_at,
                    "tests": [
                        {
                            "blood_test_id": item.blood_test_id,
                            "test_name": item.test_name,
                            "price": item.price
                        }
                        for item in booking.items
                    ]
                }
                for booking in bookings
            ]
        }

    finally:
        db.close()
