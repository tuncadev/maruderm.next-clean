import { fetchCachedGraphQL } from "@/lib/graphql";
import { proxyMediaUrls } from "@/lib/url";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";

export interface FooterLink {
  label: string;
  url: string;
}

export interface FooterData {
  tagline: string;
  description: string;
  catalogHeading: string;
  catalogLinks: FooterLink[];
  helpHeading: string;
  helpLinks: FooterLink[];
  subscribeHeading: string;
  subscribeDescription: string;
  legalLinks: FooterLink[];
  copyrightText: string;
  copyrightYear: number;
}

const FOOTER_QUERY = /* GraphQL */ `
  query MarudermFooter($language: String!) {
    marudermFooter(language: $language) {
      tagline
      description
      catalogHeading
      catalogLinks {
        label
        url
      }
      helpHeading
      helpLinks {
        label
        url
      }
      subscribeHeading
      subscribeDescription
      legalLinks {
        label
        url
      }
      copyrightText
      copyrightYear
    }
  }
`;

export async function getFooterData(language: Locale = DEFAULT_LOCALE): Promise<FooterData> {
  const data = await fetchCachedGraphQL<{ marudermFooter: FooterData }>(FOOTER_QUERY, {
    language,
  });

  return proxyMediaUrls(data.marudermFooter);
}
