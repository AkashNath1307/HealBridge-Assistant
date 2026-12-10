from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from backend.database import Base, engine, SessionLocal
from backend.models import ChatSession, ChatMessage
from backend.medicine_models import Medicine
from backend.cart_models import CartItem
from backend.order_models import Order, OrderItem
from backend.appointment_models import Doctor, Appointment
from backend.blood_test_models import BloodTest, BloodTestBooking, BloodTestBookingItem
from backend.blood_test_routes import router as blood_test_router
from backend.health_routes import router as health_router
from backend.blood_test_tools import (
    book_blood_test,
    cancel_blood_test_booking
)
from backend.cart_tools import (
    get_cart,
    update_cart_quantity,
    remove_from_cart
)
from backend.order_tools import create_order, cancel_order
from backend.notification_service import send_order_notification
from backend.appointment_tools import (
    book_appointment,
    cancel_appointment,
    reschedule_appointment
)
from backend.gemini_service import generate_response

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="HealBridge Assistant",
    description="Multimodal Agentic AI System for Healthcare Assistance and Monitoring",
    version="1.0.0",
    openapi_tags=[
        {"name": "System", "description": "API status and system health."},
        {"name": "Medicines", "description": "Search and retrieve medicines from the catalogue."},
        {"name": "Doctors", "description": "Retrieve available doctors and their details."},
        {"name": "Cart", "description": "Manage medicine cart items and quantities."},
        {"name": "Orders", "description": "Place, retrieve and cancel medicine orders."},
        {"name": "Appointments", "description": "Book, retrieve, cancel and reschedule doctor appointments."},
        {"name": "Blood Tests", "description": "Browse blood tests and manage home sample collection bookings."},
        {"name": "Health Records", "description": "Record and retrieve personal health measurements."},
        {"name": "Chat & Sessions", "description": "Manage AI chatbot conversations and chat history."}
    ]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(blood_test_router)
app.include_router(health_router)


class ChatMessageInput(BaseModel):
    sender: str
    text: str


class ChatRequest(BaseModel):
    history: list[ChatMessageInput]
    session_id: int | None = None


class CartQuantityUpdate(BaseModel):
    search_term: str
    quantity: int


class OrderRequest(BaseModel):
    customer_name: str
    phone_number: str
    delivery_address: str
    customer_email: str | None = None


class AppointmentRequest(BaseModel):
    doctor_id: int
    patient_name: str
    phone_number: str
    appointment_date: str
    appointment_time: str
    customer_email: str | None = None


class AppointmentRescheduleRequest(BaseModel):
    new_date: str
    new_time: str


class BloodTestBookingRequest(BaseModel):
    customer_name: str
    phone_number: str
    collection_address: str
    booking_date: str
    booking_time: str
    test_ids: list[int]
    customer_email: str | None = None


@app.get("/", tags=["System"])
def home():
    return {
        "message": "Welcome to HealBridge Assistant API",
        "status": "running"
    }


@app.get("/health", tags=["System"])
def health_check():
    return {"status": "healthy"}


@app.get("/medicines", tags=["Medicines"])
def search_medicines(q: str | None = None):
    db = SessionLocal()

    try:
        query = db.query(Medicine)

        if q:
            search_term = f"%{q}%"
            query = query.filter(
                (Medicine.name.ilike(search_term)) |
                (Medicine.brand.ilike(search_term))
            )

        medicines = query.order_by(Medicine.name.asc()).all()

        return [
            {
                "id": medicine.id,
                "name": medicine.name,
                "brand": medicine.brand,
                "category": medicine.category,
                "description": medicine.description,
                "price": medicine.price,
                "stock": medicine.stock,
                "requires_prescription": medicine.requires_prescription
            }
            for medicine in medicines
        ]

    finally:
        db.close()


@app.get("/doctors", tags=["Doctors"])
def get_doctors(specialty: str | None = None):
    db = SessionLocal()

    try:
        query = db.query(Doctor).filter(
            Doctor.is_available == 1
        )

        if specialty:
            query = query.filter(
                Doctor.specialty.ilike(f"%{specialty}%")
            )

        doctors = query.order_by(Doctor.name.asc()).all()

        return [
            {
                "id": doctor.id,
                "name": doctor.name,
                "specialty": doctor.specialty,
                "qualification": doctor.qualification,
                "consultation_fee": doctor.consultation_fee,
                "experience_years": doctor.experience_years
            }
            for doctor in doctors
        ]

    finally:
        db.close()


@app.get("/cart/{session_id}", tags=["Cart"])
def retrieve_cart(session_id: int):
    result = get_cart(session_id)

    if not result["success"]:
        if result["message"] == "Chat session not found.":
            raise HTTPException(status_code=404, detail=result["message"])

        raise HTTPException(status_code=500, detail=result["message"])

    return result


@app.put("/cart/{session_id}", tags=["Cart"])
def change_cart_quantity(session_id: int, request: CartQuantityUpdate):
    result = update_cart_quantity(
        session_id=session_id,
        search_term=request.search_term,
        quantity=request.quantity
    )

    if not result["success"]:
        status_code = 404 if result["message"] in [
            "Chat session not found.",
            "Medicine is not in this cart.",
            "Medicine not found in the catalogue."
        ] else 400

        raise HTTPException(
            status_code=status_code,
            detail=result
        )

    return result


@app.delete("/cart/{session_id}/{search_term}", tags=["Cart"])
def delete_cart_item(session_id: int, search_term: str):
    result = remove_from_cart(
        session_id=session_id,
        search_term=search_term
    )

    if not result["success"]:
        status_code = 404 if result["message"] in [
            "Chat session not found.",
            "Medicine is not in the cart.",
            "Medicine not found in the catalogue."
        ] else 400

        raise HTTPException(
            status_code=status_code,
            detail=result
        )

    return result


@app.post("/orders/{session_id}", tags=["Orders"])
def place_order(session_id: int, request: OrderRequest):
    result = create_order(
        session_id=session_id,
        customer_name=request.customer_name,
        phone_number=request.phone_number,
        delivery_address=request.delivery_address,
        customer_email=request.customer_email
    )

    if not result["success"]:
        status_code = 404 if result["message"] == "Chat session not found." else 400
        raise HTTPException(
            status_code=status_code,
            detail=result
        )

    customer_email = result.get("customer_email")

    if customer_email:
        notification_order = {
            "order_id": result["order_id"],
            "customer_name": result["customer_name"],
            "status": result["status"],
            "total_amount": result["total_amount"],
            "delivery_address": request.delivery_address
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

    return result


@app.get("/orders", tags=["Orders"])
def get_orders(session_id: int | None = None):
    db = SessionLocal()

    try:
        query = db.query(Order)

        if session_id is not None:
            session = db.query(ChatSession).filter(
                ChatSession.id == session_id
            ).first()

            if session is None:
                raise HTTPException(
                    status_code=404,
                    detail="Chat session not found."
                )

            query = query.filter(Order.session_id == session_id)

        orders = query.order_by(
            Order.created_at.desc()
        ).all()

        return [
            {
                "id": order.id,
                "session_id": order.session_id,
                "customer_name": order.customer_name,
                "phone_number": order.phone_number,
                "delivery_address": order.delivery_address,
                "total_amount": order.total_amount,
                "status": order.status,
                "created_at": order.created_at,
                "items": [
                    {
                        "medicine_id": item.medicine_id,
                        "medicine_name": item.medicine_name,
                        "brand": item.brand,
                        "quantity": item.quantity,
                        "unit_price": item.unit_price,
                        "subtotal": item.subtotal
                    }
                    for item in order.items
                ]
            }
            for order in orders
        ]

    finally:
        db.close()


@app.delete("/orders/{order_id}", tags=["Orders"])
def delete_order(order_id: int, session_id: int):
    result = cancel_order(
        order_id=order_id,
        session_id=session_id
    )

    if not result["success"]:
        status_code = 404 if result["message"] == "Order not found for this chat session." else 400

        raise HTTPException(
            status_code=status_code,
            detail=result
        )

    return result


@app.post("/appointments/{session_id}", tags=["Appointments"])
def create_appointment(
    session_id: int,
    request: AppointmentRequest
):
    result = book_appointment(
        session_id=session_id,
        doctor_id=request.doctor_id,
        patient_name=request.patient_name,
        phone_number=request.phone_number,
        appointment_date=request.appointment_date,
        appointment_time=request.appointment_time,
        customer_email=request.customer_email
    )

    if not result["success"]:
        status_code = 404 if result["message"] in [
            "Chat session not found.",
            "Selected doctor is not available."
        ] else 400

        raise HTTPException(
            status_code=status_code,
            detail=result
        )

    return result


@app.get("/appointments", tags=["Appointments"])
def get_appointments():
    db = SessionLocal()

    try:
        appointments = db.query(Appointment).order_by(
            Appointment.appointment_date.asc(),
            Appointment.appointment_time.asc()
        ).all()

        return [
            {
                "id": appointment.id,
                "session_id": appointment.session_id,
                "patient_name": appointment.patient_name,
                "phone_number": appointment.phone_number,
                "doctor_id": appointment.doctor_id,
                "doctor_name": appointment.doctor.name,
                "specialty": appointment.doctor.specialty,
                "qualification": appointment.doctor.qualification,
                "appointment_date": appointment.appointment_date,
                "appointment_time": appointment.appointment_time,
                "consultation_fee": appointment.consultation_fee,
                "status": appointment.status,
                "created_at": appointment.created_at
            }
            for appointment in appointments
        ]

    finally:
        db.close()


@app.get("/appointments/{appointment_id}", tags=["Appointments"])
def get_appointment(appointment_id: int):
    db = SessionLocal()

    try:
        appointment = db.query(Appointment).filter(
            Appointment.id == appointment_id
        ).first()

        if appointment is None:
            raise HTTPException(
                status_code=404,
                detail="Appointment not found."
            )

        return {
            "id": appointment.id,
            "session_id": appointment.session_id,
            "patient_name": appointment.patient_name,
            "phone_number": appointment.phone_number,
            "doctor_id": appointment.doctor_id,
            "doctor_name": appointment.doctor.name,
            "specialty": appointment.doctor.specialty,
            "qualification": appointment.doctor.qualification,
            "appointment_date": appointment.appointment_date,
            "appointment_time": appointment.appointment_time,
            "consultation_fee": appointment.consultation_fee,
            "status": appointment.status,
            "created_at": appointment.created_at
        }

    finally:
        db.close()


@app.put("/appointments/{appointment_id}/reschedule", tags=["Appointments"])
def reschedule_existing_appointment(
    appointment_id: int,
    request: AppointmentRescheduleRequest
):
    result = reschedule_appointment(
        appointment_id=appointment_id,
        new_date=request.new_date,
        new_time=request.new_time
    )

    if not result["success"]:
        status_code = 404 if result["message"] == "Appointment not found." else 400

        raise HTTPException(
            status_code=status_code,
            detail=result
        )

    return result


@app.delete("/appointments/{appointment_id}", tags=["Appointments"])
def delete_appointment(appointment_id: int):
    result = cancel_appointment(appointment_id)

    if not result["success"]:
        status_code = 404 if result["message"] == "Appointment not found." else 400

        raise HTTPException(
            status_code=status_code,
            detail=result
        )

    return result


@app.post("/blood-tests/book/{session_id}", tags=["Blood Tests"])
def create_blood_test_booking(
    session_id: int,
    request: BloodTestBookingRequest
):
    result = book_blood_test(
        session_id=session_id,
        customer_name=request.customer_name,
        phone_number=request.phone_number,
        collection_address=request.collection_address,
        booking_date=request.booking_date,
        booking_time=request.booking_time,
        test_ids=request.test_ids,
        customer_email=request.customer_email
    )

    if not result["success"]:
        status_code = 404 if result["message"] == "Chat session not found." else 400

        raise HTTPException(
            status_code=status_code,
            detail=result
        )

    return result


@app.delete("/blood-tests/bookings/{booking_id}", tags=["Blood Tests"])
def delete_blood_test_booking(booking_id: int):
    result = cancel_blood_test_booking(booking_id)

    if not result["success"]:
        status_code = 404 if result["message"] == "Blood test booking not found." else 400

        raise HTTPException(
            status_code=status_code,
            detail=result
        )

    return result


@app.post("/chat", tags=["Chat & Sessions"])
def chat(request: ChatRequest):
    if not request.history:
        raise HTTPException(status_code=400, detail="Chat history is empty")

    history = [message.model_dump() for message in request.history]

    if history[-1]["sender"] != "user":
        raise HTTPException(status_code=400, detail="Latest message must be from the user")

    db = SessionLocal()

    try:
        if request.session_id is None:
            session = ChatSession(title=history[-1]["text"][:200])
            db.add(session)
            db.commit()
            db.refresh(session)
        else:
            session = db.query(ChatSession).filter(
                ChatSession.id == request.session_id
            ).first()

            if session is None:
                raise HTTPException(status_code=404, detail="Chat session not found")

        db.add(ChatMessage(
            session_id=session.id,
            sender="user",
            text=history[-1]["text"]
        ))
        db.commit()

        reply = generate_response(history, session.id)

        db.add(ChatMessage(
            session_id=session.id,
            sender="assistant",
            text=reply
        ))
        db.commit()

        return {
            "session_id": session.id,
            "reply": reply
        }

    finally:
        db.close()


@app.get("/chats", tags=["Chat & Sessions"])
def get_chats():
    db = SessionLocal()

    try:
        sessions = db.query(ChatSession).order_by(
            ChatSession.created_at.desc()
        ).all()

        return [
            {
                "id": session.id,
                "title": session.title,
                "created_at": session.created_at
            }
            for session in sessions
        ]

    finally:
        db.close()


@app.get("/chats/{session_id}", tags=["Chat & Sessions"])
def get_chat(session_id: int):
    db = SessionLocal()

    try:
        session = db.query(ChatSession).filter(
            ChatSession.id == session_id
        ).first()

        if session is None:
            raise HTTPException(status_code=404, detail="Conversation not found")

        messages = db.query(ChatMessage).filter(
            ChatMessage.session_id == session_id
        ).order_by(ChatMessage.id.asc()).all()

        return {
            "id": session.id,
            "title": session.title,
            "messages": [
                {
                    "id": message.id,
                    "sender": message.sender,
                    "text": message.text,
                    "created_at": message.created_at
                }
                for message in messages
            ]
        }

    finally:
        db.close()


@app.delete("/chats/{session_id}", tags=["Chat & Sessions"])
def delete_chat(session_id: int):
    db = SessionLocal()

    try:
        session = db.query(ChatSession).filter(
            ChatSession.id == session_id
        ).first()

        if session is None:
            raise HTTPException(status_code=404, detail="Conversation not found")

        db.delete(session)
        db.commit()

        return {
            "message": "Conversation deleted successfully"
        }

    finally:
        db.close()