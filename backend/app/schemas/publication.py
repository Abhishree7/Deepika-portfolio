from pydantic import BaseModel, ConfigDict


class PublicationBase(BaseModel):
    title: str
    description: str = ""
    url: str | None = None
    year: int | None = None
    sort_order: int = 0
    published: bool = True


class PublicationCreate(PublicationBase):
    pass


class PublicationUpdate(PublicationBase):
    pass


class PublicationOut(PublicationBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
