from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_admin
from app.database import get_db
from app.models.publication import Publication
from app.schemas.publication import PublicationCreate, PublicationOut, PublicationUpdate

router = APIRouter(
    prefix="/api/admin/publications", tags=["admin"], dependencies=[Depends(get_current_admin)]
)


@router.get("", response_model=list[PublicationOut])
def list_publications(db: Session = Depends(get_db)) -> list[Publication]:
    return db.query(Publication).order_by(Publication.sort_order, Publication.year.desc()).all()


@router.post("", response_model=PublicationOut, status_code=status.HTTP_201_CREATED)
def create_publication(payload: PublicationCreate, db: Session = Depends(get_db)) -> Publication:
    pub = Publication(**payload.model_dump())
    db.add(pub)
    db.commit()
    db.refresh(pub)
    return pub


def _get_or_404(db: Session, pub_id: int) -> Publication:
    pub = db.get(Publication, pub_id)
    if pub is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Publication not found")
    return pub


@router.put("/{pub_id}", response_model=PublicationOut)
def update_publication(
    pub_id: int, payload: PublicationUpdate, db: Session = Depends(get_db)
) -> Publication:
    pub = _get_or_404(db, pub_id)
    for field, value in payload.model_dump().items():
        setattr(pub, field, value)
    db.commit()
    db.refresh(pub)
    return pub


@router.delete("/{pub_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_publication(pub_id: int, db: Session = Depends(get_db)) -> None:
    pub = _get_or_404(db, pub_id)
    db.delete(pub)
    db.commit()
