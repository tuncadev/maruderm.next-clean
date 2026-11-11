"""Focused T05 HTTP checks against a local production build, without a browser."""

import json
from pathlib import Path
import sys
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET


base = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3105"
assert urllib.parse.urlsplit(base).hostname in {"127.0.0.1", "localhost"}, "Local server only"
results = []


def read(path):
    try:
        response = urllib.request.urlopen(base + path, timeout=60)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        return response.status, response.headers, response.read().decode()


status, _, sitemap = read("/sitemap.xml")
assert status == 200
paths = [urllib.parse.urlsplit(node.text).path for node in ET.fromstring(sitemap).iter()
         if node.tag.endswith("}loc") and node.text]
category_path = next(path for path in paths if path.startswith("/catalog/"))

for path in ["/catalog/report-nonexistent-category",
             "/catalog/report-nonexistent-category?sort=popular",
             "/catalog/report-parent/report-nonexistent-category",
             "/catalog/%ZZ"]:
    status, headers, body = read(path)
    assert status == 404, (path, status)
    assert headers.get("X-Robots-Tag") == "noindex", path
    assert 'id="error-title"' in body and "Тут нічого немає" in body, path
    assert 'aria-label="Категорії каталогу"' in body and category_path in body, path
    assert "CollectionPage" not in body and "#collection" not in body, path
    results.append({"path": path, "status": status, "localized_recovery": True,
                    "category_links": True, "false_collection": False})

for path in ["/catalog", category_path, category_path + "?search=t05-no-matching-products-987654"]:
    status, _, body = read(path)
    assert status == 200, (path, status)
    assert 'id="error-title"' not in body, path
    if "?" in path:
        assert "product-grid-empty" in body and 'content="noindex' in body, path
    else:
        assert "CollectionPage" in body, path
    results.append({"path": path, "status": status})

output = Path("tmp/t05-category-http.json")
output.parent.mkdir(exist_ok=True)
output.write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n")
print(f"Passed {len(results)} local HTTP cases; evidence: {output}")
