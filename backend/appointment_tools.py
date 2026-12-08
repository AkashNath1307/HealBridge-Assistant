
from datetime import datetime

from backend.database import SessionLocal
from backend.models import ChatSession
from backend.appointment_models import Doctor, Appointment
from backend.notification_service import send_appointment_notification


def book_appointment(
    session_id: int,
    doctor_id: int,
    patient_name: str,
    phone_number: str,
    appointment_date: str,
    appointment_time: str,
    customer_email: str = None
):
    patient_name = patient_name.strip()
    phone_number = phone_number.strip()
    appointment_time = appointment_time.strip()
    customer_email = customer_email.strip() if customer_email else None

    if not all([
        patient_name,
        phone_number,
        appointment_date,
        appointment_time
    ]):
        return {
            "success": False,
            "message": "All appointment details are required."
        }

    if len(phone_number) < 10 or len(phone_number) > 15:
        return {
            "success": False,
            "message": "Please provide a valid phone number."
        }

    if customer_email:
        from email_validator import validate_email, EmailNotValidError

        try:
            customer_email = validate_email(
                customer_email,
                check_deliverability=False
            ).normalized
        except EmailNotValidError:
            return {
                "success": False,
                "message": "Please provide a valid email address."
            }

    try:
        selected_date = datetime.strptime(
            appointment_date,
            "%Y-%m-%d"
        ).date()

        selected_time = datetime.strptime(
            appointment_time,
            "%H:%M"
        ).time()

        appointment_datetime = datetime.combine(
            selected_date,
            selected_time
        )

        if appointment_datetime <= datetime.now():
            return {
                "success": False,
                "message": "Please select a future appointment date and time."
            }

    except ValueError:
        return {
            "success": False,
            "message": "Use YYYY-MM-DD for the date and HH:MM for the time."
        }

    db = SessionLocal()

    try:
        session = db.query(ChatSession).filter(
            ChatSession.id == session_id
        ).first()

        if session is None:
            return {
                "success": False,
                "message": "Chat session not found."
            }

        doctor = db.query(Doctor).filter(
            Doctor.id == doctor_id,
            Doctor.is_available == 1
        ).first()

        if doctor is None:
            return {
                "success": False,
                "message": "Selected doctor is not available."
            }

        existing_appointment = db.query(Appointment).filter(
            Appointment.doctor_id == doctor_id,
            Appointment.appointment_date == appointment_date,
            Appointment.appointment_time == appointment_time,
            Appointment.status.in_(["Pending", "Confirmed"])
        ).first()

        if existing_appointment:
            return {
                "success": False,
                "message": "This doctor already has an appointment at that time. Please choose another time."
            }

        appointment = Appointment(
            session_id=session_id,
            doctor_id=doctor_id,
            patient_name=patient_name,
            phone_number=phone_number,
            customer_email=customer_email,
            appointment_date=appointment_date,
            appointment_time=appointment_time,
            consultation_fee=doctor.consultation_fee,
            status="Pending"
        )

        db.add(appointment)
        db.commit()
        db.refresh(appointment)

        result = {
            "success": True,
            "message": "Appointment booked successfully.",
            "appointment_id": appointment.id,
            "doctor_name": doctor.name,
            "specialty": doctor.specialty,
            "patient_name": patient_name,
            "customer_email": customer_email,
            "appointment_date": appointment_date,
            "appointment_time": appointment_time,
            "consultation_fee": doctor.consultation_fee,
            "status": appointment.status
        }

        if customer_email:
            notification_appointment = {
                "appointment_id": appointment.id,
                "doctor_name": doctor.name,
                "specialty": doctor.specialty,
                "patient_name": patient_name,
                "appointment_date": appointment_date,
                "appointment_time": appointment_time,
                "consultation_fee": doctor.consultation_fee,
                "status": appointment.status
            }

            try:
                result["email_notification"] = send_appointment_notification(
                    recipient=customer_email,
                    appointment=notification_appointment
                )
            except Exception as error:
                print("APPOINTMENT EMAIL ERROR:", repr(error))
                result["email_notification"] = {
                    "success": False,
                    "message": "Appointment was saved, but the confirmation email could not be sent."
                }

        return result

    except Exception as error:
        db.rollback()
        print("APPOINTMENT BOOKING ERROR:", repr(error))

        return {
            "success": False,
            "message": "Unable to book the appointment right now."
        }

    finally:
        db.close()


def cancel_appointment(appointment_id: int):
    db = SessionLocal()

    try:
        appointment = db.query(Appointment).filter(
            Appointment.id == appointment_id
        ).first()

        if appointment is None:
            return {
                "success": False,
                "message": "Appointment not found."
            }

        if appointment.status == "Cancelled":
            return {
                "success": False,
                "message": "This appointment has already been cancelled."
            }

        if appointment.status == "Completed":
            return {
                "success": False,
                "message": "A completed appointment cannot be cancelled."
            }

        appointment.status = "Cancelled"

        db.commit()
        db.refresh(appointment)

        return {
            "success": True,
            "message": "Appointment cancelled successfully.",
            "appointment_id": appointment.id,
            "patient_name": appointment.patient_name,
            "appointment_date": appointment.appointment_date,
            "appointment_time": appointment.appointment_time,
            "status": appointment.status
        }

    except Exception as error:
        db.rollback()
        print("APPOINTMENT CANCELLATION ERROR:", repr(error))

        return {
            "success": False,
            "message": "Unable to cancel the appointment right now."
        }

    finally:
        db.close()


def reschedule_appointment(
    appointment_id: int,
    new_date: str,
    new_time: str
):
    new_date = new_date.strip()
    new_time = new_time.strip()

    if not new_date or not new_time:
        return {
            "success": False,
            "message": "A new appointment date and time are required."
        }

    try:
        selected_date = datetime.strptime(
            new_date,
            "%Y-%m-%d"
        ).date()

        selected_time = datetime.strptime(
            new_time,
            "%H:%M"
        ).time()

        appointment_datetime = datetime.combine(
            selected_date,
            selected_time
        )

        if appointment_datetime <= datetime.now():
            return {
                "success": False,
                "message": "Please select a future appointment date and time."
            }

    except ValueError:
        return {
            "success": False,
            "message": "Use YYYY-MM-DD for the date and HH:MM for the time."
        }

    db = SessionLocal()

    try:
        appointment = db.query(Appointment).filter(
            Appointment.id == appointment_id
        ).first()

        if appointment is None:
            return {
                "success": False,
                "message": "Appointment not found."
            }

        if appointment.status not in ["Pending", "Confirmed"]:
            return {
                "success": False,
                "message": "Only Pending or Confirmed appointments can be rescheduled."
            }

        doctor = db.query(Doctor).filter(
            Doctor.id == appointment.doctor_id,
            Doctor.is_available == 1
        ).first()

        if doctor is None:
            return {
                "success": False,
                "message": "The selected doctor is not currently available."
            }

        old_date = appointment.appointment_date
        old_time = appointment.appointment_time

        if old_date == new_date and old_time == new_time:
            return {
                "success": False,
                "message": "The new date and time are the same as the current appointment."
            }

        existing_appointment = db.query(Appointment).filter(
            Appointment.doctor_id == appointment.doctor_id,
            Appointment.appointment_date == new_date,
            Appointment.appointment_time == new_time,
            Appointment.status.in_(["Pending", "Confirmed"]),
            Appointment.id != appointment_id
        ).first()

        if existing_appointment:
            return {
                "success": False,
                "message": "This doctor already has an appointment at that time. Please choose another time."
            }

        appointment.appointment_date = new_date
        appointment.appointment_time = new_time

        db.commit()
        db.refresh(appointment)

        return {
            "success": True,
            "message": "Appointment rescheduled successfully.",
            "appointment_id": appointment.id,
            "doctor_name": doctor.name,
            "patient_name": appointment.patient_name,
            "old_date": old_date,
            "old_time": old_time,
            "new_date": appointment.appointment_date,
            "new_time": appointment.appointment_time,
            "status": appointment.status
        }

    except Exception as error:
        db.rollback()
        print("APPOINTMENT RESCHEDULING ERROR:", repr(error))

        return {
            "success": False,
            "message": "Unable to reschedule the appointment right now."
        }

    finally:
        db.close()
