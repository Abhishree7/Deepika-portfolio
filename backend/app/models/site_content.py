from sqlalchemy import JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class SiteContent(Base):
    __tablename__ = "site_content"

    id: Mapped[int] = mapped_column(primary_key=True)
    full_name: Mapped[str] = mapped_column(String(255), default="")
    credentials: Mapped[str] = mapped_column(String(255), default="")
    tagline: Mapped[str] = mapped_column(String(500), default="")
    welcome_text: Mapped[str] = mapped_column(Text, default="")
    areas_of_interest: Mapped[list] = mapped_column(JSON, default=list)
    hero_image: Mapped[str | None] = mapped_column(String(500), nullable=True)
