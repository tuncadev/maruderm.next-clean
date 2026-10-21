export interface CustomerAddress {
  firstName: string;
  lastName: string;
  address1: string;
  address2: string;
  city: string;
}

export interface OrderLineItem {
  productId: number;
  quantity: number;
}

export interface OrderSummary {
  databaseId: number;
  orderNumber: string;
  date: string;
  status: string;
  totalHtml: string;
  /** Order total in major currency units, e.g. "630.00". */
  totalAmount: string;
  itemCount: number;
  lineItems: OrderLineItem[];
  deliveryAddress: string;
  shippingMethod: string;
  paymentMethod: string;
  isPaid: boolean;
  isBankTransfer: boolean;
  orderAgainEligible: boolean;
}

const ORDER_STATUS_LABELS: Record<string, [string, string]> = {
  PENDING: ["Очікує оплати", "Ожидает оплаты"],
  ON_HOLD: ["На утриманні", "На удержании"],
  PROCESSING: ["В обробці", "В обработке"],
  COMPLETED: ["Замовлення виконано", "Заказ выполнен"],
  CANCELLED: ["Скасовано", "Отменено"],
  REFUNDED: ["Повернено", "Возвращено"],
  FAILED: ["Не вдалося", "Не удалось"],
  TRASH: ["Видалено", "Удалено"],
  DRAFT: ["Чернетка", "Черновик"],
  CHECKOUT_DRAFT: ["Чернетка", "Черновик"],
  KEYCRM_NEW: ["Нове замовлення", "Новый заказ"],
  CONFIRMED: ["Комплектується. Дані підтверджені", "Комплектуется. Данные подтверждены"],
  KEYCRM_20: ["Оплачено", "Оплачено"],
  WAIT_PREPAYMENT: ["Очікує отримання оплати", "Ожидает получения оплаты"],
  TTN_CREATED: ["ТТН створено", "ТТН создана"],
  READY_TO_SEND: ["Готове до відправлення", "Готов к отправке"],
  DEPARTING: ["Доставляється", "Доставляется"],
};

/** Match the terminal aliases configured by Maruderm_KeyCRM_Status_Config. */
export function normalizeOrderStatus(status: string): string {
  const normalized = status.replace(/^wc-/i, "").replaceAll("-", "_").toUpperCase();
  if (normalized === "KEYCRM_12") return "COMPLETED";
  if (normalized === "KEYCRM_19") return "CANCELLED";
  return normalized;
}

export function orderStatusLabel(status: string, locale: "uk" | "ru" = "uk"): string {
  return ORDER_STATUS_LABELS[normalizeOrderStatus(status)]?.[locale === "ru" ? 1 : 0]
    ?? (locale === "ru" ? "Статус уточняется" : "Статус уточнюється");
}

export function orderDisplayStatus(status: string): "active" | "completed" {
  return ["COMPLETED", "CANCELLED", "REFUNDED", "FAILED"].includes(normalizeOrderStatus(status)) ? "completed" : "active";
}
