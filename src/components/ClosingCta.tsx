import Link from "next/link";
import type { SectionCopy } from "@/lib/homepage";
import { ArrowIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { localizePathname } from "@/i18n/pathname";
import type { StorefrontDictionary } from "@/i18n/dictionaries/types";

interface ClosingCtaProps {
  copy: SectionCopy;
  catalogUrl: string;
  locale: Locale;
  dictionary: StorefrontDictionary;
}

export default function ClosingCta({ copy, catalogUrl, locale, dictionary }: ClosingCtaProps) {
  return (
    <section className="section home-cta">
      <div className="shell">
        <div className="home-cta__card">
          <span className="home-cta__shape" />
          <div>
            <span className="kicker">{copy.eyebrow}</span>
            <h2 dangerouslySetInnerHTML={{ __html: copy.heading }} />
          </div>
          <Link className="button" href={localizePathname(catalogUrl, locale)}>
            {dictionary.ui.goToCatalog}
            <ArrowIcon />
          </Link>
        </div>
      </div>
    </section>
  );
}
