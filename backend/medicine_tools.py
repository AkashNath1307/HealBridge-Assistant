
import re

from sqlalchemy import and_, or_

from backend.database import SessionLocal
from backend.medicine_models import Medicine


def search_medicine(search_term: str):
    db = SessionLocal()

    try:
        tokens = re.findall(r"[a-z0-9]+", search_term.lower())

        if not tokens:
            return []

        conditions = []

        for token in tokens:
            pattern = f"%{token}%"

            conditions.append(
                or_(
                    Medicine.name.ilike(pattern),
                    Medicine.brand.ilike(pattern)
                )
            )

        medicines = db.query(Medicine).filter(
            and_(*conditions)
        ).all()

        results = []

        for medicine in medicines:
            results.append({
                "id": medicine.id,
                "name": medicine.name,
                "brand": medicine.brand,
                "category": medicine.category,
                "description": medicine.description,
                "price": medicine.price,
                "stock": medicine.stock,
                "requires_prescription": medicine.requires_prescription
            })

        return results

    finally:
        db.close()
