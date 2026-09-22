import "../auth.css";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import LoginForm from "@/components/auth/LoginForm";
import { createMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/i18n/request";
import { getDictionary } from "@/i18n/dictionaries";
import { localizePathname } from "@/i18n/pathname";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale(); const dictionary = await getDictionary(locale);
  return createMetadata({ title: dictionary.ui.loginMetaTitle, description: dictionary.ui.loginMetaDescription, path: localizePathname("/login", locale), index: false });
}

export default async function LoginPage() {
  const locale = await getRequestLocale();
  const dictionary = await getDictionary(locale);
  const user = await getCurrentUser();

  if (user) {
    redirect(localizePathname("/account", locale));
  }

  return (
    <main className="auth-page">
      <div className="shell auth-page__shell">
        <div className="auth-card">
          <span className="kicker">{dictionary.ui.welcomeBack}</span>
          <h1>{dictionary.ui.signInAccount}</h1>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
