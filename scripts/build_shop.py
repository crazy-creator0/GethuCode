"""Pack the starter kits of the 10-day shop: python3 scripts/build_shop.py

scripts/shop/kit is the Python kit. Another language takes the files in SHARED from it, and adds its own folder.
"""
import hashlib
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
shop = root / "scripts/shop"
SHARED = ("check.py", "products.json", "PLAN.md", ".env.example")
# language: (own folder, ZIP, how the checker starts the shop)
KITS = {
    "python": ("kit", "shop.zip", "python -m uvicorn app:app --host 127.0.0.1 --port PORT"),
    "node": ("kit-node", "shop-node.zip", "node app.js"),
    "php": ("kit-php", "shop-php.zip", "php -S 127.0.0.1:PORT -t public public/index.php"),
}


def kit_files(language="python"):
    folder, _, start = KITS[language]
    paths = {path.name: path for path in (shop / folder).iterdir() if path.is_file()}
    paths.update((name, shop / "kit" / name) for name in SHARED)
    products = json.loads(paths["products.json"].read_text("utf-8"))
    sha = hashlib.sha256(json.dumps(products, sort_keys=True).encode()).hexdigest()
    for name, path in sorted(paths.items()):
        text = path.read_text("utf-8")
        if name == "check.py":
            text = text.replace("@PRODUCTS_SHA@", sha).replace("@LANGUAGE@", language).replace("@START@", start)
        yield name, text


def build(language):
    target = root / "public/shop" / KITS[language][1]
    target.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(target, "w") as archive:
        for name, text in kit_files(language):
            # A fixed date keeps the ZIP the same when nothing changed.
            archive.writestr(ZipInfo("kavi-shop/" + name), text.encode(), compress_type=ZIP_DEFLATED)
    return target


if __name__ == "__main__":
    for language in KITS:
        print("Wrote", build(language).relative_to(root))
