import type { ProductDetail } from "@/lib/product";
import type { Locale } from "@/i18n/config";
import { getProductDecisionGuide } from "@/lib/product-decision-content";

// Owner requested one real-page Ukrainian draft, 10 November 2026. Copy only:
// preserve catalog identity, INCI, media, price, availability, reviews and links.
// Sources/usage caveat: docs/t11-content-pilot/sources.html#p5959.
const serumCopy: Pick<ProductDetail,
  "lead" | "descriptionHtml" | "highlights" | "benefits" | "ingredients" | "formula" | "routine"
> = {
  lead: "Сироватка з ніацинамідом 10% для догляду за нерівним тоном і помітними порами. Додатковий крок після очищення, якщо саме ці особливості вигляду шкіри є вашим пріоритетом.",
  descriptionHtml: "<p>Обирайте цю сироватку для додаткового догляду за виглядом тону та пор. Формула поєднує ніацинамід із гліцерином, пантенолом, алантоїном і кількома формами гіалуронової кислоти.</p><p>Наносьте кілька крапель на чисту суху шкіру, дайте вбратися та нанесіть крем. Розділ застосування на сайті бренду зазначає вечірній догляд; звірте інструкцію саме на вашому пакованні.</p>",
  highlights: ["Ніацинамід 10%", "Незмивний догляд", "30 мл"],
  benefits: [
    { title: "Догляд за тоном", text: "Для догляду за більш рівномірним виглядом тону шкіри." },
    { title: "Вигляд пор", text: "Для тих, хто хоче доповнити догляд за помітними порами й текстурою шкіри." },
    { title: "Зволожувальні компоненти", text: "Формула містить гліцерин і кілька форм гіалуронової кислоти." },
  ],
  ingredients: [
    { title: "Ніацинамід 10%", text: "Основний компонент, заявлений брендом для догляду за виглядом тону та пор." },
    { title: "Гіалуронова кислота та її форми", text: "У складі є Hyaluronic Acid, Sodium Hyaluronate, Hydrolyzed Hyaluronic Acid і Sodium Hyaluronate Crosspolymer." },
    { title: "Пантенол та алантоїн", text: "Доповнюють склад разом із гліцерином. Повний перелік компонентів наведений нижче в характеристиках." },
  ],
  formula: "Ніацинамід<br />10%",
  routine: [
    { title: "Очистіть шкіру", text: "Наносьте сироватку на чисту суху шкіру." },
    { title: "Розподіліть кілька крапель", text: "М’яко розподіліть засіб і дайте йому вбратися." },
    { title: "Нанесіть крем", text: "Завершіть цей крок зволожувальним кремом." },
    { title: "Звірте інструкцію", text: "Розділ застосування бренду вказує вечірній догляд. Дотримуйтеся вказівок вашого паковання." },
  ],
};

export function applyProductContentPilot(product: ProductDetail | null, locale: Locale): ProductDetail | null {
  if (!product) return null;
  const guide = getProductDecisionGuide(product, locale);
  if (!guide) return product;
  // Retain the accepted example's copy while extending the same copy-only boundary.
  if (guide.sku === "8682397030772") return { ...product, ...serumCopy };
  return {
    ...product,
    lead: guide.intro,
    descriptionHtml: `<p>${guide.intro}</p><p>${guide.suitability}</p><p>${guide.limitations}</p>`,
    highlights: guide.highlights,
    benefits: [
      { title: "Орієнтир вибору", text: guide.suitability },
      { title: "Особливість формули", text: guide.ingredients.map((item) => `${item.title}. ${item.text}`).join(" ") },
      { title: "Місце в догляді", text: guide.usage.map((item) => item.text).join(" ") },
    ],
    ingredients: guide.ingredients,
    formula: guide.formula,
    routine: guide.usage,
  };
}
