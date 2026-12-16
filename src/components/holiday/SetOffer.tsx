"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { CartIcon, CheckIcon } from "@/components/icons";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { useConsent } from "@/components/consent/ConsentProvider";
import { sendAnalyticsEvent } from "@/lib/analytics";
import { holidayLink, holidayTracking, type HolidayPlacement } from "@/lib/holidayLinks";
import type { Locale } from "@/i18n/config";
import { products, productNames, type HolidaySet } from "./sets";
import styles from "./holiday.module.css";

function money(amount: number) {
  return amount.toLocaleString("uk-UA") + " ₴";
}

function Price({ set }: { set: HolidaySet }) {
  const discount = Math.floor(((set.regular - set.price) * 100) / set.regular);
  return (
    <div className={styles.price}>
      <strong>{money(set.price)}</strong>
      <s>{money(set.regular)}</s>
      <span>−{discount}%</span>
    </div>
  );
}

type Props = {
  set: HolidaySet;
  locale: Locale;
  placement: HolidayPlacement;
  onOpenChange?: (open: boolean) => void;
};

export default function SetOffer({ set, locale, placement, onOpenChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = `holiday-set-title-${set.slug}`;
  const { choices } = useConsent();
  const ru = locale === "ru";
  const { dictionary } = useStorefrontI18n();
  const { addHolidaySet, ready, pending } = useCart();
  const [result, setResult] = useState<{
    slug: string;
    status: "pending" | "added" | "unavailable" | "failed";
  } | null>(null);
  const status = result?.slug === set.slug ? result.status : null;

  async function addSet() {
    if (pending || !ready || status === "pending") return;
    setResult({ slug: set.slug, status: "pending" });
    const outcome = await addHolidaySet(set.slug);
    setResult({ slug: set.slug, status: outcome });
    if (outcome === "added" && choices.analytics) {
      void sendAnalyticsEvent({
        eventType: "add_to_cart",
        path: window.location.pathname,
        objectType: "product",
        objectName: set.title[locale].replace("|", " "),
        utm: holidayTracking(placement, set.slug),
      });
    }
  }

  return (
    <div className={styles.offer}>
      <Price set={set} />
      <button
        className={styles.details}
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          if (!pending) setResult(null);
          dialog.current?.showModal();
          onOpenChange?.(true);
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        >
          <path d="M2 8h20v4H2zM4 12v9h16v-9M12 8v13m0-13C-2 8 7-5 12 8Zm0 0c14 0 5-13 0 0Z" />
        </svg>
        {ru ? "Показать состав набора" : "Показати склад набору"}
      </button>
      <dialog
        ref={dialog}
        className={styles.modal}
        aria-labelledby={titleId}
        onClose={() => onOpenChange?.(false)}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const { left, top, right, bottom } = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < left ||
            event.clientX > right ||
            event.clientY < top ||
            event.clientY > bottom
          ) {
            event.currentTarget.close();
          }
        }}
      >
        <button
          className={styles.close}
          type="button"
          aria-label={ru ? "Закрыть" : "Закрити"}
          onClick={() => dialog.current?.close()}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5l14 14M19 5 5 19" />
          </svg>
        </button>
        <h2 id={titleId}>{set.title[locale].replace("|", " ")}</h2>
        <ol>
          {set.items.map(([id]) => (
            <li key={id}>
              <Image src={products[id].photo} alt="" width={62} height={62} unoptimized />
              {productNames[id][locale]}
            </li>
          ))}
        </ol>
        <Price set={set} />
        <p className={styles.saving}>
          {ru ? "Экономия" : "Економія"} {money(set.regular - set.price)}
        </p>
        {status === "added" ? (
          <Link className={styles.addSet} href={holidayLink(locale, "/cart", placement, set.slug)}>
            <CheckIcon /> {dictionary.cart.viewCart}
          </Link>
        ) : (
          <button
            type="button"
            className={styles.addSet}
            onClick={addSet}
            disabled={!ready || pending || status === "pending"}
            aria-busy={status === "pending"}
          >
            <CartIcon />
            {status === "pending"
              ? ru
                ? "Добавляем набор…"
                : "Додаємо набір…"
              : dictionary.product.addToCart}
          </button>
        )}
        <div role="status" aria-live="polite">
          {status === "added" && (
            <p className={styles.feedback}>
              {ru ? "Весь набор добавлен в корзину." : "Увесь набір додано до кошика."}
            </p>
          )}
          {status === "unavailable" && (
            <p className={styles.feedback}>
              {ru
                ? "Не удалось добавить полный набор. Проверьте наличие товаров и количество в корзине."
                : "Не вдалося додати повний набір. Перевірте наявність товарів і кількість у кошику."}
            </p>
          )}
          {status === "failed" && (
            <p className={styles.feedback}>
              {ru
                ? "Не удалось подтвердить добавление. Проверьте корзину перед повторной попыткой."
                : "Не вдалося підтвердити додавання. Перевірте кошик перед повторною спробою."}
            </p>
          )}
        </div>
      </dialog>
    </div>
  );
}
