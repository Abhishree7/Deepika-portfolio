from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.blog_post import BlogPost, BlogPostType
from app.models.conference import Conference, ConferenceType
from app.models.contact_info import ContactInfo
from app.models.publication import Publication
from app.models.site_content import SiteContent
from app.schemas.blog_post import BlogPostOut
from app.schemas.conference import ConferenceOut
from app.schemas.contact_info import ContactInfoOut
from app.schemas.publication import PublicationOut
from app.schemas.site_content import SiteContentOut

router = APIRouter(prefix="/api/public", tags=["public"])


@router.get("/home", response_model=SiteContentOut)
def get_home(db: Session = Depends(get_db)) -> SiteContent:
    content = db.query(SiteContent).first()
    if content is None:
        content = SiteContent()
        db.add(content)
        db.commit()
        db.refresh(content)
    return content


@router.get("/publications", response_model=list[PublicationOut])
def list_publications(db: Session = Depends(get_db)) -> list[Publication]:
    return (
        db.query(Publication)
        .filter(Publication.published.is_(True))
        .order_by(Publication.sort_order, Publication.year.desc())
        .all()
    )


@router.get("/conferences", response_model=list[ConferenceOut])
def list_conferences(
    type: ConferenceType | None = Query(default=None), db: Session = Depends(get_db)
) -> list[Conference]:
    q = db.query(Conference).filter(Conference.published.is_(True))
    if type is not None:
        q = q.filter(Conference.type == type)
    return q.order_by(Conference.sort_order, Conference.date.desc()).all()


@router.get("/blog", response_model=list[BlogPostOut])
def list_blog_posts(
    type: BlogPostType | None = Query(default=None), db: Session = Depends(get_db)
) -> list[BlogPost]:
    q = db.query(BlogPost).filter(BlogPost.published.is_(True))
    if type is not None:
        q = q.filter(BlogPost.type == type)
    return q.order_by(BlogPost.published_at.desc()).all()


@router.get("/blog/{slug}", response_model=BlogPostOut)
def get_blog_post(slug: str, db: Session = Depends(get_db)) -> BlogPost:
    post = (
        db.query(BlogPost)
        .filter(BlogPost.slug == slug, BlogPost.published.is_(True))
        .first()
    )
    if post is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Post not found")
    return post


@router.get("/contact", response_model=ContactInfoOut)
def get_contact(db: Session = Depends(get_db)) -> ContactInfo:
    contact = db.query(ContactInfo).first()
    if contact is None:
        contact = ContactInfo()
        db.add(contact)
        db.commit()
        db.refresh(contact)
    return contact
