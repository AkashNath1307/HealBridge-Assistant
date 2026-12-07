
from backend.database import Base, engine, SessionLocal
from backend.medicine_models import Medicine

Base.metadata.create_all(bind=engine)

medicines = [
    {
        "name": "Paracetamol 500mg",
        "brand": "Dolo",
        "category": "Pain Relief",
        "description": "Used for temporary relief of pain and fever.",
        "price": 25.0,
        "stock": 100,
        "requires_prescription": False
    },
    {
        "name": "Cetirizine 10mg",
        "brand": "Cetzine",
        "category": "Antihistamine",
        "description": "Used for relief of allergy symptoms.",
        "price": 18.0,
        "stock": 80,
        "requires_prescription": False
    },
    {
        "name": "Vitamin C 500mg",
        "brand": "Limcee",
        "category": "Vitamins",
        "description": "Vitamin C supplement.",
        "price": 22.0,
        "stock": 60,
        "requires_prescription": False
    },
    {
        "name": "Omeprazole 20mg",
        "brand": "Omez",
        "category": "Acidity",
        "description": "Used to reduce stomach acid.",
        "price": 45.0,
        "stock": 50,
        "requires_prescription": True
    },
    {
        "name": "Amoxicillin 500mg",
        "brand": "Mox",
        "category": "Antibiotic",
        "description": "Prescription antibiotic.",
        "price": 85.0,
        "stock": 40,
        "requires_prescription": True
    }
]

db = SessionLocal()

try:
    if db.query(Medicine).count() == 0:
        for medicine in medicines:
            db.add(Medicine(**medicine))

        db.commit()
        print("Medicine catalogue created successfully.")
    else:
        print("Medicine catalogue already contains records.")

finally:
    db.close()
