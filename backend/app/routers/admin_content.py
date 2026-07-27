from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_admin
from app.database import get_db
from app.models.contact_info import ContactInfo
from app.models.site_content import SiteContent
from app.schemas.contact_info import ContactInfoOut, ContactInfoUpdate
from app.schemas.site_content import SiteContentOut, SiteContentUpdate

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(get_current_admin)])


@router.get("/home", response_model=SiteContentOut)
def get_home(db: Session = Depends(get_db)) -> SiteContent:
    content = db.query(SiteContent).first()
    if content is None:
        content = SiteContent()
        db.add(content)
        db.commit()
        db.refresh(content)
    return content


@router.put("/home", response_model=SiteContentOut)
def update_home(payload: SiteContentUpdate, db: Session = Depends(get_db)) -> SiteContent:
    content = db.query(SiteContent).first()
    if content is None:
        content = SiteContent()
        db.add(content)

    for field, value in payload.model_dump().items():
        setattr(content, field, value)

    db.commit()
    db.refresh(content)
    return content


@router.get("/contact", response_model=ContactInfoOut)
def get_contact(db: Session = Depends(get_db)) -> ContactInfo:
    contact = db.query(ContactInfo).first()
    if contact is None:
        contact = ContactInfo()
        db.add(contact)
        db.commit()
        db.refresh(contact)
    return contact


@router.put("/contact", response_model=ContactInfoOut)
def update_contact(payload: ContactInfoUpdate, db: Session = Depends(get_db)) -> ContactInfo:
    contact = db.query(ContactInfo).first()
    if contact is None:
        contact = ContactInfo()
        db.add(contact)

    for field, value in payload.model_dump().items():
        setattr(contact, field, value)

    db.commit()
    db.refresh(contact)
    return contact
