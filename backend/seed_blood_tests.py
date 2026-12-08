
from backend.database import SessionLocal
from backend.blood_test_models import BloodTest


blood_tests = [
    {
        "name": "Complete Blood Count (CBC)",
        "description": "Measures red blood cells, white blood cells, haemoglobin and platelets.",
        "price": 350,
        "sample_type": "Blood",
        "preparation_instructions": "No fasting required."
    },
    {
        "name": "Blood Glucose (Fasting)",
        "description": "Measures blood glucose after fasting.",
        "price": 120,
        "sample_type": "Blood",
        "preparation_instructions": "Fast for 8 to 10 hours before sample collection."
    },
    {
        "name": "Lipid Profile",
        "description": "Measures cholesterol and triglyceride levels.",
        "price": 500,
        "sample_type": "Blood",
        "preparation_instructions": "Follow the laboratory's fasting instructions, if required."
    },
    {
        "name": "Thyroid Profile (T3, T4, TSH)",
        "description": "Measures thyroid hormone levels.",
        "price": 450,
        "sample_type": "Blood",
        "preparation_instructions": "Usually no fasting required. Follow your doctor's instructions."
    },
    {
        "name": "Liver Function Test (LFT)",
        "description": "Measures enzymes and proteins related to liver function.",
        "price": 600,
        "sample_type": "Blood",
        "preparation_instructions": "Follow the laboratory's preparation instructions."
    },
    {
        "name": "Kidney Function Test (KFT)",
        "description": "Measures markers related to kidney function.",
        "price": 550,
        "sample_type": "Blood",
        "preparation_instructions": "Follow the laboratory's preparation instructions."
    },
    {
        "name": "Vitamin D Test",
        "description": "Measures vitamin D levels in the blood.",
        "price": 800,
        "sample_type": "Blood",
        "preparation_instructions": "No fasting usually required."
    },
    {
        "name": "HbA1c Test",
        "description": "Measures average blood glucose over approximately three months.",
        "price": 400,
        "sample_type": "Blood",
        "preparation_instructions": "No fasting required."
    }
]


def seed_blood_tests():
    db = SessionLocal()

    try:
        for test in blood_tests:
            existing_test = db.query(BloodTest).filter(
                BloodTest.name == test["name"]
            ).first()

            if not existing_test:
                db.add(BloodTest(**test))

        db.commit()

        total = db.query(BloodTest).count()

        print(f"Blood test catalogue seeded successfully. Total tests: {total}")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    seed_blood_tests()
