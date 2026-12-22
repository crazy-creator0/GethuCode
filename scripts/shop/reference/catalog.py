"""Day 1 and 2: the shelves, search and pages."""
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Query

from db import get_db

router = APIRouter()

ORDER = {"price": "price_paise, id", "-price": "price_paise DESC, id", "name": "name, id", None: "id"}


def find_product(db, product_id):
    row = db.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
    if row is None:
        raise HTTPException(404, "No such product")
    return dict(row)


@router.get("/products")
def products(q: str = "", category: str | None = None,
             sort: Literal["price", "-price", "name"] | None = None,
             limit: Annotated[int, Query(ge=1, le=100)] = 50,
             offset: Annotated[int, Query(ge=0)] = 0, db=Depends(get_db)):
    # instr() looks for plain text, so % and _ are ordinary letters here. LIKE would treat them as wildcards.
    where, values = "instr(lower(name), lower(?)) > 0", [q.strip()]
    if category is not None:
        where += " AND category = ?"
        values.append(category)
    total = db.execute(f"SELECT count(*) FROM products WHERE {where}", values).fetchone()[0]
    rows = db.execute(f"SELECT * FROM products WHERE {where} ORDER BY {ORDER[sort]} LIMIT ? OFFSET ?",
                      [*values, limit, offset])
    return {"items": [dict(row) for row in rows], "total": total}


@router.get("/products/{product_id}")
def product(product_id: int, db=Depends(get_db)):
    return find_product(db, product_id)
