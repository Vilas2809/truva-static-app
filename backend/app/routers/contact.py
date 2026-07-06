from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app import crud
from app.database import get_db
from app.schemas import ContactCreate, ContactRead

router = APIRouter()


@router.post("", response_model=ContactRead, status_code=201)
async def submit_contact(payload: ContactCreate, db: AsyncSession = Depends(get_db)):
    return await crud.create_contact_submission(db, payload)
