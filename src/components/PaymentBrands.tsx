import Image from "next/image";
import type { Locale } from "@/i18n/config";
import styles from "./payment-brands.module.css";

export default function PaymentBrands({ locale }: { locale: Locale }) {
  return (
    <span className={styles.brands} role="group" aria-label={locale === "ru" ? "Оплата картами" : "Оплата картками"}>
      <span className={styles.mark}>
        <Image className={styles.mastercard} src="/payment/mastercard.svg" alt="Mastercard" width={1524} height={1080} unoptimized />
      </span>
      <span className={styles.mark}>
        <Image className={styles.visa} src="/payment/visa.png" alt="Visa" width={1920} height={622} unoptimized />
      </span>
    </span>
  );
}
