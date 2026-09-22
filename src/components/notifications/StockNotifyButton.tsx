"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { isLoggedInAction } from "@/app/actions/wishlist";
import { toggleNotificationAction } from "@/app/actions/dashboard";
import { BellIcon } from "@/components/icons";
import { useLocaleText, useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

export default function StockNotifyButton({ productId, productName }: { productId: number; productName: string }) {
  const [active, setActive] = useState(false);
  const [pending, setPending] = useState(false);
  const router = useRouter();
  const t = useLocaleText();
  const { locale } = useStorefrontI18n();

  async function handleClick(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    setPending(true);

    try {
      const loggedIn = await isLoggedInAction();

      if (!loggedIn) {
        router.push(localizePathname("/login", locale));
        return;
      }

      const result = await toggleNotificationAction(productId, locale);
      if (result.active !== undefined) setActive(result.active);
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      className={`product-card__notify${active ? " is-active" : ""}`}
      aria-label={active ? t("Сповіщення про наявність увімкнено", "Уведомление о наличии включено") : `${t("Повідомити, коли", "Сообщить, когда")} ${productName} ${t("з'явиться в наявності", "появится в наличии")}`}
      aria-pressed={active}
      title={t("Повідомити про наявність", "Сообщить о наличии")}
      disabled={pending}
      onClick={handleClick}
    >
      <BellIcon />
    </button>
  );
}
