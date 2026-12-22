"""Day 5 and 6: from basket to order, and back again."""
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Response

from accounts import current_user
from cart import read_cart
from db import get_db, write

router = APIRouter()


def read_order(db, order_id):
    order = db.execute("SELECT id, status, total_paise, created_at FROM orders WHERE id = ?", (order_id,)).fetchone()
    items = db.execute("SELECT product_id, name, price_paise, quantity, price_paise * quantity AS line_paise "
                       "FROM order_items WHERE order_id = ? ORDER BY product_id", (order_id,))
    return {**dict(order), "items": [dict(item) for item in items]}


def read_orders(db, where="1", values=()):
    ids = db.execute(f"SELECT id FROM orders WHERE {where} ORDER BY id DESC", values).fetchall()
    return {"items": [read_order(db, row["id"]) for row in ids], "total": len(ids)}


def my_order(db, order_id, user):
    # Somebody else's order and an order that does not exist get the same answer.
    if not db.execute("SELECT 1 FROM orders WHERE id = ? AND user_id = ?", (order_id, user["id"])).fetchone():
        raise HTTPException(404, "No such order")
    return read_order(db, order_id)


@router.post("/orders", status_code=201)
def checkout(response: Response, idempotency_key: Annotated[str, Header(min_length=1, max_length=100)],
             user=Depends(current_user), db=Depends(get_db)):
    with write(db):
        before = db.execute("SELECT id FROM orders WHERE user_id = ? AND key = ?",
                            (user["id"], idempotency_key)).fetchone()
        if before:
            response.status_code = 200
            return read_order(db, before["id"])
        cart = read_cart(db, user["id"])
        if not cart["items"]:
            raise HTTPException(409, "Your cart is empty")
        order_id = db.execute("INSERT INTO orders(user_id, key, total_paise) VALUES (?, ?, ?)",
                              (user["id"], idempotency_key, cart["total_paise"])).lastrowid
        for item in cart["items"]:
            taken = db.execute("UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?",
                               (item["quantity"], item["product_id"], item["quantity"])).rowcount
            if not taken:
                raise HTTPException(409, f"Not enough {item['name']} in stock")   # write() undoes everything
            db.execute("INSERT INTO order_items VALUES (?, ?, ?, ?, ?)",
                       (order_id, item["product_id"], item["name"], item["price_paise"], item["quantity"]))
        db.execute("DELETE FROM cart_items WHERE user_id = ?", (user["id"],))
        return read_order(db, order_id)


@router.get("/orders")
def orders(user=Depends(current_user), db=Depends(get_db)):
    return read_orders(db, "user_id = ?", (user["id"],))


@router.get("/orders/{order_id}")
def order(order_id: int, user=Depends(current_user), db=Depends(get_db)):
    return my_order(db, order_id, user)


@router.post("/orders/{order_id}/cancel")
def cancel(order_id: int, user=Depends(current_user), db=Depends(get_db)):
    with write(db):
        items = my_order(db, order_id, user)["items"]
        if not move(db, order_id, "pending", "cancelled"):
            raise HTTPException(409, "Only an unpaid order can be cancelled")
        for item in items:
            db.execute("UPDATE products SET stock = stock + ? WHERE id = ?", (item["quantity"], item["product_id"]))
        return read_order(db, order_id)


def move(db, order_id, old, new):
    """Change the status only when it is still the old one. Says if it worked."""
    return db.execute("UPDATE orders SET status = ? WHERE id = ? AND status = ?", (new, order_id, old)).rowcount == 1
