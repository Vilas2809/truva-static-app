from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app import crud
from app.database import get_db
from app.schemas import EventRead

router = APIRouter()


@router.get("", response_model=list[EventRead])
async def list_events(db: AsyncSession = Depends(get_db)):
    return await crud.list_events(db)


@router.get("/{slug}", response_model=EventRead)
async def get_event(slug: str, db: AsyncSession = Depends(get_db)):
    event = await crud.get_event_by_slug(db, slug)
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")
    return event
