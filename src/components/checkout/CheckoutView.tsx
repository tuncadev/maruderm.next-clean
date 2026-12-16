"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import { useConsent } from "@/components/consent/ConsentProvider";
import { existingAnalyticsSession } from "@/lib/analytics";
import CartTotals from "@/components/cart/CartTotals";
import CartSetProducts from "@/components/cart/CartSetProducts";
import PaymentBrands, { PaymentProviderLogo, type PaymentProvider } from "@/components/PaymentBrands";
import { updateCheckoutAddressAction, selectShippingRateAction, submitCheckoutAction } from "@/app/actions/checkout";
import NovaPoshtaPicker from "@/components/checkout/NovaPoshtaPicker";
import PhoneField from "@/components/forms/PhoneField";
import { validPhone } from "@/lib/phone-countries";
import { imageDimensions } from "@/lib/url";
import type { Address } from "@/lib/cart";
import type { NovaPoshtaCity, NovaPoshtaWarehouse } from "@/lib/novaPoshta";
import { bankDetailRows } from "@/lib/bank-details";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";
import RecoveryMessage from "@/components/errors/RecoveryMessage";
import { storefrontErrorCopy } from "@/lib/storefrontError";

type ShippingMethod = "nova_poshta" | "local_pickup";
type PaymentMethod = "hutko" | "novapay-gateway" | "cod" | "bacs";

const ONLINE_PAYMENT_PROVIDERS: Partial<Record<PaymentMethod, PaymentProvider>> = {
  hutko: "hutko",
  "novapay-gateway": "novapay",
};

const LATIN_LETTERS = /[a-zA-Z]/;

function hasLatinChars(value: string): boolean {
  return LATIN_LETTERS.test(value);
}

const PICKUP_ADDRESS = {
  address1: 'просп. Полковника Гуляєва, 107/1, ТРЦ "Маяк А1", 6 поверх, офіс 602',
  address2: "Одеський район",
  city: "с. Лиманка",
  state: "UA51",
  postcode: "67809",
};

function emptyAddress(seed: { firstName: string; lastName: string; email: string }): Address {
  return {
    firstName: seed.firstName,
    lastName: seed.lastName,
    company: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    postcode: "",
    country: "UA",
    email: seed.email,
    phone: "",
  };
}

export default function CheckoutView({
  initialContact,
}: {
  initialContact: { firstName: string; lastName: string; email: string };
}) {
  const { cart, ready, refresh, removeItem, pending: cartPending, error: cartError } = useCart();
  const { locale, dictionary } = useStorefrontI18n();
  const { choices } = useConsent();
  const labels = dictionary.ui;
  // Display order is fixed by the owner (2026-10-30); Woo decides availability only.
  const supportedPaymentMethods: { id: PaymentMethod; title: string; description: string }[] = [
    { id: "hutko", title: labels.cardOnline, description: labels.cardOnlineDescription },
    { id: "novapay-gateway", title: labels.cardOnline, description: labels.novaPayOnlineDescription },
    { id: "bacs", title: labels.bankTransfer, description: labels.bankTransferDescription },
    { id: "cod", title: labels.cashOnDelivery, description: labels.cashOnDeliveryDescription },
  ];
  const paymentMethods = supportedPaymentMethods.filter((method) => cart.paymentMethods.includes(method.id));
  const router = useRouter();
  const [form, setForm] = useState<Address>(() => emptyAddress(initialContact));
  const [patronymic, setPatronymic] = useState("");
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("nova_poshta");
  const [selectedPaymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const paymentMethod = paymentMethods.find((method) => method.id === selectedPaymentMethod)?.id
    ?? paymentMethods[0]?.id;
  const [npCity, setNpCity] = useState<NovaPoshtaCity | null>(null);
  const [npWarehouse, setNpWarehouse] = useState<NovaPoshtaWarehouse | null>(null);
  const [pending, setPending] = useState(false);
  const [phoneChecked, setPhoneChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setField(field: keyof Address, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  const requiresCyrillicName = shippingMethod === "nova_poshta";
  const firstNameHasLatin = requiresCyrillicName && hasLatinChars(form.firstName);
  const lastNameHasLatin = requiresCyrillicName && hasLatinChars(form.lastName);
  const patronymicHasLatin = requiresCyrillicName && hasLatinChars(patronymic);
  const hasNameError = firstNameHasLatin || lastNameHasLatin || patronymicHasLatin;
  const phoneInvalid = phoneChecked && !validPhone(form.phone);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (shippingMethod === "nova_poshta" && (!npCity || !npWarehouse)) {
      setError(labels.chooseNpLocation);
      return;
    }

    if (hasNameError) {
      setError(labels.cyrillicNameError);
      return;
    }

    if (!validPhone(form.phone)) {
      setPhoneChecked(true);
      return;
    }

    setPending(true);

    try {
      const lastName = patronymic.trim() ? `${form.lastName} ${patronymic.trim()}` : form.lastName;
      const address: Address =
        shippingMethod === "nova_poshta"
          ? {
              ...form,
              lastName,
              city: npCity?.name ?? "",
              address1: npWarehouse?.name ?? "",
              address2: "",
              state: npCity?.state ?? "",
              postcode: "",
              country: "UA",
            }
          : { ...form, lastName, ...PICKUP_ADDRESS, country: "UA" };

      const updatedCart = await updateCheckoutAddressAction({ billing: address, shipping: address });

      const ratePrefix = shippingMethod === "nova_poshta" ? "nova_poshta_shipping" : "local_pickup";
      const rate = updatedCart.shippingRates.find((item) => item.rateId.startsWith(ratePrefix));

      if (!rate) {
        setError(labels.unavailableShipping);
        return;
      }

      const cartWithShipping = await selectShippingRateAction(rate.rateId);
      if (!paymentMethod || !cartWithShipping.paymentMethods.includes(paymentMethod)) {
        await refresh();
        setError(labels.unavailablePayment);
        return;
      }
      const cookieLanguage = document.cookie.match(/(?:^|;\s*)maruderm_locale=(uk|ru)(?:;|$)/)?.[1];
      const language: "uk" | "ru" = cookieLanguage === "ru" ? "ru" : "uk";
      const result = await submitCheckoutAction({
        billing: address,
        shipping: address,
        paymentMethod,
        language,
        analyticsSession: choices.analytics ? existingAnalyticsSession() : undefined,
        novaPoshta: shippingMethod === "nova_poshta" && npCity && npWarehouse
          ? { cityRef: npCity.ref, warehouseRef: npWarehouse.ref }
          : undefined,
      });

      if (ONLINE_PAYMENT_PROVIDERS[paymentMethod] && result.redirectUrl) {
        window.location.assign(result.redirectUrl);
        return;
      }

      await refresh();
      const bankTransferQuery = paymentMethod === "bacs"
        ? `&payment=bacs&amount=${encodeURIComponent(cartWithShipping.totalAmount)}`
        : "";
      router.push(
        `${localizePathname("/checkout/success", locale)}?orderNumber=${result.orderNumber}&total=${encodeURIComponent(cartWithShipping.totalHtml)}${bankTransferQuery}`,
      );
    } catch {
      setError(storefrontErrorCopy[locale].message);
      await refresh();
    } finally {
      setPending(false);
    }
  }

  if (ready && cart.items.length === 0 && cartError) return <RecoveryMessage locale={locale} />;

  if (ready && cart.items.length === 0) {
    return (
      <div className="cart-page__empty">
        <p>{dictionary.cart.empty}</p>
        <Link className="button button--dark" href={localizePathname("/catalog", locale)}>
          {labels.goToCatalog}
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-layout">
      <form className="checkout-form" onSubmit={handleSubmit}>
        <section className="account-form-card" data-analytics-checkout-step="contact">
          <h2>{labels.contactDetails}</h2>
          <div className="account-fields">
            <label>
              <span>{labels.firstName}</span>
              <input
                type="text"
                required
                className={firstNameHasLatin ? "is-invalid" : undefined}
                value={form.firstName}
                onChange={(event) => setField("firstName", event.target.value)}
              />
              {firstNameHasLatin && <small className="checkout-field-error">{labels.cyrillicNameError}</small>}
            </label>
            <label>
              <span>{labels.lastName}</span>
              <input
                type="text"
                required
                className={lastNameHasLatin ? "is-invalid" : undefined}
                value={form.lastName}
                onChange={(event) => setField("lastName", event.target.value)}
              />
              {lastNameHasLatin && <small className="checkout-field-error">{labels.cyrillicNameError}</small>}
            </label>
            <label>
              <span>{labels.patronymic}</span>
              <input
                type="text"
                className={patronymicHasLatin ? "is-invalid" : undefined}
                value={patronymic}
                onChange={(event) => setPatronymic(event.target.value)}
              />
              {patronymicHasLatin && <small className="checkout-field-error">{labels.cyrillicNameError}</small>}
            </label>
            <label>
              <span>Email</span>
              <input
                type="email"
                required
                value={form.email}
                onChange={(event) => setField("email", event.target.value)}
              />
            </label>
            <PhoneField
              id="checkout-phone"
              label={labels.phone}
              value={form.phone}
              locale={locale}
              invalid={phoneInvalid}
              onChange={(phone) => setField("phone", phone)}
            />
          </div>
        </section>

        <section className="account-form-card" data-analytics-checkout-step="delivery">
          <h2>{labels.deliveryMethod}</h2>
          <div className="checkout-shipping-methods">
            <label className={`checkout-shipping-method${shippingMethod === "nova_poshta" ? " is-selected" : ""}`}>
              <input
                type="radio"
                name="shippingMethod"
                checked={shippingMethod === "nova_poshta"}
                onChange={() => setShippingMethod("nova_poshta")}
              />
              <span>{labels.novaPoshtaBranch}</span>
            </label>
            <label className={`checkout-shipping-method${shippingMethod === "local_pickup" ? " is-selected" : ""}`}>
              <input
                type="radio"
                name="shippingMethod"
                checked={shippingMethod === "local_pickup"}
                onChange={() => setShippingMethod("local_pickup")}
              />
              <span>{labels.pickup}</span>
            </label>
          </div>

          {shippingMethod === "nova_poshta" ? (
            <NovaPoshtaPicker
              city={npCity}
              warehouse={npWarehouse}
              onCityChange={setNpCity}
              onWarehouseChange={setNpWarehouse}
            />
          ) : (
            <div className="checkout-pickup-address">
              <p>{locale === "ru" ? 'просп. Полковника Гуляева, 107/1, ТРЦ "Маяк А1", 6 этаж, офис 602' : PICKUP_ADDRESS.address1}</p>
              <p>
                {locale === "ru" ? "Украина" : "Україна"}, {PICKUP_ADDRESS.postcode}, {locale === "ru" ? "Одесская область, Одесский район" : `Одеська область, ${PICKUP_ADDRESS.address2}`}, {PICKUP_ADDRESS.city}
              </p>
            </div>
          )}
        </section>

        <section className="account-form-card" data-analytics-checkout-step="payment">
          <h2>{labels.paymentMethod}</h2>
          {ready && paymentMethods.length === 0 && <p>{labels.noPaymentMethods}</p>}
          <div className="checkout-payment-methods">
            {paymentMethods.map((method) => {
              const provider = ONLINE_PAYMENT_PROVIDERS[method.id];

              return (
              <label
                key={method.id}
                className={`checkout-payment-method${provider ? ` checkout-payment-method--${provider}` : ""}${paymentMethod === method.id ? " is-selected" : ""}`}
              >
                <div className="checkout-payment-method__head">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === method.id}
                    onChange={() => setPaymentMethod(method.id)}
                  />
                  <span>{method.title}</span>
                  {provider && <PaymentProviderLogo provider={provider} />}
                </div>
                <p className="checkout-payment-method__desc">{method.description}</p>
                {provider && (
                  <div className="checkout-payment-brands">
                    <PaymentBrands locale={locale} />
                  </div>
                )}
                {method.id === "bacs" && paymentMethod === "bacs" && (
                  <dl className="checkout-bacs-account">
                    {bankDetailRows(locale).map((row) => (
                      <div key={row.label}>
                        <dt>{row.label}</dt>
                        <dd>{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </label>
              );
            })}
          </div>
        </section>

        {cartError || error === storefrontErrorCopy[locale].message
          ? <RecoveryMessage locale={locale} />
          : error && <p className="auth-form__error" role="alert">{error}</p>}

        <button
          className="button button--dark checkout-submit"
          type="submit"
          data-analytics-checkout-step="confirmation"
          disabled={!ready || cartPending || pending || hasNameError}
        >
          {pending ? labels.processingOrder : `${labels.confirmOrder} · ${cart.totalHtml}`}
        </button>
      </form>

      <aside className="cart-summary checkout-summary">
        <div className="checkout-summary__heading">
          <h2>{labels.yourOrder}</h2>
          <Link href={localizePathname("/cart", locale)}>{labels.editCart}</Link>
        </div>
        <div className="checkout-summary__items">
          {cart.items.map((item) => "members" in item ? (
            <CartSetProducts key={item.key} set={item} />
          ) : (
            <div className="checkout-summary__item" key={item.key}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt={item.name} {...imageDimensions(item.image)} />
              <div>
                <span>{item.name}</span>
                <small>{item.quantity} {labels.unitsShort}</small>
              </div>
              <strong>{item.lineTotalHtml}</strong>
              <button
                type="button"
                className="checkout-summary__remove"
                aria-label={`${labels.remove} ${item.name} ${labels.removeFromOrder}`}
                disabled={cartPending}
                onClick={() => removeItem(item.key)}
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <CartTotals />
      </aside>
    </div>
  );
}
