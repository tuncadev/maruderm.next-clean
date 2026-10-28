import Link from "next/link";
import { getFooterData } from "@/lib/footer";
import { toInternalPath } from "@/lib/url";
import CookieSettingsButton from "@/components/consent/CookieSettingsButton";
import FooterSubscribeForm from "@/components/FooterSubscribeForm";
import PaymentBrands from "@/components/PaymentBrands";
import { getRequestLocale } from "@/i18n/request";
import { localizePathname } from "@/i18n/pathname";
import { SOCIAL_PROFILES } from "@/lib/seo";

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
          <nav className="footer-socials" aria-label={locale === "ru" ? "Мы в социальных сетях" : "Ми в соціальних мережах"}>
            {SOCIAL_PROFILES.map((profile) => (
              <a key={profile.label} href={profile.url} target="_blank" rel="noopener noreferrer">
                {profile.label}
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
