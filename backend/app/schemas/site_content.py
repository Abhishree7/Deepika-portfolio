from pydantic import BaseModel, ConfigDict


class SiteContentBase(BaseModel):
    full_name: str = ""
    credentials: str = ""
    tagline: str = ""
    welcome_text: str = ""
    areas_of_interest: list[str] = []
    hero_image: str | None = None


class SiteContentUpdate(SiteContentBase):
    pass


class SiteContentOut(SiteContentBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
