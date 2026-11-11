import Link from "next/link";
import { getFooterData } from "@/lib/footer";
import { toInternalPath } from "@/lib/url";
import CookieSettingsButton from "@/components/consent/CookieSettingsButton";
import FooterSubscribeForm from "@/components/FooterSubscribeForm";
import PaymentBrands from "@/components/PaymentBrands";
import { getRequestLocale } from "@/i18n/request";
import { localizePathname } from "@/i18n/pathname";
import { SOCIAL_PROFILES } from "@/lib/seo";
import { BANK_RECIPIENT } from "@/lib/bank-details";
import { SELLER_PAGE_PATH } from "@/lib/seller";

function SocialIcon({ network }: { network: (typeof SOCIAL_PROFILES)[number]["label"] }) {
  if (network === "Instagram") {
    return (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" focusable="false">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (network === "TikTok") {
    const note = "M16.6 2H13v13.2a3.1 3.1 0 1 1-2.7-3.1V8.5a6.7 6.7 0 1 0 6.3 6.7V8.6a8.4 8.4 0 0 0 4.9 1.6V6.6A4.9 4.9 0 0 1 16.6 2Z";
    return (
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
        <path d={note} fill="#25f4ee" transform="translate(-0.7 -0.5)" />
        <path d={note} fill="#fe2c55" transform="translate(0.7 0.5)" />
        <path d={note} fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M13.5 22v-9h3l.5-3.5h-3.5V7.3c0-1 .3-1.8 1.8-1.8H17V2.3c-.3 0-1.3-.3-2.6-.3-2.7 0-4.4 1.6-4.4 4.6v2.9H7V13h3v9h3.5Z" />
    </svg>
  );
}

export default async function SiteFooter() {
  const locale = await getRequestLocale();
  const footer = await getFooterData(locale);

  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div className="footer-brand">
          <Link className="footer-logo" href={localizePathname("/", locale)} prefetch={false} aria-label="Maruderm">
            <span className="footer-logo__word">
              maru<span>·</span>derm
            </span>
            <span className="footer-logo__tagline">
              {locale === "ru" ? "природа встречается с наукой" : "природа зустрічається з наукою"}
            </span>
          </Link>
          <p>{footer.description}</p>
          <p>
            {locale === "ru" ? "Продавец: " : "Продавець: "}
            <Link href={localizePathname(SELLER_PAGE_PATH, locale)} prefetch={false}>
              {BANK_RECIPIENT.name}
            </Link>
            <br />
            {locale === "ru" ? "ЕГРПОУ: " : "ЄДРПОУ: "}{BANK_RECIPIENT.edrpou}
          </p>
          <nav className="footer-socials" aria-label={locale === "ru" ? "Мы в социальных сетях" : "Ми в соціальних мережах"}>
            {SOCIAL_PROFILES.map((profile) => (
              <a
                key={profile.label}
                href={profile.url}
                data-network={profile.label.toLowerCase()}
                aria-label={profile.label}
                title={profile.label}
                target="_blank"
                rel="noopener noreferrer"
              >
                <SocialIcon network={profile.label} />
              </a>
            ))}
          </nav>
          <div className="footer-payments">
            <PaymentBrands locale={locale} />
          </div>
        </div>
        <div>
          <h3>{footer.catalogHeading}</h3>
          {footer.catalogLinks.map((link) => (
            <Link key={link.url} href={localizePathname(toInternalPath(link.url), locale)} prefetch={false}>
              {link.label}
            </Link>
          ))}
          <CookieSettingsButton />
        </div>
        <div>
          <h3>{footer.helpHeading}</h3>
          <Link href={localizePathname(SELLER_PAGE_PATH, locale)} prefetch={false}>
            {locale === "ru" ? "О продавце" : "Про продавця"}
          </Link>
          <Link href={localizePathname("/hair-analysis", locale)} prefetch={false}>
            {locale === "ru" ? "Диагностика волос" : "Діагностика волосся"}
          </Link>
          {footer.helpLinks.map((link) => (
            <Link key={link.label} href={localizePathname(toInternalPath(link.url), locale)} prefetch={false}>
              {link.label}
            </Link>
          ))}
        </div>
        <div className="footer-subscribe">
          <h3>{footer.subscribeHeading}</h3>
          <p>{footer.subscribeDescription}</p>
          <FooterSubscribeForm />
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>
          © {footer.copyrightYear} {footer.copyrightText}
        </span>
        <div>
          {footer.legalLinks.map((link) => (
            <Link key={link.url} href={localizePathname(toInternalPath(link.url), locale)} prefetch={false}>
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
