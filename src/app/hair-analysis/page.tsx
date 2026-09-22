import HairAnalysis from "@/components/hair/HairAnalysis";
import { createMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/i18n/request";
import { localizePathname } from "@/i18n/pathname";
import "./hair-analysis.css";
import "./hair-analysis.integration.css";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return createMetadata({ title: locale === "ru" ? "Диагностика волос — Maruderm" : "Діагностика волосся — Maruderm", description: locale === "ru" ? "10 вопросов для определения приоритетов персонального ухода за волосами." : "10 запитань для визначення пріоритетів персонального догляду за волоссям.", path: localizePathname("/hair-analysis", locale) });
}

export default function HairAnalysisPage() {
  return <HairAnalysis />;
}
