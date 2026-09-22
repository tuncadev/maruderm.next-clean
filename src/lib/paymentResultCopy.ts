import type { Locale } from "@/i18n/config";

export type PaymentResultKind = "thankYou" | "success" | "declined" | "error";

type Copy = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  description: string;
  primaryLabel: string;
  secondaryLabel?: string;
};

const copies: Record<Locale, Record<PaymentResultKind, Copy>> = {
  uk: {
    thankYou: { metaTitle: "Замовлення оформлено — Maruderm", metaDescription: "Ваше замовлення Maruderm прийнято. Інформація про підтвердження та наступні кроки.", eyebrow: "Замовлення прийнято", title: "Дякуємо за замовлення!", description: "Ми надішлемо підтвердження та зв’яжемося з тобою щодо деталей доставки.", primaryLabel: "Продовжити покупки" },
    success: { metaTitle: "Оплату успішно завершено — Maruderm", metaDescription: "Оплату замовлення Maruderm прийнято.", eyebrow: "Оплата успішна", title: "Дякуємо! Оплату прийнято.", description: "Статус замовлення буде оновлено захищеним повідомленням від платіжної системи. Підтвердження надійде на email.", primaryLabel: "Продовжити покупки" },
    declined: { metaTitle: "Оплату відхилено — Maruderm", metaDescription: "Платіж не було завершено.", eyebrow: "Платіж не завершено", title: "Оплату відхилено", description: "Кошти не списано. Перевір дані картки, ліміт або обери інший спосіб оплати.", primaryLabel: "Спробувати ще раз", secondaryLabel: "Повернутися до каталогу" },
    error: { metaTitle: "Не вдалося визначити статус оплати — Maruderm", metaDescription: "Статус платежу уточнюється.", eyebrow: "Статус уточнюється", title: "Не вдалося визначити результат оплати", description: "Не повторюй платіж одразу: банк міг уже прийняти операцію. Перевір email або звернися до підтримки, вказавши номер замовлення.", primaryLabel: "Перевірити замовлення", secondaryLabel: "На головну" },
  },
  ru: {
    thankYou: { metaTitle: "Заказ оформлен — Maruderm", metaDescription: "Ваш заказ Maruderm принят. Информация о подтверждении и следующих шагах.", eyebrow: "Заказ принят", title: "Спасибо за заказ!", description: "Мы отправим подтверждение и свяжемся с вами по поводу деталей доставки.", primaryLabel: "Продолжить покупки" },
    success: { metaTitle: "Оплата успешно завершена — Maruderm", metaDescription: "Оплата заказа Maruderm принята.", eyebrow: "Оплата успешна", title: "Спасибо! Оплата принята.", description: "Статус заказа будет обновлен защищенным сообщением платежной системы. Подтверждение придет на email.", primaryLabel: "Продолжить покупки" },
    declined: { metaTitle: "Оплата отклонена — Maruderm", metaDescription: "Платеж не был завершен.", eyebrow: "Платеж не завершен", title: "Оплата отклонена", description: "Средства не списаны. Проверьте данные карты, лимит или выберите другой способ оплаты.", primaryLabel: "Попробовать еще раз", secondaryLabel: "Вернуться в каталог" },
    error: { metaTitle: "Не удалось определить статус оплаты — Maruderm", metaDescription: "Статус платежа уточняется.", eyebrow: "Статус уточняется", title: "Не удалось определить результат оплаты", description: "Не повторяйте платеж сразу: банк мог уже принять операцию. Проверьте email или обратитесь в поддержку, указав номер заказа.", primaryLabel: "Проверить заказ", secondaryLabel: "На главную" },
  },
};

export function getPaymentResultCopy(locale: Locale, kind: PaymentResultKind): Copy {
  return copies[locale][kind];
}
