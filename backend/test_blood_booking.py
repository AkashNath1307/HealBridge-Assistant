
from backend.database import SessionLocal
from backend.models import ChatSession
from backend.blood_test_tools import book_blood_test

db = SessionLocal()

session = db.query(ChatSession).first()

if session is None:
    session = ChatSession(title="Blood Test Booking Test")
    db.add(session)
    db.commit()
    db.refresh(session)

session_id = session.id

db.close()

result = book_blood_test(
    session_id=session_id,
    customer_name="Demo Patient",
    phone_number="9876543210",
    collection_address="Demo Address, Gangtok, Sikkim",
    booking_date="2026-12-12",
    booking_time="09:00",
    test_ids=[1, 2]
)

print(result)
