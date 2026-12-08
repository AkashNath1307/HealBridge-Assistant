
import time
import random

from google import genai
from google.genai import types
from sqlalchemy import or_

from backend.config import settings
from backend.database import SessionLocal
from backend.medicine_tools import search_medicine
from backend.cart_tools import (
    add_to_cart,
    get_cart,
    update_cart_quantity,
    remove_from_cart
)
from backend.order_tools import create_order
from backend.notification_service import send_order_notification
from backend.appointment_models import Doctor
from backend.appointment_tools import book_appointment
from backend.blood_test_models import BloodTest
from backend.blood_test_tools import book_blood_test
from backend.health_tools import (
    save_health_reading,
    retrieve_health_readings
)

client = genai.Client(api_key=settings.GEMINI_API_KEY)

MODEL_NAME = "gemini-3.5-flash-lite"

tools = [
    {
        "function_declarations": [
            {
                "name": "search_medicine",
                "description": "Search the HealBridge medicine catalogue for medicines, availability, prices and brands.",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {
                        "search_term": {"type": "STRING"}
                    },
                    "required": ["search_term"]
                }
            },
            {
                "name": "add_to_cart",
                "description": "Add the specified number of additional packs of a medicine to the customer's existing cart.",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {
                        "search_term": {"type": "STRING"},
                        "quantity": {"type": "INTEGER"}
                    },
                    "required": ["search_term", "quantity"]
                }
            },
            {
                "name": "update_cart_quantity",
                "description": "Set the total quantity of a medicine already in the cart to the exact quantity requested.",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {
                        "search_term": {"type": "STRING"},
                        "quantity": {"type": "INTEGER"}
                    },
                    "required": ["search_term", "quantity"]
                }
            },
            {
                "name": "get_cart",
                "description": "Retrieve the customer's actual current cart, including medicine names, quantities and total price.",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {},
                    "required": []
                }
            },
            {
                "name": "remove_from_cart",
                "description": "Remove a medicine completely from the customer's cart.",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {
                        "search_term": {"type": "STRING"}
                    },
                    "required": ["search_term"]
                }
            },
            {
                "name": "place_order",
                "description": "Create a medicine order using the customer's current cart. Call only after collecting customer name, phone number and complete delivery address, optionally collecting an email address, displaying the actual order summary, and receiving explicit confirmation.",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {
                        "customer_name": {"type": "STRING"},
                        "phone_number": {"type": "STRING"},
                        "delivery_address": {"type": "STRING"},
                        "customer_email": {
                            "type": "STRING",
                            "description": "Optional customer email address. Use an empty string if not provided."
                        }
                    },
                    "required": [
                        "customer_name",
                        "phone_number",
                        "delivery_address"
                    ]
                }
            },
            {
                "name": "list_doctors",
                "description": "Find available doctors in the HealBridge doctor catalogue.",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {
                        "specialty": {"type": "STRING"}
                    },
                    "required": ["specialty"]
                }
            },
            {
                "name": "book_appointment",
                "description": "Book a doctor appointment only after collecting all required details, optionally collecting an email address, displaying the complete summary and receiving explicit customer confirmation.",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {
                        "doctor_id": {"type": "INTEGER"},
                        "patient_name": {"type": "STRING"},
                        "phone_number": {"type": "STRING"},
                        "appointment_date": {"type": "STRING"},
                        "appointment_time": {"type": "STRING"},
                        "customer_email": {
                            "type": "STRING",
                            "description": "Optional email address for appointment confirmation. Use an empty string if not provided."
                        }
                    },
                    "required": [
                        "doctor_id",
                        "patient_name",
                        "phone_number",
                        "appointment_date",
                        "appointment_time"
                    ]
                }
            },
            {
                "name": "search_blood_tests",
                "description": "Search the available HealBridge blood test catalogue. Use an empty search term to list all available tests.",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {
                        "search_term": {"type": "STRING"}
                    },
                    "required": ["search_term"]
                }
            },
            {
                "name": "book_blood_test",
                "description": "Book home blood sample collection. Call only after collecting all required details, optionally collecting an email address, displaying the complete booking summary and receiving explicit customer confirmation.",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {
                        "customer_name": {"type": "STRING"},
                        "phone_number": {"type": "STRING"},
                        "collection_address": {"type": "STRING"},
                        "booking_date": {
                            "type": "STRING",
                            "description": "Collection date in YYYY-MM-DD format."
                        },
                        "booking_time": {
                            "type": "STRING",
                            "description": "Collection time in 24-hour HH:MM format."
                        },
                        "customer_email": {
                            "type": "STRING",
                            "description": "Optional email address for home blood collection confirmation. Use an empty string if not provided."
                        },
                        "test_ids": {
                            "type": "ARRAY",
                            "items": {"type": "INTEGER"},
                            "description": "IDs of the selected blood tests returned by the catalogue."
                        }
                    },
                    "required": [
                        "customer_name",
                        "phone_number",
                        "collection_address",
                        "booking_date",
                        "booking_time",
                        "test_ids"
                    ]
                }
            },
            {
                "name": "log_health_reading",
                "description": "Save a customer's manually reported health measurement in their health records. Use only supported measurement types and their correct units.",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {
                        "metric_type": {
                            "type": "STRING",
                            "description": "Use Blood Pressure (Systolic), Blood Pressure (Diastolic), Blood Sugar, Weight or Temperature."
                        },
                        "value": {
                            "type": "NUMBER",
                            "description": "The numerical measurement explicitly provided by the customer."
                        },
                        "unit": {
                            "type": "STRING",
                            "description": "Use mmHg for blood pressure, mg/dL for blood sugar, kg for weight and °C for temperature."
                        },
                        "notes": {
                            "type": "STRING",
                            "description": "Optional notes provided by the customer."
                        }
                    },
                    "required": ["metric_type", "value", "unit"]
                }
            },
            {
                "name": "get_health_readings",
                "description": "Retrieve the customer's previously saved health measurements from the current chat session.",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {
                        "metric_type": {
                            "type": "STRING",
                            "description": "Optional measurement type filter. Use an empty string to retrieve all readings."
                        }
                    },
                    "required": ["metric_type"]
                }
            }
        ]
    }
]


def generate_with_retry(contents, config):
    for attempt in range(3):
        try:
            return client.models.generate_content(
                model=MODEL_NAME,
                contents=contents,
                config=config
            )

        except Exception as error:
            error_text = str(error)

            temporary_error = any(
                code in error_text
                for code in [
                    "503",
                    "429",
                    "500",
                    "UNAVAILABLE",
                    "RESOURCE_EXHAUSTED"
                ]
            )

            if not temporary_error or attempt == 2:
                raise

            wait_time = (2 ** attempt) + random.uniform(0, 1)

            print(
                f"Gemini temporarily unavailable. "
                f"Retrying in {wait_time:.1f} seconds. "
                f"Attempt {attempt + 1}/3."
            )

            time.sleep(wait_time)


def get_available_doctors(specialty: str):
    db = SessionLocal()

    try:
        query = db.query(Doctor).filter(
            Doctor.is_available == 1
        )

        if specialty and specialty.strip():
            query = query.filter(
                Doctor.specialty.ilike(f"%{specialty.strip()}%")
            )

        doctors = query.order_by(Doctor.id).all()

        results = []

        for doctor in doctors:
            results.append({
                "doctor_id": doctor.id,
                "name": doctor.name,
                "specialty": doctor.specialty,
                "qualification": doctor.qualification,
                "consultation_fee": doctor.consultation_fee,
                "experience_years": doctor.experience_years
            })

        return {
            "success": True,
            "doctors": results,
            "message": (
                "Doctors found."
                if results
                else "No available doctors found for this specialty."
            )
        }

    except Exception as error:
        print("DOCTOR SEARCH ERROR:", repr(error))

        return {
            "success": False,
            "message": "Unable to retrieve doctors right now."
        }

    finally:
        db.close()


def get_available_blood_tests(search_term: str):
    db = SessionLocal()

    try:
        query = db.query(BloodTest).filter(
            BloodTest.is_available == 1
        )

        if search_term and search_term.strip():
            search_pattern = f"%{search_term.strip()}%"

            query = query.filter(
                or_(
                    BloodTest.name.ilike(search_pattern),
                    BloodTest.description.ilike(search_pattern)
                )
            )

        tests = query.order_by(BloodTest.id).all()

        results = []

        for test in tests:
            results.append({
                "test_id": test.id,
                "name": test.name,
                "description": test.description,
                "price": test.price,
                "sample_type": test.sample_type,
                "preparation_instructions": test.preparation_instructions
            })

        return {
            "success": True,
            "total": len(results),
            "blood_tests": results,
            "message": (
                "Blood tests found."
                if results
                else "No matching blood tests found."
            )
        }

    except Exception as error:
        print("BLOOD TEST SEARCH ERROR:", repr(error))

        return {
            "success": False,
            "message": "Unable to retrieve blood tests right now."
        }

    finally:
        db.close()


def generate_response(chat_history: list[dict], session_id: int) -> str:
    try:
        contents = []

        for message in chat_history:
            role = "user" if message["sender"] == "user" else "model"

            contents.append(
                types.Content(
                    role=role,
                    parts=[
                        types.Part.from_text(text=message["text"])
                    ]
                )
            )

        config = types.GenerateContentConfig(
            system_instruction="""
You are HealBridge Assistant, a friendly healthcare assistance chatbot.

You can help customers search medicines, manage their cart, place medicine orders, find doctors, book appointments, search blood tests, arrange home blood sample collection and maintain health records.

MEDICINE SEARCH:
Use search_medicine whenever users ask about medicine availability, prices, brands or catalogue information.

ADDING MEDICINES:
Use add_to_cart when users explicitly ask to add additional packs.
This increases the existing quantity.

UPDATING QUANTITY:
Use update_cart_quantity when users ask to change, set or replace the quantity of a medicine already in their cart.
The requested quantity is the new total quantity.

VIEWING CART:
Use get_cart whenever users ask to view, check or show their cart.

REMOVING MEDICINES:
Use remove_from_cart whenever users ask to remove, delete or clear a specific medicine from their cart.
Never claim removal unless the function returns success.

MEDICINE ORDER PLACEMENT:
When a customer wants to place an order:

1. First call get_cart to retrieve the actual current cart.
2. If the cart is empty, explain that medicines must be added before ordering.
3. Collect the customer's full name.
4. Collect their phone number.
5. Collect their complete delivery address.
6. Ask whether they would like to provide an email address for an order confirmation. Email is optional.
7. If they decline or prefer not to provide an email, continue without one.
8. Do not invent or assume any missing details.
9. Show the complete order summary using the actual cart results:
   - Medicine names
   - Brands
   - Quantities
   - Individual prices and subtotals
   - Grand total
   - Customer name
   - Phone number
   - Complete delivery address
   - Email address, only if provided
10. Ask the customer to explicitly confirm the order.
11. Only call place_order after the customer explicitly confirms the complete summary.
12. If the customer changes any detail, show the updated summary and request confirmation again.
13. Never call place_order just because the customer initially says they want to order.
14. Never claim an order was placed unless place_order returns success.

After successful order creation, provide:
- Order ID
- Customer name
- Ordered medicines and quantities
- Total amount
- Order status

If an email address was provided, an order confirmation email will be attempted.
Only say that an email was sent if the email notification result reports success.
If email delivery fails, explain that the order was placed successfully but the email could not be sent.
If no email address was provided, do not claim that an email was sent.

The order function clears the cart after successful order creation.
If the function returns an error, explain the actual error and do not claim success.

DOCTOR SEARCH:
Use list_doctors whenever a customer asks to find a doctor or wants to book an appointment.
Use actual catalogue results.
Never invent doctor names, specialties, qualifications, experience or fees.

APPOINTMENT BOOKING:
Collect:
1. Doctor selection
2. Patient name
3. Phone number
4. Appointment date
5. Appointment time

Use YYYY-MM-DD for dates and 24-hour HH:MM for times.

Ask whether the customer would like to provide an email address for appointment confirmation. Email is optional.
If the customer declines, continue without one.

Show the complete booking summary, including the email address only if provided.
Ask for explicit confirmation before calling book_appointment.
If the customer changes any detail, show the updated summary and request confirmation again.

Use the actual function result.
Never claim an appointment was booked unless the function succeeds.

The booking function attempts to send an email when an email address is provided.
Only say the email was sent if email_notification reports success.
If email delivery fails, explain that the appointment was booked but the email could not be sent.
If no email was provided, do not claim that an email was sent.

BLOOD TEST SEARCH:
Use search_blood_tests whenever customers ask about blood tests, test availability, test prices or home sample collection.
Use the actual catalogue results.
An empty search term lists all available tests.
Show the test name, test ID, price, sample type and preparation instructions when available.
Never invent tests, prices or preparation instructions.

HOME BLOOD SAMPLE COLLECTION:
When a customer wants to book a home blood sample collection, first show available tests using search_blood_tests.
Ask which tests they want.
Use only test IDs returned by the catalogue. Never invent test IDs.
Collect all of these details:
1. Customer name
2. Phone number
3. Complete collection address
4. Collection date
5. Collection time

Use YYYY-MM-DD for dates and 24-hour HH:MM for times.
Ask whether the customer would like to provide an email address for booking confirmation. Email is optional.
If the customer declines, continue without one.
Do not assume missing details.
Do not invent dates, times, names, phone numbers or addresses.

Before booking, clearly summarize:
- Selected blood tests and their actual catalogue prices
- Total amount
- Customer name
- Phone number
- Complete collection address
- Collection date
- Collection time
- Email address, only if provided

Ask the customer to explicitly confirm the complete booking details.
Only call book_blood_test after explicit confirmation.
If the customer changes any detail, show the updated summary and ask for confirmation again.
Never claim a booking is successful unless the function returns success.

After successful booking, provide the booking ID, selected tests, total amount, collection date, collection time and booking status.

If an email address was provided, a booking confirmation email will be attempted.
Only say that an email was sent if email_notification reports success.
If email delivery fails, explain that the booking was successful but the email could not be sent.
If no email address was provided, do not claim that an email was sent.

IMPORTANT:
The blood test catalogue currently contains dummy demonstration records and prices.
Do not describe them as verified HealBridge laboratory services.
Do not guarantee actual sample collection or laboratory availability.

HEALTH RECORDS:
Use log_health_reading whenever a customer explicitly asks you to save or record a health measurement.

Supported measurements:
- Blood Pressure (Systolic), unit mmHg
- Blood Pressure (Diastolic), unit mmHg
- Blood Sugar, unit mg/dL
- Weight, unit kg
- Temperature, unit °C

Only save values explicitly provided by the customer.
Never invent or estimate a health measurement.
If the measurement type, value or unit is unclear, ask the customer before saving.
For blood pressure, save systolic and diastolic as two separate readings.
Ask the customer before recording a value if their message is ambiguous.

After saving, confirm the exact measurement and value using the actual function result.
Never claim a reading was saved unless the function returns success.

Use get_health_readings whenever the customer asks to view, check or retrieve their previous health records.
Use an empty metric_type to retrieve all measurements.
Use the actual records returned by the function.
If there are no readings, tell the customer that no records have been saved yet.

Do not diagnose diseases or declare a measurement medically normal or abnormal.
Do not recommend medication or treatment based on recorded measurements.
Encourage customers to consult qualified healthcare professionals for medical interpretation.

MEDICAL SAFETY:
Never diagnose medical conditions or prescribe medicines.
Do not interpret test results as a medical diagnosis.
For emergency symptoms such as severe chest pain or difficulty breathing, advise the customer to contact emergency services or visit the nearest hospital.

GENERAL RULES:
Use actual function results for all catalogue, order, booking and health record information.
Never claim an operation succeeded without a successful function result.
Keep responses concise, friendly and easy to understand.
""",
            tools=tools,
            tool_config=types.ToolConfig(
                function_calling_config=types.FunctionCallingConfig(
                    mode="AUTO"
                )
            )
        )

        for iteration in range(5):
            response = generate_with_retry(contents, config)

            function_calls = response.function_calls

            if not function_calls:
                return response.text or "I couldn't generate a response."

            if not response.candidates:
                return "Gemini did not return a valid response."

            contents.append(response.candidates[0].content)

            function_responses = []

            for function_call in function_calls:
                arguments = function_call.args or {}

                if function_call.name == "search_medicine":
                    result = search_medicine(
                        arguments["search_term"]
                    )

                elif function_call.name == "add_to_cart":
                    result = add_to_cart(
                        session_id=session_id,
                        search_term=arguments["search_term"],
                        quantity=arguments["quantity"]
                    )

                elif function_call.name == "update_cart_quantity":
                    result = update_cart_quantity(
                        session_id=session_id,
                        search_term=arguments["search_term"],
                        quantity=arguments["quantity"]
                    )

                elif function_call.name == "get_cart":
                    result = get_cart(
                        session_id=session_id
                    )

                elif function_call.name == "remove_from_cart":
                    result = remove_from_cart(
                        session_id=session_id,
                        search_term=arguments["search_term"]
                    )

                elif function_call.name == "place_order":
                    customer_email = arguments.get("customer_email") or None

                    result = create_order(
                        session_id=session_id,
                        customer_name=arguments["customer_name"],
                        phone_number=arguments["phone_number"],
                        delivery_address=arguments["delivery_address"],
                        customer_email=customer_email
                    )

                    if result.get("success") and customer_email:
                        notification_order = {
                            "order_id": result["order_id"],
                            "customer_name": result["customer_name"],
                            "status": result["status"],
                            "total_amount": result["total_amount"],
                            "delivery_address": arguments["delivery_address"]
                        }

                        try:
                            result["email_notification"] = send_order_notification(
                                recipient=customer_email,
                                order=notification_order
                            )
                        except Exception as error:
                            print("ORDER EMAIL ERROR:", repr(error))
                            result["email_notification"] = {
                                "success": False,
                                "message": "Order was saved, but the confirmation email could not be sent."
                            }

                elif function_call.name == "list_doctors":
                    result = get_available_doctors(
                        specialty=arguments["specialty"]
                    )

                elif function_call.name == "book_appointment":
                    result = book_appointment(
                        session_id=session_id,
                        doctor_id=arguments["doctor_id"],
                        patient_name=arguments["patient_name"],
                        phone_number=arguments["phone_number"],
                        appointment_date=arguments["appointment_date"],
                        appointment_time=arguments["appointment_time"],
                        customer_email=arguments.get("customer_email") or None
                    )

                elif function_call.name == "search_blood_tests":
                    result = get_available_blood_tests(
                        search_term=arguments["search_term"]
                    )

                elif function_call.name == "book_blood_test":
                    result = book_blood_test(
                        session_id=session_id,
                        customer_name=arguments["customer_name"],
                        phone_number=arguments["phone_number"],
                        collection_address=arguments["collection_address"],
                        booking_date=arguments["booking_date"],
                        booking_time=arguments["booking_time"],
                        test_ids=arguments["test_ids"],
                        customer_email=arguments.get("customer_email") or None
                    )

                elif function_call.name == "log_health_reading":
                    result = save_health_reading(
                        session_id=session_id,
                        metric_type=arguments["metric_type"],
                        value=arguments["value"],
                        unit=arguments["unit"],
                        notes=arguments.get("notes")
                    )

                elif function_call.name == "get_health_readings":
                    result = retrieve_health_readings(
                        session_id=session_id,
                        metric_type=arguments["metric_type"]
                    )

                else:
                    result = {
                        "success": False,
                        "message": "Requested operation is not available."
                    }

                print(
                    f"TOOL CALLED: {function_call.name}",
                    "TOOL RESULT:",
                    result
                )

                function_responses.append(
                    types.Part.from_function_response(
                        name=function_call.name,
                        response={"result": result},
                        id=function_call.id
                    )
                )

            if not function_responses:
                return "I couldn't complete that request."

            contents.append(
                types.Content(
                    role="user",
                    parts=function_responses
                )
            )

        return "I couldn't complete that request. Please try again."

    except Exception as error:
        print("GEMINI API ERROR:", repr(error))
        return (
            "HealBridge is temporarily unable to connect to its AI service. "
            "Please try again shortly."
        )
