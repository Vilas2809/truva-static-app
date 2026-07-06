import stripe
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app import crud
from app.config import settings
from app.database import get_db
from app.schemas import CheckoutRequest

router = APIRouter()

PACKAGES = {
    "session_sponsor": {
        "name": "Session Sponsor",
        "amount": 200000,
        "description": "Sponsor a single Truve Sol event session.",
    },
}


def _require_stripe() -> None:
    if not settings.stripe_secret_key:
        raise HTTPException(status_code=503, detail="Payment processing is not configured.")
    stripe.api_key = settings.stripe_secret_key


@router.post("/create-checkout-session")
async def create_checkout_session(payload: CheckoutRequest):
    _require_stripe()

    package = PACKAGES.get(payload.packageId)
    if package is None:
        raise HTTPException(status_code=400, detail="Unknown package.")

    session = stripe.checkout.Session.create(
        mode="payment",
        line_items=[
            {
                "price_data": {
                    "currency": "usd",
                    "product_data": {
                        "name": package["name"],
                        "description": package["description"],
                    },
                    "unit_amount": package["amount"],
                },
                "quantity": 1,
            }
        ],
        customer_email=payload.customerEmail or None,
        success_url=payload.successUrl,
        cancel_url=payload.cancelUrl,
        metadata={"packageId": payload.packageId, "packageName": package["name"]},
    )
    return {"ok": True, "url": session.url}


@router.post("/webhook")
async def stripe_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    if not settings.stripe_webhook_secret:
        raise HTTPException(status_code=400, detail="Webhook is not configured.")

    signature = request.headers.get("stripe-signature")
    if not signature:
        raise HTTPException(status_code=400, detail="Missing stripe-signature header.")

    payload = await request.body()
    try:
        event = stripe.Webhook.construct_event(payload, signature, settings.stripe_webhook_secret)
    except (ValueError, stripe.error.SignatureVerificationError):
        raise HTTPException(status_code=400, detail="Invalid webhook signature.")

    if event["type"] == "checkout.session.completed":
        session = event["data"]["object"]
        metadata = session.get("metadata") or {}
        customer_details = session.get("customer_details") or {}
        try:
            await crud.record_sponsor_payment(
                db,
                stripe_session_id=session["id"],
                payment_status=session.get("payment_status"),
                amount_total=session.get("amount_total"),
                currency=session.get("currency"),
                customer_email=customer_details.get("email"),
                customer_name=customer_details.get("name"),
                package_id=metadata.get("packageId"),
                package_name=metadata.get("packageName"),
            )
        except Exception as exc:
            print(f"Failed to record sponsor payment: {exc}")

    return {"received": True}
