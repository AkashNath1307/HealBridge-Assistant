
from backend.database import SessionLocal
from backend.models import ChatSession
from backend.medicine_models import Medicine
from backend.cart_models import CartItem
from backend.order_models import Order, OrderItem


def create_order(
    session_id: int,
    customer_name: str,
    phone_number: str,
    delivery_address: str,
    customer_email: str = None
):
    customer_name = customer_name.strip()
    phone_number = phone_number.strip()
    delivery_address = delivery_address.strip()
    customer_email = customer_email.strip() if customer_email else None

    if not customer_name or not phone_number or not delivery_address:
        return {
            "success": False,
            "message": "Name, phone number and delivery address are required."
        }

    if len(phone_number) < 10 or len(phone_number) > 15:
        return {
            "success": False,
            "message": "Please provide a valid phone number."
        }

    if customer_email and ("@" not in customer_email or "." not in customer_email.split("@")[-1]):
        return {
            "success": False,
            "message": "Please provide a valid email address."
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

        cart_items = db.query(CartItem).filter(
            CartItem.session_id == session_id
        ).all()

        if not cart_items:
            return {
                "success": False,
                "message": "Your cart is empty."
            }

        total_amount = 0
        order_items = []

        for cart_item in cart_items:
            medicine = db.query(Medicine).filter(
                Medicine.id == cart_item.medicine_id
            ).first()

            if medicine is None:
                return {
                    "success": False,
                    "message": "A medicine in your cart is no longer available."
                }

            if cart_item.quantity > medicine.stock:
                return {
                    "success": False,
                    "message": f"Only {medicine.stock} units of {medicine.brand} are currently available."
                }

            subtotal = round(medicine.price * cart_item.quantity, 2)
            total_amount += subtotal

            order_items.append({
                "medicine_id": medicine.id,
                "medicine_name": medicine.name,
                "brand": medicine.brand,
                "quantity": cart_item.quantity,
                "unit_price": medicine.price,
                "subtotal": subtotal
            })

        order = Order(
            session_id=session_id,
            customer_name=customer_name,
            phone_number=phone_number,
            customer_email=customer_email,
            delivery_address=delivery_address,
            total_amount=round(total_amount, 2),
            status="Pending"
        )

        db.add(order)
        db.flush()

        for item in order_items:
            db.add(
                OrderItem(
                    order_id=order.id,
                    medicine_id=item["medicine_id"],
                    medicine_name=item["medicine_name"],
                    brand=item["brand"],
                    quantity=item["quantity"],
                    unit_price=item["unit_price"],
                    subtotal=item["subtotal"]
                )
            )

        db.query(CartItem).filter(
            CartItem.session_id == session_id
        ).delete(synchronize_session=False)

        db.commit()

        return {
            "success": True,
            "message": "Order created successfully.",
            "order_id": order.id,
            "status": "Pending",
            "customer_name": customer_name,
            "customer_email": customer_email,
            "total_amount": round(total_amount, 2),
            "items": order_items
        }

    except Exception as error:
        db.rollback()
        print("ORDER CREATION ERROR:", repr(error))
        return {
            "success": False,
            "message": "Unable to create your order."
        }

    finally:
        db.close()


def cancel_order(order_id: int, session_id: int):
    db = SessionLocal()

    try:
        order = db.query(Order).filter(
            Order.id == order_id,
            Order.session_id == session_id
        ).first()

        if order is None:
            return {
                "success": False,
                "message": "Order not found for this chat session."
            }

        if order.status != "Pending":
            return {
                "success": False,
                "message": f"This order cannot be cancelled because its status is {order.status}."
            }

        order.status = "Cancelled"
        db.commit()

        return {
            "success": True,
            "message": "Order cancelled successfully.",
            "order_id": order.id,
            "status": order.status
        }

    except Exception as error:
        db.rollback()
        print("ORDER CANCELLATION ERROR:", repr(error))
        return {
            "success": False,
            "message": "Unable to cancel your order."
        }

    finally:
        db.close()
