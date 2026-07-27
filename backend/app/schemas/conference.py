from datetime import date as date_

from pydantic import BaseModel, ConfigDict

from app.models.conference import ConferenceType


class ConferenceImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    file_path: str
    caption: str
    sort_order: int


class ConferenceBase(BaseModel):
    type: ConferenceType
    title: str
    event_name: str = ""
    date: date_ | None = None
    location: str = ""
    description: str = ""
    sort_order: int = 0
    published: bool = True


class ConferenceCreate(ConferenceBase):
    pass


class ConferenceUpdate(ConferenceBase):
    pass


class ConferenceOut(ConferenceBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    images: list[ConferenceImageOut] = []
