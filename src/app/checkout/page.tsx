import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getBacsAccount } from "@/lib/payment";
import CheckoutView from "@/components/checkout/CheckoutView";
import { createMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/i18n/request";
import { getDictionary } from "@/i18n/dictionaries";
import { localizePathname } from "@/i18n/pathname";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const dictionary = await getDictionary(locale);
  return createMetadata({ title: dictionary.ui.checkoutMetaTitle, description: dictionary.ui.checkoutMetaDescription, path: localizePathname("/checkout", locale), index: false });
}

export default async function CheckoutPage() {
  const locale = await getRequestLocale();
  const [user, bacsAccount, dictionary] = await Promise.all([getCurrentUser(), getBacsAccount(), getDictionary(locale)]);

  return (
    <main className="checkout-page">
      <div className="shell">
        <div className="cart-page__heading">
          <span className="kicker">{dictionary.ui.checkoutKicker}</span>
          <h1>{dictionary.ui.order}</h1>
        </div>
        <CheckoutView
          initialContact={{
            firstName: user?.firstName ?? "",
            lastName: user?.lastName ?? "",
            email: user?.email ?? "",
          }}
          bacsAccount={bacsAccount}
        />
      </div>
    </main>
  );
}
