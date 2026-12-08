
from datetime import datetime

from email_validator import validate_email, EmailNotValidError

from backend.database import SessionLocal
from backend.models import ChatSession
from backend.blood_test_models import (
    BloodTest,
    BloodTestBooking,
    BloodTestBookingItem
)
from backend.notification_service import send_blood_test_notification


def book_blood_test(
    session_id: int,
    customer_name: str,
    phone_number: str,
    collection_address: str,
    booking_date: str,
    booking_time: str,
    test_ids: list[int],
    customer_email: str | None = None
):
    db = SessionLocal()

    try:
        if not customer_name.strip():
            return {
                "success": False,
                "message": "Customer name is required."
            }

        if not phone_number.strip():
            return {
                "success": False,
                "message": "Phone number is required."
            }

        if not collection_address.strip():
            return {
                "success": False,
                "message": "Collection address is required."
            }

        if not test_ids:
            return {
                "success": False,
                "message": "Please select at least one blood test."
            }

        if customer_email:
            try:
                customer_email = validate_email(
                    customer_email.strip(),
                    check_deliverability=False
                ).normalized
            except EmailNotValidError:
                return {
                    "success": False,
                    "message": "Please provide a valid email address."
                }

        try:
            selected_date = datetime.strptime(
                booking_date,
                "%Y-%m-%d"
            ).date()

            selected_time = datetime.strptime(
                booking_time,
                "%H:%M"
            ).time()

        except ValueError:
            return {
                "success": False,
                "message": "Invalid date or time format. Use YYYY-MM-DD and HH:MM."
            }

        selected_datetime = datetime.combine(
            selected_date,
            selected_time
        )

        if selected_datetime <= datetime.now():
            return {
                "success": False,
                "message": "Please select a future collection date and time."
            }

        session = db.query(ChatSession).filter(
            ChatSession.id == session_id
        ).first()

        if session is None:
            return {
                "success": False,
                "message": "Chat session not found."
            }

        unique_test_ids = list(dict.fromkeys(test_ids))

        tests = db.query(BloodTest).filter(
            BloodTest.id.in_(unique_test_ids),
            BloodTest.is_available == 1
        ).all()

        if len(tests) != len(unique_test_ids):
            return {
                "success": False,
                "message": "One or more selected blood tests are unavailable."
            }

        total_amount = sum(test.price for test in tests)

        booking = BloodTestBooking(
            session_id=session_id,
            customer_name=customer_name.strip(),
            phone_number=phone_number.strip(),
            customer_email=customer_email,
            collection_address=collection_address.strip(),
            booking_date=booking_date,
            booking_time=booking_time,
            total_amount=total_amount,
            status="Pending"
        )

        db.add(booking)
        db.flush()

        booking_items = []

        for test in tests:
            item = BloodTestBookingItem(
                booking_id=booking.id,
                blood_test_id=test.id,
                test_name=test.name,
                price=test.price
            )

            db.add(item)

            booking_items.append({
                "blood_test_id": test.id,
                "test_name": test.name,
                "price": test.price
            })

        db.commit()
        db.refresh(booking)

        result = {
            "success": True,
            "message": "Home blood sample collection booked successfully.",
            "booking_id": booking.id,
            "customer_name": booking.customer_name,
            "phone_number": booking.phone_number,
            "customer_email": booking.customer_email,
            "collection_address": booking.collection_address,
            "booking_date": booking.booking_date,
            "booking_time": booking.booking_time,
            "tests": booking_items,
            "total_amount": booking.total_amount,
            "status": booking.status
        }

        if customer_email:
            try:
                result["email_notification"] = send_blood_test_notification(
                    customer_email,
                    booking
                )
            except Exception as error:
                result["email_notification"] = {
                    "success": False,
                    "message": str(error)
                }

        return result

    except Exception as error:
        db.rollback()

        return {
            "success": False,
            "message": f"Unable to create blood test booking: {str(error)}"
        }

    finally:
        db.close()


def cancel_blood_test_booking(booking_id: int):
    db = SessionLocal()

    try:
        booking = db.query(BloodTestBooking).filter(
            BloodTestBooking.id == booking_id
        ).first()

        if booking is None:
            return {
                "success": False,
                "message": "Blood test booking not found."
            }

        if booking.status == "Cancelled":
            return {
                "success": False,
                "message": "This booking has already been cancelled."
            }

        if booking.status == "Completed":
            return {
                "success": False,
                "message": "Completed bookings cannot be cancelled."
            }

        if booking.status not in ["Pending", "Confirmed"]:
            return {
                "success": False,
                "message": "This booking cannot be cancelled."
            }

        booking.status = "Cancelled"

        db.commit()
        db.refresh(booking)

        return {
            "success": True,
            "message": "Blood test collection booking cancelled successfully.",
            "booking_id": booking.id,
            "customer_name": booking.customer_name,
            "booking_date": booking.booking_date,
            "booking_time": booking.booking_time,
            "status": booking.status
        }

    except Exception as error:
        db.rollback()

        return {
            "success": False,
            "message": f"Unable to cancel booking: {str(error)}"
        }

    finally:
        db.close()
