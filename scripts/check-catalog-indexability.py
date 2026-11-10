#!/usr/bin/env python3
"""T03: check rendered catalog SEO signals against a local production build."""

import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlencode, urlsplit
from urllib.request import urlopen
from xml.etree import ElementTree


BASE = "http://127.0.0.1:3113"


class Signals(HTMLParser):
    def __init__(self):
        super().__init__()
        self.robots = {}
        self.canonical = None
        self.schemas = []
        self.script = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta" and attrs.get("name") in {"robots", "googlebot"}:
            self.robots[attrs["name"]] = set(attrs.get("content", "").split(", "))
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonical = attrs.get("href")
        if tag == "script" and attrs.get("type") == "application/ld+json":
            self.script = ""

    def handle_data(self, data):
        if self.script is not None:
            self.script += data

    def handle_endtag(self, tag):
        if tag == "script" and self.script is not None:
            data = json.loads(self.script)
            self.schemas.extend(data if isinstance(data, list) else [data])
            self.script = None


def read(path):
    with urlopen(BASE + path, timeout=60) as response:
        assert response.status == 200, (path, response.status)
        parser = Signals()
        parser.feed(response.read().decode())
        return parser


def main():
    with urlopen(BASE + "/sitemap.xml", timeout=60) as response:
        sitemap = ElementTree.fromstring(response.read())
    category = next(
        urlsplit(node.text).path.rstrip("/")
        for node in sitemap.iter()
        if node.tag.endswith("}loc") and "/catalog/" in (node.text or "")
    )
    # Cover every filter name in catalogFilters.ts, both search aliases, sort,
    # empty/repeated values, unknown names and tracking lookalikes.
    excluded = [
        [("category", "face")], [("skin-type", "dry")],
        [("concern", "acne")], [("hair-need", "repair")],
        [("price", "0-500")], [("search", "cream")], [("s", "cream")],
        [("sort", "price-asc")], [("sort", "popular")],
        [("search", "")], [("search", ""), ("search", "cream")],
        [("unreviewed-filter", "value")], [("utm", "value")],
        [("gclid_extra", "value")],
    ]
    tracking = [("utm_source", "seo-report"), ("utm_campaign", "t03")]
    clicks = [
        "gclid", "dclid", "gbraid", "wbraid", "srsltid", "fbclid",
        "msclkid", "ttclid", "twclid", "li_fat_id", "yclid",
    ]
    cases = [("clean", [], True), ("utm", tracking, True)]
    cases += [(name, [(name, "test")], True) for name in clicks]
    cases += [("tracking-empty-repeated", [("utm_source", ""), ("utm_source", "a"),
                                              ("gclid", ""), ("gclid", "b")], True)]
    for params in excluded:
        cases += [("state", params, False), ("mixed", tracking + params, False)]

    evidence = []
    for path in ["/catalog", category]:
        baseline = read(path)
        assert baseline.canonical, path
        assert not urlsplit(baseline.canonical).query, path
        assert any(schema.get("@type") == "CollectionPage" for schema in baseline.schemas), path
        for name, params, indexable in cases:
            request = path + ("?" + urlencode(params) if params else "")
            actual = read(request)
            assert actual.canonical == baseline.canonical, request
            for robot in ["robots", "googlebot"]:
                expected = "index" if indexable else "noindex"
                assert expected in actual.robots.get(robot, set()), (request, actual.robots)
                assert "follow" in actual.robots[robot], request
                assert ("noindex" if indexable else "index") not in actual.robots[robot], request
            if indexable:
                assert actual.schemas == baseline.schemas, request
            else:
                assert not any(schema.get("@type") == "CollectionPage" for schema in actual.schemas), request
            evidence.append({"path": request, "case": name, "indexable": indexable,
                             "canonical": actual.canonical, "status": 200})

    output = Path(__file__).resolve().parents[1] / "tmp/t03-indexability/http-checks.json"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(evidence, ensure_ascii=False, indent=2) + "\n")
    print(f"Passed {len(evidence)} rendered SEO checks across catalog and category.")


if __name__ == "__main__":
    main()
