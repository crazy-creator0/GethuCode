"""Day 8: the shopkeeper's side. The router guards every route in this file."""
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, StringConstraints

from accounts import shopkeeper
from catalog import find_product
from db import get_db, write
from orders import move, read_order, read_orders

router = APIRouter(prefix="/admin", dependencies=[Depends(shopkeeper)])

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
Price = Annotated[int, Field(strict=True, ge=1)]
Stock = Annotated[int, Field(strict=True, ge=0)]


class NewProduct(BaseModel):
    name: Text
    category: Text
    price_paise: Price
    stock: Stock


class Change(BaseModel):
    # The default None is never checked, but a None that somebody sends is refused.
    name: Text = None
    category: Text = None
    price_paise: Price = None
    stock: Stock = None


@router.post("/products", status_code=201)
def add_product(data: NewProduct, db=Depends(get_db)):
    cursor = db.execute("INSERT INTO products(name, category, price_paise, stock) "
                        "VALUES (:name, :category, :price_paise, :stock)", data.model_dump())
    return find_product(db, cursor.lastrowid)


@router.patch("/products/{product_id}")
def change_product(product_id: int, data: Change, db=Depends(get_db)):
    with write(db):
        find_product(db, product_id)
        for column, value in data.model_dump(exclude_unset=True).items():
            # The column names come from the class above, never from the request.
            db.execute(f"UPDATE products SET {column} = ? WHERE id = ?", (value, product_id))
        return find_product(db, product_id)


@router.get("/orders")
def all_orders(status: Literal["pending", "paid", "shipped", "cancelled"] | None = None, db=Depends(get_db)):
    return read_orders(db, "status = ?", (status,)) if status else read_orders(db)


@router.post("/orders/{order_id}/ship")
def ship(order_id: int, db=Depends(get_db)):
    with write(db):
        if not db.execute("SELECT 1 FROM orders WHERE id = ?", (order_id,)).fetchone():
            raise HTTPException(404, "No such order")
        if not move(db, order_id, "paid", "shipped"):
            raise HTTPException(409, "Only a paid order can be shipped")
        return read_order(db, order_id)


@router.get("/report")
def report(db=Depends(get_db)):
    count, revenue = db.execute("SELECT count(*), coalesce(sum(total_paise), 0) FROM orders "
                                "WHERE status IN ('paid', 'shipped')").fetchone()
    top = db.execute("SELECT product_id, products.name, sum(quantity) AS quantity FROM order_items "
                     "JOIN orders ON orders.id = order_id JOIN products ON products.id = product_id "
                     "WHERE status IN ('paid', 'shipped') GROUP BY product_id "
                     "ORDER BY sum(quantity) DESC, product_id LIMIT 3")
    return {"orders": count, "revenue_paise": revenue, "top_products": [dict(row) for row in top]}
