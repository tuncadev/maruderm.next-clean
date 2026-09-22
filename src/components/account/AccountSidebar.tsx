"use client";

import Link from "next/link";
import { useAccountTab, type AccountTab } from "@/components/account/AccountTabContext";
import { logoutAction } from "@/app/actions/auth";
import { BellIcon } from "@/components/icons";
import {
  GridIcon,
  PackageIcon,
  AccountUserIcon,
  AccountHeartIcon,
  ClockIcon,
  LogoutIcon,
  ChatIcon,
} from "@/components/account/icons";
import { useLocaleText, useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

export default function AccountSidebar({
  displayName,
  email,
  initials,
  avatarUrl,
  orderCount,
  notificationCount,
}: {
  displayName: string;
  email: string;
  initials: string;
  avatarUrl: string;
  orderCount: number;
  notificationCount: number;
}) {
  const { active, setActive } = useAccountTab();
  const t = useLocaleText();
  const { locale } = useStorefrontI18n();
  const navItems: { key: AccountTab; icon: React.ReactNode; label: string }[] = [
    { key: "overview", icon: <GridIcon />, label: t("Огляд", "Обзор") },
    { key: "orders", icon: <PackageIcon />, label: t("Мої замовлення", "Мои заказы") },
    { key: "profile", icon: <AccountUserIcon />, label: t("Особисті дані", "Личные данные") },
    { key: "wishlist", icon: <AccountHeartIcon />, label: t("Обране", "Избранное") },
    { key: "notifications", icon: <BellIcon />, label: t("Сповіщення про наявність", "Уведомления о наличии") },
    { key: "recent", icon: <ClockIcon />, label: t("Переглянуті", "Просмотренные") },
  ];
  const counts: Partial<Record<AccountTab, number>> = { orders: orderCount, notifications: notificationCount };

  return (
    <aside className="account-sidebar" aria-label={t("Розділи особистого кабінету", "Разделы личного кабинета")}>
      <div className="account-sidebar__identity">
        <span className={avatarUrl ? "has-image" : ""} data-account-avatar>
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarUrl} alt="" />
          ) : (
            <span>{initials}</span>
          )}
        </span>
        <div>
          <strong>{displayName}</strong>
          <small>{email}</small>
        </div>
      </div>
      <nav className="account-nav" role="tablist" aria-orientation="vertical">
        {navItems.map((item) => {
          const count = counts[item.key];
          const isActive = item.key === active;

          return (
            <button
              key={item.key}
              className={isActive ? "is-active" : ""}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(item.key)}
            >
              {item.icon}
              <span>{item.label}</span>
              {count ? <i>{count}</i> : null}
            </button>
          );
        })}
      </nav>
      <form action={logoutAction}>
        <input type="hidden" name="locale" value={locale} />
        <button className="account-sidebar__logout" type="submit">
          <LogoutIcon />
          {t("Вийти з акаунта", "Выйти из аккаунта")}
        </button>
      </form>
      <div className="account-sidebar__support">
        <span>
          <ChatIcon />
        </span>
        <strong>{t("Потрібна допомога?", "Нужна помощь?")}</strong>
        <p>{t("Ми поруч щодня з 09:00 до 20:00", "Мы рядом ежедневно с 09:00 до 20:00")}</p>
        <Link href={localizePathname("/kontakty/", locale)}>{t("Написати нам →", "Написать нам →")}</Link>
      </div>
    </aside>
  );
}
