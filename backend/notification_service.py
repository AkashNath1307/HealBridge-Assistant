
from backend.email_service import send_email
from backend.email_templates import (
    order_confirmation_email,
    appointment_confirmation_email,
    blood_test_confirmation_email
)


def get_value(data, key, default=None):
    if isinstance(data, dict):
        return data.get(key, default)
    return getattr(data, key, default)


def send_order_notification(recipient: str, order):
    order_id = get_value(order, "order_id", get_value(order, "id"))
    customer_name = get_value(order, "customer_name")
    total_amount = get_value(order, "total_amount")
    status = get_value(order, "status")

    html = order_confirmation_email(order)

    return send_email(
        recipient=recipient,
        subject=f"HealBridge Order Confirmation - #{order_id}",
        body=f"Hello {customer_name}, your order #{order_id} has been recorded. Total: ₹{total_amount}. Status: {status}.",
        html_body=html
    )


def send_appointment_notification(recipient: str, appointment):
    appointment_id = get_value(
        appointment,
        "appointment_id",
        get_value(appointment, "id")
    )
    patient_name = get_value(appointment, "patient_name")
    doctor_name = get_value(appointment, "doctor_name")

    if doctor_name is None:
        doctor = get_value(appointment, "doctor")
        doctor_name = get_value(doctor, "name", "your selected doctor")

    appointment_date = get_value(appointment, "appointment_date")
    appointment_time = get_value(appointment, "appointment_time")

    html = appointment_confirmation_email(appointment)

    return send_email(
        recipient=recipient,
        subject=f"HealBridge Appointment Confirmation - #{appointment_id}",
        body=f"Hello {patient_name}, your appointment with {doctor_name} has been recorded for {appointment_date} at {appointment_time}.",
        html_body=html
    )


def send_blood_test_notification(recipient: str, booking):
    booking_id = get_value(booking, "booking_id", get_value(booking, "id"))
    customer_name = get_value(booking, "customer_name")
    total_amount = get_value(booking, "total_amount")

    html = blood_test_confirmation_email(booking)

    return send_email(
        recipient=recipient,
        subject=f"HealBridge Blood Test Booking - #{booking_id}",
        body=f"Hello {customer_name}, your home blood collection booking #{booking_id} has been recorded. Total: ₹{total_amount}.",
        html_body=html
    )
