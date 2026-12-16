"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import CartSetProducts from "@/components/cart/CartSetProducts";
import { toInternalPath, imageDimensions } from "@/lib/url";
import { CartIcon } from "@/components/icons";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";
import RecoveryMessage from "@/components/errors/RecoveryMessage";

export default function CartWidget() {
  const { cart, pending, removeItem, error } = useCart();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { locale, dictionary } = useStorefrontI18n();
  const labels = dictionary.cart;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="header-cart" ref={containerRef}>
      <button
        type="button"
        className="header-cart__trigger"
        aria-label={labels.label}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <CartIcon />
        {cart.itemsCount > 0 && <span className="action-count">{cart.itemsCount}</span>}
      </button>

      <aside className="header-cart__dropdown" hidden={!open}>
        <header className="header-cart__heading">
          <strong>{labels.title}</strong>
          <span>{cart.itemsCount > 0 ? `${cart.itemsCount} ${labels.items}` : labels.emptyShort}</span>
        </header>

        {error && <RecoveryMessage locale={locale} />}
        {cart.items.length === 0 ? (
          !error && <p className="header-cart__empty">{labels.empty}</p>
        ) : (
          <>
            <div className="header-cart__items">
              {cart.items.map((item) => "members" in item ? (
                <CartSetProducts key={item.key} set={item} />
              ) : (
                <article className="header-cart__item" key={item.key}>
                  <Link className="header-cart__image" href={localizePathname(toInternalPath(item.permalink), locale)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image} alt={item.name} {...imageDimensions(item.image)} />
                  </Link>
                  <div className="header-cart__item-copy">
                    <Link href={localizePathname(toInternalPath(item.permalink), locale)}>{item.name}</Link>
                    <span>
                      {item.quantity} × {item.priceHtml}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label={`${labels.removeItem}: ${item.name}`}
                    disabled={pending}
                    onClick={() => removeItem(item.key)}
                  >
                    ×
                  </button>
                </article>
              ))}
            </div>
            <footer className="header-cart__footer">
              {cart.setDiscountHtml && (
                <div className="header-cart__total header-cart__discount">
                  <span>{dictionary.ui.setDiscount}</span>
                  <strong>−{cart.setDiscountHtml}</strong>
                </div>
              )}
              <div className="header-cart__total">
                <span>{labels.total}</span>
                <strong>{cart.totalHtml}</strong>
              </div>
              <div className="header-cart__actions">
                <Link
                  className="header-cart__button header-cart__button--primary"
                  href={localizePathname("/cart", locale)}
                  onClick={() => setOpen(false)}
                >
                  <span>{labels.viewCart}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
