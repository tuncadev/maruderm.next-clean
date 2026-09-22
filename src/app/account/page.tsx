import "./account.css";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getCustomerDashboard } from "@/lib/customer";
import { getAccountDashboardData } from "@/lib/dashboard";
import { getProductsByIds } from "@/lib/catalog";
import AccountHero from "@/components/account/AccountHero";
import AccountApp from "@/components/account/AccountApp";
import { createMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/i18n/request";
import { localizePathname } from "@/i18n/pathname";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return createMetadata({ title: locale === "ru" ? "Личный кабинет — Maruderm" : "Особистий кабінет — Maruderm", description: locale === "ru" ? "Управляйте профилем, адресами доставки и историей заказов в кабинете Maruderm." : "Керуйте профілем, адресами доставки та історією замовлень у кабінеті Maruderm.", path: localizePathname("/account", locale), index: false });
}

function initialsFor(firstName: string, lastName: string, displayName: string): string {
  const source = firstName || lastName ? `${firstName} ${lastName}`.trim() : displayName;
  const words = source.split(/\s+/u).filter(Boolean);

  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export default async function AccountPage() {
  const locale = await getRequestLocale();
  const user = await getCurrentUser();

  if (!user) {
    redirect(localizePathname("/login", locale));
  }

  const [customerDashboard, accountData] = await Promise.all([getCustomerDashboard(locale), getAccountDashboardData()]);

  if (!customerDashboard) {
    redirect(localizePathname("/login", locale));
  }

  const productIds = Array.from(
    new Set(customerDashboard.orders.flatMap((order) => order.lineItems.map((item) => item.productId))),
  );
  const products = await getProductsByIds(productIds, locale);
  const productsById = Object.fromEntries(products.map((product) => [product.databaseId, product]));

  const name = customerDashboard.firstName || customerDashboard.displayName;
  const initials = initialsFor(customerDashboard.firstName, customerDashboard.lastName, customerDashboard.displayName);

  return (
    <main className="account-page">
      <AccountHero name={name} initials={initials} avatarUrl={accountData.avatarUrl} loyalty={accountData.loyalty} locale={locale} />
      <section className="account-content">
        <div className="shell account-layout">
          <AccountApp
            data={{
              customerId: customerDashboard.id,
              firstName: customerDashboard.firstName,
              lastName: customerDashboard.lastName,
              displayName: customerDashboard.displayName,
              email: customerDashboard.email,
              initials,
              avatarUrl: accountData.avatarUrl,
              loyalty: accountData.loyalty,
              addresses: accountData.addresses,
              notificationProductIds: accountData.notificationProductIds,
              orders: customerDashboard.orders,
              productsById,
            }}
          />
        </div>
      </section>
    </main>
  );
}
