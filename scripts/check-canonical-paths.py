"""Targeted HTTP acceptance checks against an already-built local storefront."""
import argparse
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


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="http://127.0.0.1:3132")
    args = parser.parse_args()
    opener = urllib.request.build_opener(NoRedirect)
    checks = []

    def get(path, expected, canonical=None):
        request = urllib.request.Request(args.base_url + path, headers={"User-Agent": "Mozilla/5.0"})
        try:
            response = opener.open(request, timeout=25)
        except urllib.error.HTTPError as error:
            response = error
        body = response.read().decode()
        location = urllib.parse.urlsplit(response.headers.get("Location", ""))
        result = {"path": path, "status": response.code, "target": location.path, "query": location.query}
        assert response.code == expected, result
        if canonical:
            match = re.search(r'<link rel="canonical" href="([^"]+)"', body)
            assert match and match.group(1) == "https://www.maruderm.com.ua" + canonical, result
            schemas = [json.loads(x) for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>', body)]
            flat = [v for x in schemas for v in (x if isinstance(x, list) else [x])]
            entity = next(x for x in flat if x.get("@type") in ["Product", "CollectionPage"])
            assert entity["url"] == "https://www.maruderm.com.ua" + canonical, result
            assert entity["@id"].startswith(entity["url"] + "#"), result
            breadcrumb = next(x for x in flat if x.get("@type") == "BreadcrumbList")
            assert breadcrumb["itemListElement"][-1]["item"] == entity["url"], result
            # Internal entity links must use the same slash policy as the sitemap.
            links = re.findall(r'href="([^"?#]+)', body)
            assert not any(re.match(r"/(?:ru/)?(?:tovar|catalog)/.+/$", link) for link in links), result
        if expected == 404:
            assert response.headers.get("X-Robots-Tag") == "noindex", result
            assert 'error-hero__code' in body, result
            assert not re.search(r'"@type":"(?:Product|CollectionPage)"', body), result
        checks.append(result)
        return body, result

    xml, _ = get("/sitemap.xml", 200)
    paths = [urllib.parse.urlsplit(e.text).path for e in ET.fromstring(xml).findall("{*}url/{*}loc")]
    entities = [p for p in paths if p.startswith(("/tovar/", "/catalog/"))]
    assert entities and all(not p.endswith("/") for p in entities)
    product = next(p for p in entities if p.startswith("/tovar/") and p.count("/") > 2)
    category = next(p for p in entities if p.startswith("/catalog/") and p.count("/") > 2)
    for path in [product, category]:
        get(path, 200, path)
        _, result = get(path + "/", 308)
        assert result["target"] == path, result
        base = "/" + path.split("/")[1]
        get(base + "/report-check/" + path.split("/")[-1], 404)
        get(base + "/report-check/" + path.split("/")[-1] + "/", 404)
        get(base + "/does-not-exist", 404)
        for slash in ["", "/"]:
            _, result = get(base + "/" + path.split("/")[-1] + slash + "?sort=price&skin-type=dry&skin-type=oily", 308)
            assert result["target"] == path and result["query"] == "sort=price&skin-type=dry&skin-type=oily", result
            body, _ = get(result["target"] + "?" + result["query"], 200)
            if base == "/catalog":
                assert "noindex" in body
    for suffix in ["", "/cocuk-gunes-kremleri", "/gunes-sonrasi-bakim", "/bronzlastiricilar", "/yuz-gunes-kremleri", "/vucut-gunes-kremleri"]:
        for slash in ["", "/"]:
            _, result = get("/catalog/gunes-bakim-urunleri" + suffix + slash, 308)
            get(result["target"], 200, result["target"])
    _, result = get("/ru" + product, 308)
    assert result["target"] == product, "Keep Ukrainian-only launch behavior"
    for path in ["/catalog/", "/cart/", "/api/search/", "/media/missing.webp/", "/robots.txt/"]:
        _, result = get(path + "?preserved=1", 308)
        assert result["target"] == path.rstrip("/") and result["query"] == "preserved=1", result
    evidence = Path(__file__).resolve().parents[1] / "tmp/t02-canonical-paths/http-checks.json"
    evidence.parent.mkdir(parents=True, exist_ok=True)
    evidence.write_text(json.dumps(checks, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"passed": len(checks), "sitemap_entity_urls": len(entities), "product": product, "category": category}, ensure_ascii=False))


if __name__ == "__main__":
    main()
