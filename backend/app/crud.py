from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import ContactSubmission, Event, EventRsvp, SponsorPayment
from app.schemas import ContactCreate, RsvpCreate


class DuplicateRsvpError(Exception):
    pass


async def list_events(db: AsyncSession) -> list[Event]:
    result = await db.execute(select(Event).order_by(Event.created_at.desc()))
    return list(result.scalars().all())


async def get_event_by_slug(db: AsyncSession, slug: str) -> Event | None:
    result = await db.execute(select(Event).where(Event.slug == slug))
    return result.scalar_one_or_none()


async def create_rsvp(db: AsyncSession, payload: RsvpCreate) -> EventRsvp:
    event = await get_event_by_slug(db, payload.event_slug)
    rsvp = EventRsvp(
        event_id=event.id if event else None,
        event_slug=payload.event_slug,
        event_title=payload.event_title,
        first_name=payload.first_name,
        last_name=payload.last_name,
        email=payload.email,
        phone=payload.phone,
        company=payload.company,
        role=payload.role,
        notes=payload.notes,
    )
    db.add(rsvp)
    try:
        await db.flush()
    except IntegrityError:
        await db.rollback()
        raise DuplicateRsvpError()

    if event is not None and event.spots > 0:
        event.spots -= 1

    await db.commit()
    await db.refresh(rsvp)
    return rsvp


async def create_contact_submission(db: AsyncSession, payload: ContactCreate) -> ContactSubmission:
    row = ContactSubmission(**payload.model_dump())
    db.add(row)
    await db.commit()
    await db.refresh(row)
    return row


async def record_sponsor_payment(db: AsyncSession, **fields) -> None:
    existing = await db.execute(
        select(SponsorPayment).where(SponsorPayment.stripe_session_id == fields["stripe_session_id"])
    )
    if existing.scalar_one_or_none():
        return
    db.add(SponsorPayment(**fields))
    await db.commit()
