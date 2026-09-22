"use client";

import { AccountTabProvider } from "@/components/account/AccountTabContext";
import AccountSidebar from "@/components/account/AccountSidebar";
import OverviewPanel from "@/components/account/panels/OverviewPanel";
import OrdersPanel from "@/components/account/panels/OrdersPanel";
import ProfilePanel from "@/components/account/panels/ProfilePanel";
import WishlistPanel from "@/components/account/panels/WishlistPanel";
import NotificationsPanel from "@/components/account/panels/NotificationsPanel";
import RecentPanel from "@/components/account/panels/RecentPanel";
import type { DeliveryAddress, LoyaltySummary } from "@/lib/dashboard";
import type { OrderSummary } from "@/lib/order";
import type { CatalogProduct } from "@/lib/catalog";

export interface AccountAppData {
  customerId: string;
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
  initials: string;
  avatarUrl: string;
  loyalty: LoyaltySummary;
  addresses: DeliveryAddress[];
  notificationProductIds: number[];
  orders: OrderSummary[];
  productsById: Record<number, CatalogProduct>;
}

export default function AccountApp({ data }: { data: AccountAppData }) {
  return (
    <AccountTabProvider>
      <AccountSidebar
        displayName={data.displayName}
        email={data.email}
        initials={data.initials}
        avatarUrl={data.avatarUrl}
        orderCount={data.orders.length}
        notificationCount={data.notificationProductIds.length}
      />
      <div className="account-main">
        <OverviewPanel orders={data.orders} loyalty={data.loyalty} productsById={data.productsById} />
        <OrdersPanel orders={data.orders} productsById={data.productsById} />
        <ProfilePanel
          customerId={data.customerId}
          firstName={data.firstName}
          lastName={data.lastName}
          displayName={data.displayName}
          email={data.email}
          initials={data.initials}
          avatarUrl={data.avatarUrl}
          addresses={data.addresses}
        />
        <WishlistPanel />
        <NotificationsPanel productIds={data.notificationProductIds} />
        <RecentPanel />
      </div>
    </AccountTabProvider>
  );
}
