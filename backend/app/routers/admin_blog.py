from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_admin
from app.database import get_db
from app.models.blog_post import BlogPost
from app.schemas.blog_post import BlogPostCreate, BlogPostOut, BlogPostUpdate

router = APIRouter(prefix="/api/admin/blog", tags=["admin"], dependencies=[Depends(get_current_admin)])


@router.get("", response_model=list[BlogPostOut])
def list_blog_posts(db: Session = Depends(get_db)) -> list[BlogPost]:
    return db.query(BlogPost).order_by(BlogPost.published_at.desc()).all()


@router.post("", response_model=BlogPostOut, status_code=status.HTTP_201_CREATED)
def create_blog_post(payload: BlogPostCreate, db: Session = Depends(get_db)) -> BlogPost:
    existing = db.query(BlogPost).filter(BlogPost.slug == payload.slug).first()
    if existing is not None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Slug already in use")
    post = BlogPost(**payload.model_dump())
    db.add(post)
    db.commit()
    db.refresh(post)
    return post


def _get_or_404(db: Session, post_id: int) -> BlogPost:
    post = db.get(BlogPost, post_id)
    if post is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Post not found")
    return post


@router.put("/{post_id}", response_model=BlogPostOut)
def update_blog_post(post_id: int, payload: BlogPostUpdate, db: Session = Depends(get_db)) -> BlogPost:
    post = _get_or_404(db, post_id)
    other = db.query(BlogPost).filter(BlogPost.slug == payload.slug, BlogPost.id != post_id).first()
    if other is not None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Slug already in use")
    for field, value in payload.model_dump().items():
        setattr(post, field, value)
    db.commit()
    db.refresh(post)
    return post


@router.delete("/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_blog_post(post_id: int, db: Session = Depends(get_db)) -> None:
    post = _get_or_404(db, post_id)
    db.delete(post)
    db.commit()
