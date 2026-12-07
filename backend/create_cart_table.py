
from backend.database import Base, engine
from backend.models import ChatSession, ChatMessage
from backend.medicine_models import Medicine
from backend.cart_models import CartItem

Base.metadata.create_all(bind=engine)

print("Cart database table created successfully.")
