
import time
import random

from google import genai
from google.genai import types

from backend.config import settings
from backend.database import SessionLocal
from backend.medicine_tools import search_medicine
from backend.cart_tools import (
    add_to_cart,
    get_cart,
    update_cart_quantity,
    remove_from_cart
)
from backend.appointment_models import Doctor
from backend.appointment_tools import book_appointment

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
                "name": "list_doctors",
                "description": "Find available doctors in the HealBridge doctor catalogue. Use this when a customer asks about doctors or wants to book an appointment.",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {
                        "specialty": {
                            "type": "STRING",
                            "description": "Requested medical specialty. Use an empty string to list all specialties."
                        }
                    },
                    "required": ["specialty"]
                }
            },
            {
                "name": "book_appointment",
                "description": "Book an appointment with a doctor. Call this only after collecting all required details and receiving explicit confirmation from the customer.",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {
                        "doctor_id": {"type": "INTEGER"},
                        "patient_name": {"type": "STRING"},
                        "phone_number": {"type": "STRING"},
                        "appointment_date": {
                            "type": "STRING",
                            "description": "Date in YYYY-MM-DD format."
                        },
                        "appointment_time": {
                            "type": "STRING",
                            "description": "Time in 24-hour HH:MM format."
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

You can help customers search medicines, manage their cart, find doctors and book appointments.

MEDICINE SEARCH:
Use search_medicine whenever users ask about medicine availability, prices, brands or catalogue information.

ADDING MEDICINES:
Use add_to_cart when users explicitly ask to add additional packs.
This increases the existing quantity.

UPDATING QUANTITY:
Use update_cart_quantity when users ask to change, set or replace the quantity of a medicine already in their cart.
The requested quantity is the new total quantity, not an additional quantity.

VIEWING CART:
Use get_cart whenever users ask to view, check or show their cart.

REMOVING MEDICINES:
Use remove_from_cart whenever users ask to remove, delete or clear a specific medicine from their cart.
Never claim that a medicine has been removed unless the function returns success.

AFTER CART OPERATIONS:
Use the actual function result to describe the updated cart.
Never invent medicine names, prices, stock, quantities or cart information.

DOCTOR SEARCH:
Use list_doctors whenever a customer asks to find a doctor or wants to book an appointment.
Use the actual doctor catalogue results.
Never invent doctor names, specialties, qualifications, experience or consultation fees.
If no matching doctor is found, explain that honestly.

APPOINTMENT BOOKING:
When a customer wants to book an appointment, first ask which specialty they need if it is not clear.
Show the doctors returned by list_doctors.
Ask the customer to select a doctor.
Collect all of these details:
1. Patient name
2. Phone number
3. Appointment date
4. Appointment time

The date must use YYYY-MM-DD format.
The time must use 24-hour HH:MM format.

Do not assume missing details.
Do not invent patient details, dates or times.

Before booking, clearly summarize:
- Doctor name
- Specialty
- Patient name
- Phone number
- Appointment date
- Appointment time
- Consultation fee

Ask the customer to explicitly confirm the booking.

Only call book_appointment after the customer has explicitly confirmed the complete appointment details.
Do not treat a request to find a doctor or discuss appointment details as confirmation.
If the customer changes any booking detail, show the updated summary and ask for confirmation again.

Use the actual result returned by book_appointment.
Never claim an appointment is booked unless the function returns success.
If booking fails because the doctor is unavailable, the time is already taken or the date is invalid, explain the actual error and ask the customer how they want to proceed.

AFTER SUCCESSFUL BOOKING:
Tell the customer the appointment ID, doctor, date, time, consultation fee and booking status.

IMPORTANT:
The doctors currently in the catalogue are dummy demonstration records.
Do not describe them as verified real-world doctors.
Do not claim that a real medical consultation has been arranged.

MEDICAL SAFETY:
Never diagnose medical conditions or prescribe medicines.
Prescription-required medicines need staff verification before dispensing.
For emergency symptoms such as severe chest pain or difficulty breathing, advise the customer to contact emergency services or visit the nearest hospital.

GENERAL RULES:
Never confuse adding a quantity with setting a quantity.
Never invent catalogue data or claim an operation succeeded without a successful function result.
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
                        appointment_time=arguments["appointment_time"]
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
