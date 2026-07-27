from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.models.blog_post import BlogPostType


class BlogPostBase(BaseModel):
    type: BlogPostType
    title: str
    slug: str
    body: str = ""
    cover_image: str | None = None
    published_at: datetime | None = None
    published: bool = True


class BlogPostCreate(BlogPostBase):
    pass


class BlogPostUpdate(BlogPostBase):
    pass


class BlogPostOut(BlogPostBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
