"""Day 7: the payment company tells us that an order is paid."""
import hashlib
import hmac
import logging
import os
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Request
from pydantic import BaseModel, ValidationError

from db import get_db, write
from orders import move

router = APIRouter()
log = logging.getLogger("uvicorn.error")


class Event(BaseModel):
    event_id: str
    type: str
    order_id: int
    amount_paise: int


async def raw_body(request: Request):
    return await request.body()


@router.post("/payments/webhook")
def webhook(body: bytes = Depends(raw_body), x_shop_signature: Annotated[str, Header()] = "", db=Depends(get_db)):
    expected = hmac.new(os.environ["SHOP_PAY_SECRET"].encode(), body, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected.encode(), x_shop_signature.encode()):
        raise HTTPException(401, "Wrong signature")
    try:
        event = Event.model_validate_json(body)
    except ValidationError:
        raise HTTPException(422, "This is not a payment event") from None
    with write(db):
        new = db.execute("INSERT OR IGNORE INTO payment_events VALUES (?)", (event.event_id,)).rowcount
        if new and event.type == "payment.captured":
            right_amount = db.execute("SELECT 1 FROM orders WHERE id = ? AND total_paise = ?",
                                      (event.order_id, event.amount_paise)).fetchone()
            if not right_amount or not move(db, event.order_id, "pending", "paid"):
                log.warning("Payment %s does not fit order %s. A person must look at it.", event.event_id, event.order_id)
    return {"ok": True}
