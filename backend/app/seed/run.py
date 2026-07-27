from app.core.config import get_settings
from app.core.security import hash_password
from app.database import Base, SessionLocal, engine
from app.models.admin import Admin
from app.models.contact_info import ContactInfo
from app.models.site_content import SiteContent

DEFAULT_AREAS_OF_INTEREST = [
    "Clinical medicine",
    "Patient storytelling",
    "Community health",
]


def run_seed() -> None:
    settings = get_settings()

    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        admin = db.query(Admin).filter(Admin.email == settings.admin_email).first()
        if admin is None:
            admin = Admin(
                email=settings.admin_email,
                password_hash=hash_password(settings.admin_password),
            )
            db.add(admin)

        if db.query(SiteContent).first() is None:
            db.add(
                SiteContent(
                    full_name="Dr. Potluri Jaya Deepika",
                    credentials="",
                    tagline="Connecting knowledge with empathy. Sharing stories that heal. Building communities that care.",
                    welcome_text="",
                    areas_of_interest=DEFAULT_AREAS_OF_INTEREST,
                )
            )

        if db.query(ContactInfo).first() is None:
            db.add(ContactInfo())

        db.commit()
    finally:
        db.close()
