"""Tests of the shop's own promises. Each test gets an empty database."""
import hashlib
import hmac
import json

import pytest
from fastapi.testclient import TestClient

from app import app

SECRET = "test-secret"


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("SHOP_DB", str(tmp_path / "test.db"))
    monkeypatch.setenv("SHOP_ADMIN_EMAIL", "kavi@example.com")
    monkeypatch.setenv("SHOP_ADMIN_PASSWORD", "admin-password")
    monkeypatch.setenv("SHOP_PAY_SECRET", SECRET)
    with TestClient(app) as client:
        yield client


def login(client, email="ravi@example.com", password="long-password"):
    client.post("/signup", json={"email": email, "password": password})
    token = client.post("/login", json={"email": email, "password": password}).json()["token"]
    return {"Authorization": f"Bearer {token}"}


def order(client, who, product=1, quantity=2, key="k1"):
    client.put(f"/cart/items/{product}", json={"quantity": quantity}, headers=who)
    return client.post("/orders", headers={**who, "Idempotency-Key": key})


def pay(client, order, event="e1", amount=None, secret=SECRET):
    body = json.dumps({"event_id": event, "type": "payment.captured", "order_id": order["id"],
                       "amount_paise": amount or order["total_paise"]}).encode()
    signature = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
    return client.post("/payments/webhook", content=body, headers={"X-Shop-Signature": signature})


def stock(client, product=1):
    return client.get(f"/products/{product}").json()["stock"]


def test_search_treats_percent_as_text(client):
    assert [p["name"] for p in client.get("/products", params={"q": "%"}).json()["items"]] == ["100% Ragi Biscuit"]


def test_email_is_used_once(client):
    login(client)
    assert client.post("/signup", json={"email": "RAVI@example.com", "password": "long-password"}).status_code == 409


def test_wrong_password_and_unknown_email_look_the_same(client):
    login(client)
    answers = [client.post("/login", json={"email": e, "password": "wrong-password"})
               for e in ("ravi@example.com", "nobody@example.com")]
    assert [a.status_code for a in answers] == [401, 401]
    assert answers[0].json() == answers[1].json()


@pytest.mark.parametrize("quantity", [0, -1, 1.5, "2", True, None])
def test_bad_quantity(client, quantity):
    assert client.put("/cart/items/1", json={"quantity": quantity}, headers=login(client)).status_code == 422


def test_checkout_takes_stock_once(client):
    who, before = login(client), stock(client)
    first, second = order(client, who), client.post("/orders", headers={**who, "Idempotency-Key": "k1"})
    assert (first.status_code, second.status_code) == (201, 200)
    assert first.json() == second.json()
    assert stock(client) == before - 2


def test_failed_checkout_changes_nothing(client):
    ravi, meena = login(client), login(client, "meena@example.com")
    client.put("/cart/items/1", json={"quantity": 1}, headers=ravi)
    client.put("/cart/items/9", json={"quantity": 1}, headers=ravi)
    assert order(client, meena, product=9, quantity=1).status_code == 201
    before = stock(client)
    assert client.post("/orders", headers={**ravi, "Idempotency-Key": "k1"}).status_code == 409
    assert stock(client) == before
    assert len(client.get("/cart", headers=ravi).json()["items"]) == 2


def test_orders_are_private(client):
    made = order(client, login(client)).json()
    assert client.get(f"/orders/{made['id']}", headers=login(client, "meena@example.com")).status_code == 404


def test_cancel_returns_stock_once(client):
    who, before = login(client), stock(client)
    made = order(client, who).json()
    codes = [client.post(f"/orders/{made['id']}/cancel", headers=who).status_code for _ in range(2)]
    assert codes == [200, 409]
    assert stock(client) == before


@pytest.mark.parametrize(("change", "code", "status"), [
    ({}, 200, "paid"), ({"amount": 100}, 200, "pending"), ({"secret": "guess"}, 401, "pending")])
def test_payment(client, change, code, status):
    who = login(client)
    made = order(client, who).json()
    assert pay(client, made, **change).status_code == code
    assert client.get(f"/orders/{made['id']}", headers=who).json()["status"] == status


def test_customer_is_not_the_shopkeeper(client):
    assert client.get("/admin/orders", headers=login(client)).status_code == 403


def test_old_orders_keep_their_price(client):
    who, kavi = login(client), login(client, "kavi@example.com", "admin-password")
    made = order(client, who).json()
    assert client.patch("/admin/products/1", json={"price_paise": 1}, headers=kavi).status_code == 200
    assert client.get(f"/orders/{made['id']}", headers=who).json() == made


def test_only_paid_orders_ship(client):
    kavi = login(client, "kavi@example.com", "admin-password")
    made = order(client, login(client)).json()
    assert client.post(f"/admin/orders/{made['id']}/ship", headers=kavi).status_code == 409
    pay(client, made)
    assert client.post(f"/admin/orders/{made['id']}/ship", headers=kavi).json()["status"] == "shipped"


def test_every_answer_has_a_request_id(client):
    assert client.get("/health").headers["x-request-id"] != client.get("/health").headers["x-request-id"]
