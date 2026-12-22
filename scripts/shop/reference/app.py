"""Kavi's shop. Start it with: python -m uvicorn app:app --reload --env-file .env"""
import logging
import os
import time
import uuid
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import Depends, FastAPI, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

import accounts
import admin
import cart
import catalog
import orders
import payments
from db import get_db, prepare

STATIC = Path(__file__).with_name("static")
log = logging.getLogger("uvicorn.error")


@asynccontextmanager
async def lifespan(app):
    for name in ("SHOP_ADMIN_EMAIL", "SHOP_ADMIN_PASSWORD", "SHOP_PAY_SECRET"):
        if not os.environ.get(name):
            raise RuntimeError(f"{name} is missing. Copy .env.example to .env and fill it in.")
    prepare()
    accounts.prepare_shopkeeper()
    yield


app = FastAPI(title="Kavi's shop", lifespan=lifespan)


@app.middleware("http")
async def request_id(request: Request, call_next):
    ident, start = uuid.uuid4().hex[:12], time.perf_counter()
    response = await call_next(request)
    response.headers["X-Request-ID"] = ident
    log.info("%s %s %s %s %.0fms", ident, request.method, request.url.path, response.status_code,
             (time.perf_counter() - start) * 1000)
    return response


@app.get("/health")
def health(db=Depends(get_db)):
    db.execute("SELECT 1 FROM products")
    return {"status": "ok"}


for part in (catalog, accounts, cart, orders, payments, admin):
    app.include_router(part.router)


@app.get("/", include_in_schema=False)
def shop_page():
    return FileResponse(STATIC / "index.html")


app.mount("/static", StaticFiles(directory=STATIC), name="static")
