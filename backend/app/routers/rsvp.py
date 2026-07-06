from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app import crud
from app.database import get_db
from app.schemas import RsvpCreate, RsvpRead

router = APIRouter()


@router.post("", response_model=RsvpRead, status_code=201)
async def submit_rsvp(payload: RsvpCreate, db: AsyncSession = Depends(get_db)):
    try:
        return await crud.create_rsvp(db, payload)
    except crud.DuplicateRsvpError:
        raise HTTPException(
            status_code=409,
            detail="You've already RSVP'd to this event with this email address.",
        )
