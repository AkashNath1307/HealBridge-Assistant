
import re

from sqlalchemy import and_, or_

from backend.database import SessionLocal, Base, engine
from backend.models import ChatSession, ChatMessage
from backend.medicine_models import Medicine
from backend.cart_models import CartItem

Base.metadata.create_all(bind=engine)


def find_medicine(db, search_term):
    tokens = re.findall(r"[a-z0-9]+", search_term.lower())

    if not tokens:
        return None, {"success": False, "message": "Please provide a medicine name."}

    conditions = []

    for token in tokens:
        pattern = f"%{token}%"
        conditions.append(
            or_(
                Medicine.name.ilike(pattern),
                Medicine.brand.ilike(pattern)
            )
        )

    medicines = db.query(Medicine).filter(and_(*conditions)).all()

    if not medicines:
        return None, {"success": False, "message": "Medicine not found in the catalogue."}

    if len(medicines) > 1:
        return None, {
            "success": False,
            "message": "Multiple medicines matched. Please specify the medicine.",
            "matches": [
                {"id": medicine.id, "name": medicine.name, "brand": medicine.brand}
                for medicine in medicines
            ]
        }

    return medicines[0], None


def add_to_cart(session_id: int, search_term: str, quantity: int):
    if quantity <= 0:
        return {"success": False, "message": "Quantity must be greater than zero."}

    db = SessionLocal()

    try:
        session = db.query(ChatSession).filter(
            ChatSession.id == session_id
        ).first()

        if session is None:
            return {"success": False, "message": "Chat session not found."}

        medicine, error = find_medicine(db, search_term)

        if error:
            return error

        cart_item = db.query(CartItem).filter(
            CartItem.session_id == session_id,
            CartItem.medicine_id == medicine.id
        ).first()

        current_quantity = cart_item.quantity if cart_item else 0
        new_quantity = current_quantity + quantity

        if new_quantity > medicine.stock:
            return {
                "success": False,
                "message": f"Only {medicine.stock} units are currently in stock."
            }

        if cart_item:
            cart_item.quantity = new_quantity
        else:
            db.add(
                CartItem(
                    session_id=session_id,
                    medicine_id=medicine.id,
                    quantity=quantity
                )
            )

        db.commit()

        return {
            "success": True,
            "message": "Medicine added to cart successfully.",
            "medicine": medicine.name,
            "brand": medicine.brand,
            "quantity": new_quantity,
            "unit_price": medicine.price,
            "total_price": round(medicine.price * new_quantity, 2)
        }

    except Exception as error:
        db.rollback()
        print("CART ERROR:", repr(error))
        return {"success": False, "message": "Unable to add medicine to cart."}

    finally:
        db.close()


def get_cart(session_id: int):
    db = SessionLocal()

    try:
        session = db.query(ChatSession).filter(
            ChatSession.id == session_id
        ).first()

        if session is None:
            return {"success": False, "message": "Chat session not found."}

        cart_items = db.query(CartItem).filter(
            CartItem.session_id == session_id
        ).all()

        items = []
        grand_total = 0

        for item in cart_items:
            subtotal = round(item.medicine.price * item.quantity, 2)
            grand_total += subtotal

            items.append({
                "medicine": item.medicine.name,
                "brand": item.medicine.brand,
                "quantity": item.quantity,
                "unit_price": item.medicine.price,
                "subtotal": subtotal
            })

        return {
            "success": True,
            "items": items,
            "total_items": sum(item["quantity"] for item in items),
            "grand_total": round(grand_total, 2)
        }

    except Exception as error:
        print("GET CART ERROR:", repr(error))
        return {"success": False, "message": "Unable to retrieve cart."}

    finally:
        db.close()


def update_cart_quantity(session_id: int, search_term: str, quantity: int):
    if quantity <= 0:
        return {"success": False, "message": "Quantity must be greater than zero."}

    db = SessionLocal()

    try:
        session = db.query(ChatSession).filter(
            ChatSession.id == session_id
        ).first()

        if session is None:
            return {"success": False, "message": "Chat session not found."}

        medicine, error = find_medicine(db, search_term)

        if error:
            return error

        cart_item = db.query(CartItem).filter(
            CartItem.session_id == session_id,
            CartItem.medicine_id == medicine.id
        ).first()

        if cart_item is None:
            return {"success": False, "message": "Medicine is not in this cart."}

        if quantity > medicine.stock:
            return {
                "success": False,
                "message": f"Only {medicine.stock} units are currently in stock."
            }

        cart_item.quantity = quantity
        db.commit()

        return {
            "success": True,
            "message": "Cart quantity updated successfully.",
            "cart": get_cart(session_id)
        }

    except Exception as error:
        db.rollback()
        print("UPDATE CART ERROR:", repr(error))
        return {"success": False, "message": "Unable to update cart quantity."}

    finally:
        db.close()


def remove_from_cart(session_id: int, search_term: str):
    db = SessionLocal()

    try:
        session = db.query(ChatSession).filter(
            ChatSession.id == session_id
        ).first()

        if session is None:
            return {"success": False, "message": "Chat session not found."}

        medicine, error = find_medicine(db, search_term)

        if error:
            return error

        cart_item = db.query(CartItem).filter(
            CartItem.session_id == session_id,
            CartItem.medicine_id == medicine.id
        ).first()

        if cart_item is None:
            return {"success": False, "message": "Medicine is not in this cart."}

        db.delete(cart_item)
        db.commit()

        return {
            "success": True,
            "message": "Medicine removed from cart successfully.",
            "cart": get_cart(session_id)
        }

    except Exception as error:
        db.rollback()
        print("REMOVE CART ERROR:", repr(error))
        return {"success": False, "message": "Unable to remove medicine from cart."}

    finally:
        db.close()
