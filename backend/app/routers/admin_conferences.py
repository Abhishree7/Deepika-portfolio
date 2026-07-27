from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_admin
from app.database import get_db
from app.models.conference import Conference, ConferenceImage
from app.schemas.conference import ConferenceCreate, ConferenceOut, ConferenceUpdate

router = APIRouter(
    prefix="/api/admin/conferences", tags=["admin"], dependencies=[Depends(get_current_admin)]
)


@router.get("", response_model=list[ConferenceOut])
def list_conferences(db: Session = Depends(get_db)) -> list[Conference]:
    return db.query(Conference).order_by(Conference.sort_order, Conference.date.desc()).all()


@router.post("", response_model=ConferenceOut, status_code=status.HTTP_201_CREATED)
def create_conference(payload: ConferenceCreate, db: Session = Depends(get_db)) -> Conference:
    conf = Conference(**payload.model_dump())
    db.add(conf)
    db.commit()
    db.refresh(conf)
    return conf


def _get_or_404(db: Session, conf_id: int) -> Conference:
    conf = db.get(Conference, conf_id)
    if conf is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Conference not found")
    return conf


@router.put("/{conf_id}", response_model=ConferenceOut)
def update_conference(
    conf_id: int, payload: ConferenceUpdate, db: Session = Depends(get_db)
) -> Conference:
    conf = _get_or_404(db, conf_id)
    for field, value in payload.model_dump().items():
        setattr(conf, field, value)
    db.commit()
    db.refresh(conf)
    return conf


@router.delete("/{conf_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conference(conf_id: int, db: Session = Depends(get_db)) -> None:
    conf = _get_or_404(db, conf_id)
    db.delete(conf)
    db.commit()


@router.post("/{conf_id}/images", response_model=ConferenceOut, status_code=status.HTTP_201_CREATED)
def add_conference_image(
    conf_id: int, file_path: str, caption: str = "", sort_order: int = 0, db: Session = Depends(get_db)
) -> Conference:
    conf = _get_or_404(db, conf_id)
    image = ConferenceImage(
        conference_id=conf.id, file_path=file_path, caption=caption, sort_order=sort_order
    )
    db.add(image)
    db.commit()
    db.refresh(conf)
    return conf


@router.delete("/{conf_id}/images/{image_id}", response_model=ConferenceOut)
def delete_conference_image(conf_id: int, image_id: int, db: Session = Depends(get_db)) -> Conference:
    conf = _get_or_404(db, conf_id)
    image = db.get(ConferenceImage, image_id)
    if image is None or image.conference_id != conf.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Image not found")
    db.delete(image)
    db.commit()
    db.refresh(conf)
    return conf
