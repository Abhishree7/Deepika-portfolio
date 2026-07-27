import enum
from datetime import date as date_

from sqlalchemy import Boolean, Date, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class ConferenceType(str, enum.Enum):
    poster = "poster"
    oral = "oral"
    attended = "attended"


class Conference(Base):
    __tablename__ = "conferences"

    id: Mapped[int] = mapped_column(primary_key=True)
    type: Mapped[ConferenceType] = mapped_column(Enum(ConferenceType), nullable=False)
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    event_name: Mapped[str] = mapped_column(String(500), default="")
    date: Mapped[date_ | None] = mapped_column(Date, nullable=True)
    location: Mapped[str] = mapped_column(String(255), default="")
    description: Mapped[str] = mapped_column(Text, default="")
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    published: Mapped[bool] = mapped_column(Boolean, default=True)

    images: Mapped[list["ConferenceImage"]] = relationship(
        back_populates="conference", cascade="all, delete-orphan", order_by="ConferenceImage.sort_order"
    )


class ConferenceImage(Base):
    __tablename__ = "conference_images"

    id: Mapped[int] = mapped_column(primary_key=True)
    conference_id: Mapped[int] = mapped_column(ForeignKey("conferences.id"), nullable=False)
    file_path: Mapped[str] = mapped_column(String(500), nullable=False)
    caption: Mapped[str] = mapped_column(String(500), default="")
    sort_order: Mapped[int] = mapped_column(Integer, default=0)

    conference: Mapped[Conference] = relationship(back_populates="images")
