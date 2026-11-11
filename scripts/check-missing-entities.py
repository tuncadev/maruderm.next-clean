"""T13 HTTP regression checks. Run the built app bound to 127.1.10.52:3133."""

import json
from pathlib import Path
import re
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


BASE = "http://127.1.10.52:3133"
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect)
results = []


def get(path, expected, *, rsc=False, https=False):
    headers = {"User-Agent": "Mozilla/5.0"}
    if rsc:
        headers["RSC"] = "1"
        # Next 16 validates the RSC cache key even without router-state headers.
        path += ("&" if "?" in path else "?") + "_rsc="
    if https:
        headers["X-Forwarded-Proto"] = "https"
    try:
        response = opener.open(urllib.request.Request(BASE + path, headers=headers), timeout=60)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        body = response.read().decode()
        result = {"path": path, "status": response.status, "rsc": rsc, "forwarded_https": https}
        assert response.status == expected, result
        if expected == 404:
            assert response.headers.get("X-Robots-Tag") == "noindex", result
            assert "Тут нічого немає" in body and "error-hero__code" in body, result
            assert not re.search(r'"@type"\s*:\s*"(?:Product|CollectionPage)"', body), result
            assert not any(text in body for text in ["ECONNREFUSED", "Failed to proxy", "stack trace"]), result
        results.append(result)
        return body, response.headers


xml, _ = get("/sitemap.xml", 200)
paths = [urllib.parse.urlsplit(e.text).path for e in ET.fromstring(xml).findall("{*}url/{*}loc")]
product = next(p for p in paths if p.startswith("/tovar/") and p.count("/") > 2)
category = next(p for p in paths if p.startswith("/catalog/") and p.count("/") > 2)
missing = [
    "/catalog/seo-check-missing-category",
    "/tovar/seo-check-missing-product",
    "/tovar/seo-check/delikatnyi-enzymnyi-fruktovyi-pilinh-pudra-60-h",
    "/catalog/seo-check/" + category.rsplit("/", 1)[1],
    "/tovar/seo-check/" + product.rsplit("/", 1)[1],
    "/catalog/%ZZ",
    "/tovar/%ZZ",
]
for path in missing:
    for rsc, https in [(False, False), (False, True), (True, True)]:
        get(path, 404, rsc=rsc, https=https)
    get(path + "/?preserved=1", 404)

query = "sort=price&skin-type=dry&skin-type=oily"
for path in [product, category]:
    for rsc in [False, True]:
        body, _ = get(path, 200, rsc=rsc, https=True)
        # RSC includes the unused not-found boundary even on successful pages.
        # Match rendered HTML, rather than text inside the serialized tree.
        if not rsc:
            assert 'id="error-title"' not in body
            expected_type = "Product" if path.startswith("/tovar/") else "CollectionPage"
            assert f'"@type":"{expected_type}"' in body
    alias = "/" + path.split("/")[1] + "/" + path.rsplit("/", 1)[1]
    for source in [path + "/", alias, alias + "/"]:
        for rsc in [False, True]:
            _, headers = get(source + "?" + query, 308, rsc=rsc)
            target = urllib.parse.urlsplit(headers["Location"])
            actual_query = urllib.parse.parse_qsl(target.query, keep_blank_values=True)
            actual_query = [(key, value) for key, value in actual_query if key != "_rsc"]
            assert target.path == path and actual_query == urllib.parse.parse_qsl(query), source

# Keep the launch flag off: Russian routes continue to redirect to Ukrainian.
_, headers = get("/ru" + missing[0] + "?preserved=1", 308)
target = urllib.parse.urlsplit(headers["Location"])
assert target.path == missing[0] and target.query == "preserved=1"
output = Path(__file__).resolve().parents[1] / "tmp/t13-missing-entities/http-checks.json"
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n")
print(f"Passed {len(results)} HTTP cases on the hosting-style loopback binding")
