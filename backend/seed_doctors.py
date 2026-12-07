
from backend.database import SessionLocal
from backend.appointment_models import Doctor


doctors = [
    {
        "name": "Dr. Ananya Sharma",
        "specialty": "General Physician",
        "qualification": "MBBS, MD",
        "consultation_fee": 500,
        "experience_years": 8
    },
    {
        "name": "Dr. Rahul Das",
        "specialty": "Cardiologist",
        "qualification": "MBBS, MD, DM",
        "consultation_fee": 800,
        "experience_years": 12
    },
    {
        "name": "Dr. Priya Sen",
        "specialty": "Dermatologist",
        "qualification": "MBBS, MD",
        "consultation_fee": 600,
        "experience_years": 7
    },
    {
        "name": "Dr. Amit Roy",
        "specialty": "Pediatrician",
        "qualification": "MBBS, MD",
        "consultation_fee": 550,
        "experience_years": 9
    },
    {
        "name": "Dr. Neha Kapoor",
        "specialty": "Gynecologist",
        "qualification": "MBBS, MS",
        "consultation_fee": 700,
        "experience_years": 10
    }
]

db = SessionLocal()

try:
    if db.query(Doctor).count() == 0:
        for doctor_data in doctors:
            db.add(Doctor(**doctor_data))

        db.commit()
        print("Sample doctors added successfully.")
    else:
        print("Doctors already exist. No duplicate records added.")

finally:
    db.close()
