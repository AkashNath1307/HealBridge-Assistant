
from backend.database import Base, engine
from backend.models import ChatSession, ChatMessage
from backend.medicine_models import Medicine
from backend.cart_models import CartItem
from backend.order_models import Order, OrderItem
from backend.appointment_models import Doctor, Appointment
from backend.blood_test_models import BloodTest, BloodTestBooking, BloodTestBookingItem
from backend.health_models import HealthReading

Base.metadata.create_all(bind=engine)

print("All database tables created successfully.")
