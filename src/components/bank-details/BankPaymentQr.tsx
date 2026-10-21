import QRCode from "qrcode";
import type { Locale } from "@/i18n/config";
import { nbuPaymentUrl } from "@/lib/payment-qr";
import "./bank-payment-qr.css";

interface BankPaymentQrProps {
  amount: string | null;
  orderNumber: string | null;
  locale: Locale;
}

export default async function BankPaymentQr({ amount, orderNumber, locale }: BankPaymentQrProps) {
  const t = (ukrainian: string, russian: string) => locale === "ru" ? russian : ukrainian;
  const url = nbuPaymentUrl({ amount, orderNumber });
  const svg = await QRCode.toString(url, { type: "svg", errorCorrectionLevel: "M", margin: 1 });

  return (
    <figure className="bank-payment-qr">
      <div
        className="bank-payment-qr__code"
        role="img"
        aria-label={t("QR-код для оплати", "QR-код для оплаты")}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <figcaption>
        <strong>{t("Оплата за QR-кодом", "Оплата по QR-коду")}</strong>
        <span>
          {amount
            ? t("Відскануйте камерою телефона або в застосунку свого банку — реквізити, сума та призначення платежу заповняться автоматично.", "Отсканируйте камерой телефона или в приложении своего банка — реквизиты, сумма и назначение платежа заполнятся автоматически.")
            : t("Відскануйте камерою телефона або в застосунку свого банку — реквізити заповняться автоматично, суму введіть вручну.", "Отсканируйте камерой телефона или в приложении своего банка — реквизиты заполнятся автоматически, сумму введите вручную.")}
        </span>
        <a className="bank-payment-qr__link" href={url} target="_blank" rel="noopener noreferrer">
          {t("Відкрити в застосунку банку", "Открыть в приложении банка")}
        </a>
      </figcaption>
    </figure>
  );
}
