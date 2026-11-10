import { bodyGuides } from "./body";
import { hairGuides } from "./hair";
import { makeupGuides } from "./makeup";
import { skinGuides } from "./skin";
import { sunGuides } from "./sun";
import type { CategoryGuideContent } from "./types";

// Owner scope: Ukrainian guides for every existing category, 10 November 2026.
// Selection advice is authored per category. Product facts/links remain catalog
// data; no review date, medical outcome, bestseller or stock claim is invented.
export const categoryGuides = {
  ...bodyGuides,
  ...hairGuides,
  ...makeupGuides,
  ...skinGuides,
  ...sunGuides,
};

export const CLEANSING_CATEGORY_SLUG = "zasoby-dlya-ochyshhennya-oblychchya";
export const CLEANSING_CATEGORY_INTRO = categoryGuides[CLEANSING_CATEGORY_SLUG].intro;

export function getCategoryGuide(slug: string | null): CategoryGuideContent | undefined {
  return slug && Object.hasOwn(categoryGuides, slug)
    ? categoryGuides[slug as keyof typeof categoryGuides]
    : undefined;
}

export function categoryGuideAnchor(slug: string): string {
  // Preserve the already shared cleansing-page anchor.
  return slug === CLEANSING_CATEGORY_SLUG ? "yak-obraty-ochyshchennia" : "yak-obraty-zasib";
}
