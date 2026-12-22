"""Day 3: who are you? Also creates the shopkeeper of Day 8."""
import hashlib
import hmac
import os
import secrets
import sqlite3
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Response
from pydantic import BaseModel, Field, field_validator

from db import connect, get_db, write

router = APIRouter()


def hash_password(password, salt=None):
    salt = salt or secrets.token_bytes(16)
    digest = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return f"{salt.hex()}${digest.hex()}"


def password_ok(password, stored):
    salt = bytes.fromhex(stored.split("$")[0])
    return hmac.compare_digest(hash_password(password, salt), stored)


NOBODY = hash_password(secrets.token_hex(16))   # checked when the email is unknown, so both take as long


def token_hash(token):
    return hashlib.sha256(token.encode()).hexdigest()


class Login(BaseModel):
    email: str
    password: str = Field(max_length=200)

    @field_validator("email")
    @classmethod
    def clean(cls, email):
        return email.strip().lower()


class Signup(Login):
    password: str = Field(min_length=8, max_length=200)

    @field_validator("email")
    @classmethod
    def looks_like_email(cls, email):
        name, _, domain = email.partition("@")
        if not name or "." not in domain or " " in email:
            raise ValueError("That is not an email address")
        return email


def bearer(authorization: Annotated[str, Header()] = ""):
    kind, _, token = authorization.partition(" ")
    if kind.lower() != "bearer" or not token:
        raise HTTPException(401, "Please log in", headers={"WWW-Authenticate": "Bearer"})
    return token


def current_user(token=Depends(bearer), db=Depends(get_db)):
    row = db.execute("SELECT users.id, email, role FROM sessions JOIN users ON users.id = user_id "
                     "WHERE token_hash = ?", (token_hash(token),)).fetchone()
    if row is None:
        raise HTTPException(401, "Please log in", headers={"WWW-Authenticate": "Bearer"})
    return dict(row)


def shopkeeper(user=Depends(current_user)):
    if user["role"] != "admin":
        raise HTTPException(403, "Only for the shopkeeper")
    return user


@router.post("/signup", status_code=201)
def signup(data: Signup, db=Depends(get_db)):
    try:
        cursor = db.execute("INSERT INTO users(email, password) VALUES (?, ?)",
                            (data.email, hash_password(data.password)))
    except sqlite3.IntegrityError:
        raise HTTPException(409, "This email already has an account") from None
    return {"id": cursor.lastrowid, "email": data.email}


@router.post("/login")
def login(data: Login, db=Depends(get_db)):
    row = db.execute("SELECT id, password FROM users WHERE email = ?", (data.email,)).fetchone()
    if not password_ok(data.password, row["password"] if row else NOBODY) or row is None:
        raise HTTPException(401, "Wrong email or password")
    token = secrets.token_urlsafe(32)
    db.execute("INSERT INTO sessions VALUES (?, ?)", (token_hash(token), row["id"]))
    return {"token": token}


@router.post("/logout", status_code=204)
def logout(token=Depends(bearer), user=Depends(current_user), db=Depends(get_db)):
    db.execute("DELETE FROM sessions WHERE token_hash = ?", (token_hash(token),))
    return Response(status_code=204)


@router.get("/me")
def me(user=Depends(current_user)):
    return user


def prepare_shopkeeper():
    email = os.environ["SHOP_ADMIN_EMAIL"].strip().lower()
    db = connect()
    try:
        with write(db):
            db.execute("INSERT INTO users(email, password, role) VALUES (?, ?, 'admin') "
                       "ON CONFLICT(email) DO UPDATE SET password = excluded.password, role = 'admin'",
                       (email, hash_password(os.environ["SHOP_ADMIN_PASSWORD"])))
    finally:
        db.close()
