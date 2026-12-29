"use client";

import { useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";

/** Goods subtotal, coupon discounts, amount to pay and the promo-code form. */
export default function CartTotals() {
  const { cart, pending, applyCoupon, removeCoupon } = useCart();
  const { dictionary, locale } = useStorefrontI18n();
  const labels = dictionary.ui;
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<{ text: string; success: boolean } | null>(null);
  const hasDiscount = cart.coupons.length > 0 || Boolean(cart.setDiscountHtml);

  async function handleApply() {
    if (!code.trim()) return;

    const outcome = await applyCoupon(code);
    if (outcome === "applied") setCode("");
    setMessage({
      text: outcome === "applied" ? labels.promoApplied : outcome === "rejected" ? labels.promoRejected : labels.promoFailed,
      success: outcome === "applied",
    });
  }

  async function handleRemove(couponCode: string) {
    setMessage(null);
    if (!(await removeCoupon(couponCode))) setMessage({ text: labels.promoFailed, success: false });
  }

  return (
    <>
      <div className="cart-summary__row">
        <span>{labels.goods} ({cart.itemsCount})</span>
        <strong>{hasDiscount ? cart.subtotalHtml : cart.totalHtml}</strong>
      </div>
      {cart.setDiscountHtml && (
        <div className="cart-summary__row cart-summary__discount">
          <span>{labels.setDiscount}</span>
          <strong>−{cart.setDiscountHtml}</strong>
        </div>
      )}
      {cart.coupons.map((coupon) => {
        const isAzelaicDuo = coupon.code === "maruderm-azelaic-duo-auto";
        return (
          <div className="cart-summary__row cart-summary__discount" key={coupon.code}>
            <span>
              {isAzelaicDuo
                ? (locale === "ru" ? "Скидка на азелаиновый дуэт" : "Знижка на азелаїновий дует")
                : `${labels.discount} · ${coupon.code.toUpperCase()}`}
              {!isAzelaicDuo && (
                <button
                  type="button"
                  aria-label={`${labels.removePromo} ${coupon.code.toUpperCase()}`}
                  disabled={pending}
                  onClick={() => handleRemove(coupon.code)}
                >
                  ×
                </button>
              )}
            </span>
            <strong>−{coupon.discountHtml}</strong>
          </div>
        );
      })}
      {hasDiscount && (
        <div className="cart-summary__row cart-summary__total">
          <span>{labels.toPay}</span>
          <strong>{cart.totalHtml}</strong>
        </div>
      )}
      {/* Not a <form>: on checkout this sits beside the order form. */}
      <div className="promo-form">
        <label htmlFor="promo-code">{labels.promoCode}</label>
        <div>
          <input
            id="promo-code"
            value={code}
            placeholder={labels.promoPlaceholder}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            onChange={(event) => setCode(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void handleApply();
              }
            }}
          />
          <button type="button" disabled={pending || !code.trim()} onClick={() => void handleApply()}>
            {labels.applyPromo}
          </button>
        </div>
        <p className={message?.success ? "is-success" : undefined} aria-live="polite">{message?.text}</p>
      </div>
    </>
  );
}
