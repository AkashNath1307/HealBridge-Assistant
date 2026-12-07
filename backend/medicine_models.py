
from sqlalchemy import Column, Integer, String, Float, Boolean, Text

from backend.database import Base


class Medicine(Base):
    __tablename__ = "medicines"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False, index=True)
    brand = Column(String(150))
    category = Column(String(100))
    description = Column(Text)
    price = Column(Float, nullable=False)
    stock = Column(Integer, default=0)
    requires_prescription = Column(Boolean, default=False)
