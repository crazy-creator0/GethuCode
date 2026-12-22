"""Day 4: the basket. It stores only which product and how many. The price always comes from the shelf."""
from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field

from accounts import current_user
from catalog import find_product
from db import get_db, write

router = APIRouter()


class Quantity(BaseModel):
    quantity: int = Field(strict=True, ge=1)


def read_cart(db, user_id):
    rows = db.execute("SELECT product_id, name, price_paise, quantity, price_paise * quantity AS line_paise "
                      "FROM cart_items JOIN products ON products.id = product_id "
                      "WHERE user_id = ? ORDER BY product_id", (user_id,))
    items = [dict(row) for row in rows]
    return {"items": items, "total_paise": sum(item["line_paise"] for item in items)}


@router.get("/cart")
def cart(user=Depends(current_user), db=Depends(get_db)):
    return read_cart(db, user["id"])


@router.put("/cart/items/{product_id}")
def put_item(product_id: int, data: Quantity, user=Depends(current_user), db=Depends(get_db)):
    with write(db):
        if data.quantity > find_product(db, product_id)["stock"]:
            raise HTTPException(409, "Not enough in stock")
        db.execute("INSERT INTO cart_items VALUES (?, ?, ?) "
                   "ON CONFLICT DO UPDATE SET quantity = excluded.quantity",
                   (user["id"], product_id, data.quantity))
    return read_cart(db, user["id"])


@router.delete("/cart/items/{product_id}", status_code=204)
def delete_item(product_id: int, user=Depends(current_user), db=Depends(get_db)):
    db.execute("DELETE FROM cart_items WHERE user_id = ? AND product_id = ?", (user["id"], product_id))
    return Response(status_code=204)
