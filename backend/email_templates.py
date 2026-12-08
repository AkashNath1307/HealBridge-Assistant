
from html import escape


def get_value(data, key, default=None):
    if isinstance(data, dict):
        return data.get(key, default)
    return getattr(data, key, default)


def create_email_template(title: str, details: dict, reference_id: int, customer_name: str):
    rows = ""

    for label, value in details.items():
        rows += f"""
        <tr>
            <td style="padding:10px;border-bottom:1px solid #e5e7eb;color:#64748b;">{escape(str(label))}</td>
            <td style="padding:10px;border-bottom:1px solid #e5e7eb;font-weight:600;">{escape(str(value))}</td>
        </tr>
        """

    return f"""
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,sans-serif;color:#1e293b;">
        <div style="max-width:600px;margin:auto;background:#ffffff;border-radius:12px;overflow:hidden;">
            <div style="background:#087f72;padding:24px;color:white;">
                <h1 style="margin:0;font-size:24px;">HealBridge</h1>
                <p style="margin:8px 0 0;">Healthcare assistance and monitoring</p>
            </div>
            <div style="padding:28px;">
                <h2 style="margin-top:0;">{escape(str(title))}</h2>
                <p>Hello {escape(str(customer_name))},</p>
                <p>Your request has been successfully recorded in our HealBridge demo system.</p>
                <p><strong>Reference ID:</strong> #{escape(str(reference_id))}</p>
                <table style="width:100%;border-collapse:collapse;margin:20px 0;">
                    {rows}
                </table>
                <p style="color:#64748b;font-size:13px;">
                    This is an automated notification from the HealBridge demo application.
                    Please contact the service team if you have questions.
                </p>
            </div>
            <div style="background:#f8fafc;padding:16px;text-align:center;color:#64748b;font-size:12px;">
                © HealBridge
            </div>
        </div>
    </body>
    </html>
    """


def order_confirmation_email(order):
    order_id = get_value(order, "order_id", get_value(order, "id"))

    details = {
        "Order ID": f"#{order_id}",
        "Order Status": get_value(order, "status"),
        "Total Amount": f"₹{get_value(order, 'total_amount')}",
        "Delivery Address": get_value(order, "delivery_address")
    }

    return create_email_template(
        "Order Confirmation",
        details,
        order_id,
        get_value(order, "customer_name")
    )


def appointment_confirmation_email(appointment):
    appointment_id = get_value(appointment, "appointment_id", get_value(appointment, "id"))

    details = {
        "Appointment ID": f"#{appointment_id}",
        "Doctor": get_value(appointment, "doctor_name"),
        "Specialty": get_value(appointment, "specialty"),
        "Date": get_value(appointment, "appointment_date"),
        "Time": get_value(appointment, "appointment_time"),
        "Consultation Fee": f"₹{get_value(appointment, 'consultation_fee')}",
        "Status": get_value(appointment, "status")
    }

    return create_email_template(
        "Appointment Confirmation",
        details,
        appointment_id,
        get_value(appointment, "patient_name")
    )


def blood_test_confirmation_email(booking):
    booking_id = get_value(booking, "booking_id", get_value(booking, "id"))
    tests = get_value(booking, "tests")

    if tests is None:
        items = get_value(booking, "items", [])
        tests = ", ".join(
            get_value(item, "test_name", "Unknown test")
            for item in items
        )

    if isinstance(tests, list):
        tests = ", ".join(
            str(get_value(test, "test_name", test))
            for test in tests
        )

    details = {
        "Booking ID": f"#{booking_id}",
        "Tests": tests or "Not specified",
        "Collection Date": get_value(booking, "booking_date"),
        "Collection Time": get_value(booking, "booking_time"),
        "Collection Address": get_value(booking, "collection_address"),
        "Total Amount": f"₹{get_value(booking, 'total_amount')}",
        "Status": get_value(booking, "status")
    }

    return create_email_template(
        "Home Blood Collection Confirmation",
        details,
        booking_id,
        get_value(booking, "customer_name")
    )
