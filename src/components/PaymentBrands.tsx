import Image from "next/image";
import type { Locale } from "@/i18n/config";
import styles from "./payment-brands.module.css";

export type PaymentProvider = "hutko" | "novapay";

const PROVIDERS: Record<PaymentProvider, { src: string; alt: string; width: number; height: number }> = {
  hutko: { src: "/payment/hutko.png", alt: "HUTKO", width: 225, height: 64 },
  novapay: { src: "/payment/novapay.svg", alt: "NovaPay", width: 125, height: 25 },
};

/** Online payment provider mark shown next to a checkout method title. */
export function PaymentProviderLogo({ provider }: { provider: PaymentProvider }) {
  const logo = PROVIDERS[provider];

  return <Image className={`${styles.provider} ${styles[provider]}`} src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} unoptimized />;
}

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
