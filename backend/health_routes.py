
from datetime import datetime

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from backend.database import SessionLocal
from backend.health_models import HealthReading
from backend.models import ChatSession

router = APIRouter(prefix="/health", tags=["Health Records"])


class HealthReadingRequest(BaseModel):
    session_id: int
    metric_type: str = Field(min_length=1, max_length=50)
    value: float
    unit: str = Field(min_length=1, max_length=30)
    notes: str | None = None


@router.post("/readings")
def create_health_reading(request: HealthReadingRequest):
    db: Session = SessionLocal()

    try:
        session = db.query(ChatSession).filter(
            ChatSession.id == request.session_id
        ).first()

        if not session:
            raise HTTPException(
                status_code=404,
                detail="Chat session not found."
            )

        reading = HealthReading(
            session_id=request.session_id,
            metric_type=request.metric_type.strip(),
            value=request.value,
            unit=request.unit.strip(),
            notes=request.notes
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
                "recorded_at": reading.recorded_at
            }
        }

    finally:
        db.close()


@router.get("/readings/{session_id}")
def get_health_readings(session_id: int):
    db: Session = SessionLocal()

    try:
        session = db.query(ChatSession).filter(
            ChatSession.id == session_id
        ).first()

        if not session:
            raise HTTPException(
                status_code=404,
                detail="Chat session not found."
            )

        readings = db.query(HealthReading).filter(
            HealthReading.session_id == session_id
        ).order_by(
            HealthReading.recorded_at.desc()
        ).all()

        return {
            "success": True,
            "total": len(readings),
            "readings": [
                {
                    "id": reading.id,
                    "metric_type": reading.metric_type,
                    "value": reading.value,
                    "unit": reading.unit,
                    "notes": reading.notes,
                    "recorded_at": reading.recorded_at
                }
                for reading in readings
            ]
        }

    finally:
        db.close()
