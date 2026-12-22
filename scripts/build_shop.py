"""Pack the starter kit of the 10-day shop: python3 scripts/build_shop.py"""
import hashlib
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
kit = root / "scripts/shop/kit"


def kit_files():
    products = json.loads((kit / "products.json").read_text("utf-8"))
    sha = hashlib.sha256(json.dumps(products, sort_keys=True).encode()).hexdigest()
    for path in sorted(p for p in kit.iterdir() if p.is_file()):
        text = path.read_text("utf-8")
        yield path.name, text.replace("@PRODUCTS_SHA@", sha) if path.name == "check.py" else text


def build():
    target = root / "public/shop/shop.zip"
    target.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(target, "w") as archive:
        for name, text in kit_files():
            # A fixed date keeps the ZIP the same when nothing changed.
            archive.writestr(ZipInfo("kavi-shop/" + name), text.encode(), compress_type=ZIP_DEFLATED)
    return target


if __name__ == "__main__":
    print("Wrote", build().relative_to(root))
