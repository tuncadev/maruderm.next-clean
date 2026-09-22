import type { Locale } from "@/i18n/config";

// Only authored customer copy belongs here. Never display exception messages,
// stack traces, server responses, or React/Next digests in recovery UI.
export const storefrontErrorCopy = {
  uk: {
    title: "Сталася помилка",
    message: "Сталася помилка. Будь ласка, оновіть сторінку та спробуйте ще раз.",
    reload: "Оновити сторінку",
  },
  ru: {
    title: "Произошла ошибка",
    message: "Произошла ошибка. Пожалуйста, обновите страницу и попробуйте ещё раз.",
    reload: "Обновить страницу",
  },
} satisfies Record<Locale, { title: string; message: string; reload: string }>;
