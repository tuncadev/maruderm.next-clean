import Link from "next/link";
import type { CategoryCard, SectionCopy } from "@/lib/homepage";
import { toInternalPath, imageDimensions } from "@/lib/url";
import type { Locale } from "@/i18n/config";
import { localizePathname } from "@/i18n/pathname";
import type { StorefrontDictionary } from "@/i18n/dictionaries/types";

interface EditorialProps {
  categories: CategoryCard[];
  copy: SectionCopy;
  locale: Locale;
  dictionary: StorefrontDictionary;
}

export default function Editorial({ categories, copy, locale, dictionary }: EditorialProps) {
  if (categories.length === 0) {
    return null;
  }

  const primary = categories[0];
  const secondary = categories[1] ?? primary;

  return (
    <section className="section editorial">
      <div className="shell editorial__grid">
        <Link
          className="editorial-story editorial-story--large"
          href={localizePathname(toInternalPath(primary.url), locale)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={primary.imageUrl} alt={primary.name} loading="lazy" {...imageDimensions(primary.imageUrl)} />
          <span className="editorial-story__shade" />
          <span className="editorial-story__copy">
            <small>{copy.eyebrow || dictionary.ui.dailyRitual}</small>
            <strong
              dangerouslySetInnerHTML={{
                __html: copy.heading || dictionary.ui.careForSkin,
              }}
            />
            <span>{dictionary.ui.openSelection}</span>
          </span>
        </Link>
        <div className="editorial__stack">
          <article className="manifesto">
            <span>{locale === "ru" ? "заметки maruderm" : "нотатки maruderm"}</span>
            <h2>
              {dictionary.ui.fewerSteps}
              <br />
              {dictionary.ui.moreMeaning}
            </h2>
            <p>
              {copy.description ||
                dictionary.ui.routineNotTrends}
            </p>
          </article>
          <Link
            className="editorial-story editorial-story--small"
            href={localizePathname(toInternalPath(secondary.url), locale)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={secondary.imageUrl}
              alt={secondary.name}
              loading="lazy"
              {...imageDimensions(secondary.imageUrl)}
            />
            <span className="editorial-story__shade" />
            <span className="editorial-story__copy">
              <small>{dictionary.ui.colorAndCare}</small>
              <strong>{secondary.name}</strong>
              <span>{dictionary.ui.view}</span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
