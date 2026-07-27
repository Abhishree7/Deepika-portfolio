from pydantic import BaseModel, ConfigDict


class ContactInfoBase(BaseModel):
    email: str = ""
    phone: str = ""
    address: str = ""
    linkedin_url: str | None = None
    other_links: list[dict] = []


class ContactInfoUpdate(ContactInfoBase):
    pass


class ContactInfoOut(ContactInfoBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
