"""T14 targeted GET checks against a production build; no browser or data writes."""

from html.parser import HTMLParser
import json
from pathlib import Path
import urllib.error
import urllib.parse
import urllib.request


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


class Markup(HTMLParser):
    def __init__(self, body):
        super().__init__()
        self.canonicals = []
        self.robots = []
        self.recovery = False
        self.feed(body)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonicals.append(attrs.get("href"))
        if tag == "meta" and attrs.get("name") == "robots":
            self.robots.append(attrs.get("content", ""))
        if attrs.get("id") == "error-title":
            self.recovery = True


BASE = "http://127.1.10.52:3133"
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect)
results = []


def get(path, expected, *, rsc=False, https=False, target=None, canonical=None):
    headers = {"User-Agent": "Mozilla/5.0"}
    if rsc:
        headers["RSC"] = "1"
        path += ("&" if "?" in path else "?") + "_rsc="
    if https:
        headers["X-Forwarded-Proto"] = "https"
    try:
        response = opener.open(urllib.request.Request(BASE + path, headers=headers), timeout=60)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        body = response.read().decode("utf-8", errors="replace")
        result = {"path": path, "status": response.status, "rsc": rsc, "https": https}
        assert response.status == expected, result
        markup = Markup(body) if not rsc else None
        if expected == 404:
            assert response.headers.get("X-Robots-Tag") == "noindex", result
            assert "Тут нічого немає" in body and "error-hero__code" in body, result
            assert not any(value in body for value in [
                '"@type":"WebPage"', '"@type":"Product"',
                '"@type":"CollectionPage"', '"@type":"BreadcrumbList"',
                "ECONNREFUSED", "Failed to proxy", "stack trace",
            ]), result
            if markup:
                assert markup.recovery and not markup.canonicals, result
                assert any("noindex" in value for value in markup.robots), result
            result["noindex"] = True
        if canonical:
            assert markup and not markup.recovery, result
            assert markup.canonicals == ["https://www.maruderm.com.ua" + canonical], result
            result["canonical"] = markup.canonicals[0]
        if target:
            actual = urllib.parse.urlsplit(response.headers["Location"])
            query = [(k, v) for k, v in urllib.parse.parse_qsl(actual.query, keep_blank_values=True) if k != "_rsc"]
            wanted = urllib.parse.urlsplit(target)
            assert actual.path == wanted.path and query == urllib.parse.parse_qsl(wanted.query), result
            result["target"] = target
        results.append(result)


missing = ["/seo-check-missing-page", "/t14-nonexistent-c7e29b6f"]
query = "?probe=1&probe=2"
for path in missing:
    for suffix in ["", query]:
        for rsc, https in [(False, False), (False, True), (True, True)]:
            get(path + suffix, 404, rsc=rsc, https=https)
    get(path + "/" + query, 308, target=path + query)
    get(path + "/" + query, 308, rsc=True, target=path + query)
    get("/ru" + path + query, 308, target=path + query)
    get(path + "?lang=ru&probe=1", 308, target=path + "?probe=1")

for path in ["/dostavka-i-oplata", "/povernennya", "/kontakty", "/faq",
             "/umovy-ta-konfidentsiinist", "/public-offer", "/pro-prodavtsia"]:
    get(path, 200, canonical=path)
    get(path + "/" + query, 308, target=path + query)

for alias in ["/terms-and-privacy", "/polityka-konfidenczijnosti"]:
    get(alias + query, 308, target="/umovy-ta-konfidentsiinist" + query)
get("/shop-checkout" + query, 307, target="/checkout")
for path in ["/site.webmanifest", "/favicon-16x16.png", "/android-chrome-192x192.png"]:
    get(path, 200)
# Shared entity recovery must still work after general-slug validation is added.
for path in ["/catalog/seo-check-missing-category", "/tovar/seo-check-missing-product"]:
    get(path, 404)

output = Path(__file__).resolve().parents[1] / "tmp/t14-general-page-404/http-checks.json"
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n")
print(f"Passed {len(results)} targeted HTTP cases on {BASE}")
