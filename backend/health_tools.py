
from backend.database import SessionLocal
from backend.models import ChatSession
from backend.health_models import HealthReading


ALLOWED_METRICS = {
    "Blood Pressure (Systolic)": "mmHg",
    "Blood Pressure (Diastolic)": "mmHg",
    "Blood Sugar": "mg/dL",
    "Weight": "kg",
    "Temperature": "°C"
}


def save_health_reading(
    session_id: int,
    metric_type: str,
    value: float,
    unit: str,
    notes: str | None = None
):
    db = SessionLocal()

    try:
        session = db.query(ChatSession).filter(
            ChatSession.id == session_id
        ).first()

        if not session:
            return {
                "success": False,
                "message": "Chat session not found."
            }

        if metric_type not in ALLOWED_METRICS:
            return {
                "success": False,
                "message": "Unsupported health measurement type."
            }

        if unit != ALLOWED_METRICS[metric_type]:
            return {
                "success": False,
                "message": f"The correct unit for {metric_type} is {ALLOWED_METRICS[metric_type]}."
            }

        if value <= 0:
            return {
                "success": False,
                "message": "Measurement value must be greater than zero."
            }

        reading = HealthReading(
            session_id=session_id,
            metric_type=metric_type,
            value=value,
            unit=unit,
            notes=notes
        )

        db.add(reading)
        db.commit()
        db.refresh(reading)

        return {
            "success": True,
            "message": "Health reading saved successfully.",
            "reading": {
                "id": reading.id,
                "session_id": reading.session_id,
                "metric_type": reading.metric_type,
                "value": reading.value,
                "unit": reading.unit,
                "notes": reading.notes,
                "recorded_at": reading.recorded_at.isoformat()
                if reading.recorded_at else None
            }
        }

    except Exception as error:
        db.rollback()
        print("HEALTH READING SAVE ERROR:", repr(error))

        return {
            "success": False,
            "message": "Unable to save the health reading."
        }

    finally:
        db.close()


def retrieve_health_readings(
    session_id: int,
    metric_type: str = ""
):
    db = SessionLocal()

    try:
        query = db.query(HealthReading).filter(
            HealthReading.session_id == session_id
        )

        if metric_type and metric_type.strip():
            query = query.filter(
                HealthReading.metric_type.ilike(
                    f"%{metric_type.strip()}%"
                )
            )

        readings = query.order_by(
            HealthReading.recorded_at.desc()
        ).all()

        results = [
            {
                "id": reading.id,
                "session_id": reading.session_id,
                "metric_type": reading.metric_type,
                "value": reading.value,
                "unit": reading.unit,
                "notes": reading.notes,
                "recorded_at": reading.recorded_at.isoformat()
                if reading.recorded_at else None
            }
            for reading in readings
        ]

        return {
            "success": True,
            "total": len(results),
            "readings": results
        }

    except Exception as error:
        print("HEALTH READING RETRIEVAL ERROR:", repr(error))

        return {
            "success": False,
            "message": "Unable to retrieve health readings."
        }

    finally:
        db.close()
