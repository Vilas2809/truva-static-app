from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr


class AgendaItem(BaseModel):
    time: str
    item: str


class Speaker(BaseModel):
    name: str
    role: str


class EventRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    title: str
    date: str
    time: str
    venue: str
    address: str
    type: str
    description: str
    long_description: str
    agenda: list[AgendaItem]
    speakers: list[Speaker]
    spots: int
    capacity: int
    price: str
    featured: bool
    image_url: str | None
    created_at: datetime
    updated_at: datetime


class RsvpCreate(BaseModel):
    event_slug: str
    event_title: str
    first_name: str
    last_name: str
    email: EmailStr
    phone: str | None = None
    company: str | None = None
    role: str
    notes: str | None = None


class RsvpRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    event_slug: str
    created_at: datetime


class ContactCreate(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    linkedin_url: str | None = None
    role: str | None = None
    inquiry_type: str
    message: str | None = None


class ContactRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class CheckoutRequest(BaseModel):
    packageId: str
    successUrl: str
    cancelUrl: str
    customerEmail: str | None = None
