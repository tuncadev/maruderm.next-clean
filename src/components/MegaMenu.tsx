"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import type { MegaMenuItem } from "@/lib/header";
import { toInternalPath } from "@/lib/url";
import { ChevronIcon, CloseIcon, MenuIcon } from "@/components/icons";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

export default function MegaMenu({ items }: { items: MegaMenuItem[] }) {
  const { locale, dictionary } = useStorefrontI18n();
  const labels = dictionary.navigation;
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const openMobileMenu = () => setMobileOpen(true);
    window.addEventListener("maruderm:open-mobile-menu", openMobileMenu);

    return () => window.removeEventListener("maruderm:open-mobile-menu", openMobileMenu);
  }, []);

  if (items.length === 0) {
    return null;
  }

  const toggle = (slug: string) => {
    setOpenSlug((current) => (current === slug ? null : slug));
  };

  const closeAll = () => {
    setMobileOpen(false);
    setOpenSlug(null);
  };

  return (
    <div className="maruderm-menu">
      <button
        type="button"
        className="maruderm-menu__toggle"
        aria-label={labels.openMenu}
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen(true)}
      >
        <MenuIcon />
      </button>

      <nav
        className={`maruderm-menu__nav${mobileOpen ? " is-open" : ""}`}
        aria-label={labels.productCatalog}
      >
        <div className="maruderm-menu__mobile-head">
          <span>{dictionary.common.catalog}</span>
          <button type="button" aria-label={labels.closeMenu} onClick={closeAll}>
            <CloseIcon />
          </button>
        </div>

        <div className="maruderm-menu__inner">
          {items.map((item) => (
            <div
              key={item.slug}
              className={`maruderm-menu__item${item.slug === openSlug ? " is-open" : ""}`}
            >
              <div className="maruderm-menu__trigger">
                <Link href={localizePathname(toInternalPath(item.url), locale)} prefetch={false} onClick={closeAll}>
                  {item.name}
                </Link>
                {item.groups.length > 0 && (
                  <button
                    type="button"
                    aria-label={labels.openSubcategories}
                    aria-expanded={item.slug === openSlug}
                    onClick={() => toggle(item.slug)}
                  >
                    <ChevronIcon />
                  </button>
                )}
              </div>

              {item.groups.length > 0 && (
                <div className="maruderm-menu__dropdown">
                  <div className="maruderm-menu__dropdown-inner shell">
                    <div
                      className={`maruderm-menu__intro maruderm-menu__intro--${item.tone}`}
                      style={
                        item.imageUrl
                          ? ({ "--menu-art": `url('${item.imageUrl}')` } as CSSProperties)
                          : undefined
                      }
                    >
                      <span>{item.eyebrow}</span>
                      <strong>{item.title}</strong>
                      <Link href={localizePathname(toInternalPath(item.url), locale)} prefetch={false} onClick={closeAll}>
                        {labels.viewAll} →
                      </Link>
                    </div>
                    {item.groups.map((group) => (
                      <div className="maruderm-menu__group" key={group.label}>
                        <span>{group.label}</span>
                        {group.items.map((link) => (
                          <Link key={link.url} href={localizePathname(toInternalPath(link.url), locale)} prefetch={false} onClick={closeAll}>
                            {link.name}
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}

          <Link className="maruderm-menu__accent" href={localizePathname("/catalog", locale)} prefetch={false} onClick={closeAll}>
            {labels.allProducts}
          </Link>
        </div>
      </nav>

      <button
        type="button"
        className={`maruderm-menu__overlay${mobileOpen ? " is-open" : ""}`}
        aria-label={labels.closeMenu}
        onClick={closeAll}
      />
    </div>
  );
}
