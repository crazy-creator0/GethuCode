"""A pretend payment company. No real money moves.

It sends the same kind of signed message that a real one sends:
    python pay.py ORDER_ID AMOUNT_IN_PAISE
    python pay.py ORDER_ID AMOUNT_IN_PAISE evt-1     (choose the event ID, to send it twice)

It reads SHOP_PAY_SECRET from your .env file. Your shop must be running on port 8000.
"""
import hashlib
import hmac
import json
import os
import sys
import urllib.error
import urllib.request
import uuid

from dotenv import load_dotenv

if len(sys.argv) not in (3, 4):
    sys.exit(__doc__)
load_dotenv(".env")
secret = os.environ.get("SHOP_PAY_SECRET")
if not secret:
    sys.exit("SHOP_PAY_SECRET is missing. Put it in your .env file.")

order_id = int(sys.argv[1]) if sys.argv[1].isdigit() else sys.argv[1]
event = {
    "event_id": sys.argv[3] if len(sys.argv) == 4 else f"evt-{uuid.uuid4().hex[:8]}",
    "type": "payment.captured",
    "order_id": order_id,
    "amount_paise": int(sys.argv[2]),
}
body = json.dumps(event).encode()
signature = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
request = urllib.request.Request(
    "http://127.0.0.1:8000/payments/webhook", data=body, method="POST",
    headers={"Content-Type": "application/json", "X-Shop-Signature": signature})
try:
    with urllib.request.urlopen(request, timeout=10) as response:
        print(response.status, response.read().decode())
except urllib.error.HTTPError as error:
    print(error.code, error.read().decode())
except urllib.error.URLError as error:
    sys.exit(f"Could not reach your shop on port 8000: {error.reason}")
