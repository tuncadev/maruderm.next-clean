const WORDPRESS_URL = process.env.WORDPRESS_URL;

if (!WORDPRESS_URL) {
  throw new Error("WORDPRESS_URL is not set. Add it to .env.local.");
}

export interface BacsAccount {
  accountName: string;
  bankName: string;
  iban: string;
  accountNumber: string;
}

export async function getBacsAccount(): Promise<BacsAccount | null> {
  const res = await fetch(`${WORDPRESS_URL}/wp-json/maruderm/v1/payment/bacs-account`, { cache: "no-store" });

  if (!res.ok) return null;

  return (await res.json()) as BacsAccount;
}
