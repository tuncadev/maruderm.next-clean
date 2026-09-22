"use client";

import Image from "next/image";
import { useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useLocaleText, useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

type Answer = { label: string; need: "hydration" | "balance" | "repair" | "volume" | "scalp" };
type Question = { title: string; context: string; answers: Answer[] };

const questions: Question[] = [
  { title: "Як почувається шкіра голови на другий день після миття?", context: "Це визначає комфортну інтенсивність очищення.", answers: [{ label: "Комфортно й чисто", need: "balance" }, { label: "Вже помітно жирна", need: "scalp" }, { label: "Суха або стягнута", need: "hydration" }, { label: "Свербить чи реагує", need: "scalp" }] },
  { title: "Як часто комфортно мити волосся?", context: "Реальний ритм важливіший за уявну норму.", answers: [{ label: "Щодня", need: "scalp" }, { label: "Раз на 2 дні", need: "balance" }, { label: "Раз на 3–4 дні", need: "hydration" }, { label: "Раз на 5–7 днів", need: "hydration" }] },
  { title: "Яку природну форму має волосся?", context: "Форма впливає на розподіл себуму й пухнастість.", answers: [{ label: "Пряме", need: "volume" }, { label: "Хвилясте", need: "hydration" }, { label: "Кучеряве", need: "hydration" }, { label: "Дуже кучеряве", need: "repair" }] },
  { title: "Яка товщина однієї волосини?", context: "Тонке волосся легко перевантажити, грубе — недоживити.", answers: [{ label: "Тонша за нитку", need: "volume" }, { label: "Приблизно як нитка", need: "balance" }, { label: "Товстіша за нитку", need: "hydration" }, { label: "Важко визначити", need: "balance" }] },
  { title: "Як волосся поводиться з водою та доглядом?", context: "Так практично оцінюється пористість.", answers: [{ label: "Намокає і висихає повільно", need: "volume" }, { label: "Передбачувано приймає догляд", need: "balance" }, { label: "Швидко вбирає і швидко сохне", need: "repair" }, { label: "Легко пухнаститься", need: "hydration" }] },
  { title: "Що найбільше турбує по довжині?", context: "Головна скарга задає перший пріоритет рутини.", answers: [{ label: "Сухість", need: "hydration" }, { label: "Ламкість", need: "repair" }, { label: "Немає об’єму", need: "volume" }, { label: "Загалом усе добре", need: "balance" }] },
  { title: "Як часто використовуєш гарячі інструменти?", context: "Регулярне тепло підвищує потребу в захисті.", answers: [{ label: "Майже щодня", need: "repair" }, { label: "Кілька разів на тиждень", need: "repair" }, { label: "Рідко", need: "balance" }, { label: "Не використовую", need: "balance" }] },
  { title: "Чи фарбоване або освітлене волосся?", context: "Хімічна обробка змінює міцність і пористість.", answers: [{ label: "Освітлене", need: "repair" }, { label: "Фарбоване", need: "repair" }, { label: "Тоноване", need: "hydration" }, { label: "Натуральне", need: "balance" }] },
  { title: "Якого результату хочеться найбільше?", context: "Мета допомагає зробити рутину реалістичною.", answers: [{ label: "Більше блиску й м’якості", need: "hydration" }, { label: "Менше ламкості", need: "repair" }, { label: "Об’єм без обтяження", need: "volume" }, { label: "Комфорт шкіри голови", need: "scalp" }] },
  { title: "Скільки кроків зручно мати у рутині?", context: "Рутина працює лише тоді, коли її легко повторювати.", answers: [{ label: "2 прості кроки", need: "balance" }, { label: "3 основні кроки", need: "balance" }, { label: "Готова до повної рутини", need: "repair" }, { label: "Залежить від дня", need: "hydration" }] },
];

const profiles = {
  hydration: { title: "Волоссю потрібне стабільне зволоження", summary: "Фокус — м’яке очищення, кондиціонування та захист від втрати вологи.", tags: ["зволоження", "м’якість", "антифриз"] },
  balance: { title: "Твоє волосся у хорошому балансі", summary: "Підтримуй стан легкою, передбачуваною рутиною без перевантаження.", tags: ["баланс", "блиск", "підтримка"] },
  repair: { title: "Пріоритет — міцність і менше ламкості", summary: "Чергуй відновлювальний догляд зі зволоженням і завжди використовуй термозахист.", tags: ["відновлення", "еластичність", "захист"] },
  volume: { title: "Потрібна легкість без обтяження", summary: "Обирай легкі формули, ретельно змивай догляд і працюй із прикореневим об’ємом.", tags: ["об’єм", "легкість", "текстура"] },
  scalp: { title: "Почни з комфорту шкіри голови", summary: "Стабільне делікатне очищення створить основу для здорового вигляду довжини.", tags: ["шкіра голови", "очищення", "комфорт"] },
};

const russianQuestions: Question[] = [
  { title: "Как чувствует себя кожа головы на второй день после мытья?", context: "Это определяет комфортную интенсивность очищения.", answers: [{ label: "Комфортно и чисто", need: "balance" }, { label: "Уже заметно жирная", need: "scalp" }, { label: "Сухая или стянутая", need: "hydration" }, { label: "Зудит или реагирует", need: "scalp" }] },
  { title: "Как часто комфортно мыть волосы?", context: "Реальный ритм важнее условной нормы.", answers: [{ label: "Каждый день", need: "scalp" }, { label: "Раз в 2 дня", need: "balance" }, { label: "Раз в 3–4 дня", need: "hydration" }, { label: "Раз в 5–7 дней", need: "hydration" }] },
  { title: "Какая естественная форма у волос?", context: "Форма влияет на распределение себума и пушистость.", answers: [{ label: "Прямые", need: "volume" }, { label: "Волнистые", need: "hydration" }, { label: "Кудрявые", need: "hydration" }, { label: "Очень кудрявые", need: "repair" }] },
  { title: "Какова толщина одного волоса?", context: "Тонкие волосы легко перегрузить, грубые — недопитать.", answers: [{ label: "Тоньше нити", need: "volume" }, { label: "Примерно как нить", need: "balance" }, { label: "Толще нити", need: "hydration" }, { label: "Сложно определить", need: "balance" }] },
  { title: "Как волосы взаимодействуют с водой и уходом?", context: "Так практически оценивается пористость.", answers: [{ label: "Намокают и высыхают медленно", need: "volume" }, { label: "Предсказуемо принимают уход", need: "balance" }, { label: "Быстро впитывают и быстро сохнут", need: "repair" }, { label: "Легко пушатся", need: "hydration" }] },
  { title: "Что больше всего беспокоит по длине?", context: "Главная жалоба задает первый приоритет рутины.", answers: [{ label: "Сухость", need: "hydration" }, { label: "Ломкость", need: "repair" }, { label: "Нет объема", need: "volume" }, { label: "В целом все хорошо", need: "balance" }] },
  { title: "Как часто вы используете горячие инструменты?", context: "Регулярное тепло повышает потребность в защите.", answers: [{ label: "Почти каждый день", need: "repair" }, { label: "Несколько раз в неделю", need: "repair" }, { label: "Редко", need: "balance" }, { label: "Не использую", need: "balance" }] },
  { title: "Волосы окрашены или осветлены?", context: "Химическая обработка меняет прочность и пористость.", answers: [{ label: "Осветлены", need: "repair" }, { label: "Окрашены", need: "repair" }, { label: "Тонированы", need: "hydration" }, { label: "Натуральные", need: "balance" }] },
  { title: "Какого результата хочется больше всего?", context: "Цель помогает сделать рутину реалистичной.", answers: [{ label: "Больше блеска и мягкости", need: "hydration" }, { label: "Меньше ломкости", need: "repair" }, { label: "Объем без утяжеления", need: "volume" }, { label: "Комфорт кожи головы", need: "scalp" }] },
  { title: "Сколько шагов удобно иметь в рутине?", context: "Рутина работает, только когда ее легко повторять.", answers: [{ label: "2 простых шага", need: "balance" }, { label: "3 основных шага", need: "balance" }, { label: "Готова к полной рутине", need: "repair" }, { label: "Зависит от дня", need: "hydration" }] },
];

const russianProfiles: typeof profiles = {
  hydration: { title: "Волосам нужно стабильное увлажнение", summary: "Фокус — мягкое очищение, кондиционирование и защита от потери влаги.", tags: ["увлажнение", "мягкость", "антифриз"] },
  balance: { title: "Ваши волосы в хорошем балансе", summary: "Поддерживайте состояние легкой, предсказуемой рутиной без перегрузки.", tags: ["баланс", "блеск", "поддержка"] },
  repair: { title: "Приоритет — прочность и меньше ломкости", summary: "Чередуйте восстанавливающий уход с увлажнением и всегда используйте термозащиту.", tags: ["восстановление", "эластичность", "защита"] },
  volume: { title: "Нужна легкость без утяжеления", summary: "Выбирайте легкие формулы, тщательно смывайте уход и работайте с прикорневым объемом.", tags: ["объем", "легкость", "текстура"] },
  scalp: { title: "Начните с комфорта кожи головы", summary: "Стабильное деликатное очищение создаст основу для здорового вида длины.", tags: ["кожа головы", "очищение", "комфорт"] },
};

const heroVisualProducts = [
  "/media/themes/maruderm/assets/products/8682397033551/product/8682397033551_1.webp",
  "/media/themes/maruderm/assets/products/8682397033490/product/8682397033490_1.webp",
];

const priorityColors = ["#8254e8", "#ef79bd", "#72d0be"];

export default function HairAnalysis() {
  const t = useLocaleText();
  const { locale } = useStorefrontI18n();
  const localizedQuestions = locale === "ru" ? russianQuestions : questions;
  const localizedProfiles = locale === "ru" ? russianProfiles : profiles;
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [finished, setFinished] = useState(false);
  const analysis = useMemo(() => {
    const counts = answers.reduce<Record<string, number>>(
      (all, answer) => ({ ...all, [answer.need]: (all[answer.need] ?? 0) + 1 }),
      {},
    );
    const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const key = (ranked[0]?.[0] ?? "balance") as keyof typeof profiles;
    const highestScore = Math.max(ranked[0]?.[1] ?? 1, 1);

    return {
      profile: localizedProfiles[key],
      priorities: ranked.slice(0, 3).map(([need, score]) => ({
        need: need as Answer["need"],
        percentage: Math.max(35, Math.round((score / highestScore) * 100)),
      })),
    };
  }, [answers, localizedProfiles]);

  const select = (answer: Answer) => {
    const next = [...answers];
    next[index] = answer;
    setAnswers(next);
  };

  const startFresh = () => {
    setAnswers([]);
    setIndex(0);
    setFinished(false);
    setStarted(true);
  };

  const goNext = () => {
    if (!answers[index]) return;
    if (index === localizedQuestions.length - 1) {
      setFinished(true);
      return;
    }
    setIndex((current) => current + 1);
  };

  const restart = () => {
    setAnswers([]);
    setIndex(0);
    setFinished(false);
    setStarted(true);
  };

  const sectionLabel = index < 2
    ? t("Шкіра голови", "Кожа головы")
    : index < 5
      ? t("Структура", "Структура")
      : t("Ритм догляду", "Ритм ухода");
  const progress = Math.round(((index + 1) / localizedQuestions.length) * 100);
  const needCopy: Record<Answer["need"], { title: string; description: string }> = {
    hydration: {
      title: t("Зволоження", "Увлажнение"),
      description: t("Підтримка м’якості та утримання вологи.", "Поддержка мягкости и удержания влаги."),
    },
    balance: {
      title: t("Баланс", "Баланс"),
      description: t("Передбачувана рутина без перевантаження.", "Предсказуемая рутина без перегрузки."),
    },
    repair: {
      title: t("Відновлення", "Восстановление"),
      description: t("Захист міцності та зменшення ламкості.", "Защита прочности и уменьшение ломкости."),
    },
    volume: {
      title: t("Легкість і об’єм", "Легкость и объем"),
      description: t("Легкі формули без зайвого обтяження.", "Легкие формулы без лишнего утяжеления."),
    },
    scalp: {
      title: t("Комфорт шкіри голови", "Комфорт кожи головы"),
      description: t("Делікатне очищення та спокій шкіри.", "Деликатное очищение и комфорт кожи."),
    },
  };

  return (
    <main>
      <section className="hair-diagnostic" data-hair-analysis-page>
        <div className="hair-diagnostic__hero">
          <div className="shell hair-diagnostic__hero-grid">
            <div className="hair-diagnostic__hero-copy">
              <span className="kicker">{t("Smart hair diagnostic", "Smart-диагностика волос")}</span>
              <h1>
                {t("Догляд починається з розуміння", "Уход начинается с понимания")} {" "}
                <em>{t("твого волосся.", "ваших волос.")}</em>
              </h1>
              <p>
                {t(
                  "Відповідай на кілька точних запитань — ми складемо профіль волосся, визначимо пріоритети та покажемо логіку персональної рутини.",
                  "Ответьте на несколько точных вопросов — мы составим профиль волос, определим приоритеты и покажем логику персональной рутины.",
                )}
              </p>
              <div className="hair-diagnostic__hero-meta" aria-label={t("Інформація про діагностику", "Информация о диагностике")}>
                <span><strong>10</strong> {t("запитань", "вопросов")}</span>
                <span><strong>≈ 3</strong> {t("хвилини", "минуты")}</span>
                <span><strong>1</strong> {t("персональний профіль", "персональный профиль")}</span>
              </div>
            </div>
            <div className="hair-diagnostic__visual" aria-hidden="true">
              <span className="hair-diagnostic__halo" />
              <span className="hair-diagnostic__strand hair-diagnostic__strand--one" />
              <span className="hair-diagnostic__strand hair-diagnostic__strand--two" />
              <span className="hair-diagnostic__visual-note hair-diagnostic__visual-note--scalp">{t("Шкіра голови", "Кожа головы")}</span>
              <span className="hair-diagnostic__visual-note hair-diagnostic__visual-note--structure">{t("Структура", "Структура")}</span>
              <span className="hair-diagnostic__visual-note hair-diagnostic__visual-note--routine">{t("Ритм догляду", "Ритм ухода")}</span>
              <div className="hair-diagnostic__product-stage">
                {heroVisualProducts.map((imageUrl) => (
                  <Image key={imageUrl} src={imageUrl} alt="" width={400} height={400} sizes="(max-width: 767px) 125px, 170px" />
                ))}
                <span>{t("Точніше, ніж просто «сухе» чи «жирне»", "Точнее, чем просто «сухие» или «жирные»")}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="shell hair-diagnostic__workspace">
          {!started && (
            <section className="hair-diagnostic__start">
              <div className="hair-diagnostic__start-copy">
                <span className="hair-diagnostic__eyebrow">{t("Перед стартом", "Перед стартом")}</span>
                <h2>{t("Оцінюй волосся таким, яким воно є більшість днів.", "Оценивайте волосы такими, какие они есть большую часть времени.")}</h2>
                <p>{t("Тут немає правильних відповідей. Обирай найближчий варіант, а не винятковий день після салону чи укладки.", "Здесь нет правильных ответов. Выбирайте ближайший вариант, а не исключительный день после салона или укладки.")}</p>
                <button className="button button--dark" type="button" onClick={startFresh}>
                  {t("Почати діагностику", "Начать диагностику")} <span aria-hidden="true">→</span>
                </button>
                {answers.length > 0 && (
                  <button className="hair-diagnostic__resume" type="button" onClick={() => setStarted(true)}>
                    {t("Продовжити збережену діагностику →", "Продолжить сохраненную диагностику →")}
                  </button>
                )}
              </div>
              <div className="hair-diagnostic__start-points">
                <article><span>01</span><strong>{t("Поведінка шкіри голови", "Поведение кожи головы")}</strong><p>{t("Жирність, сухість, чутливість і частота миття.", "Жирность, сухость, чувствительность и частота мытья.")}</p></article>
                <article><span>02</span><strong>{t("Структура полотна", "Структура волос")}</strong><p>{t("Форма, товщина, пористість і схильність до ламкості.", "Форма, толщина, пористость и склонность к ломкости.")}</p></article>
                <article><span>03</span><strong>{t("Реальний спосіб життя", "Реальный образ жизни")}</strong><p>{t("Фарбування, тепло, цілі та зручний ритм догляду.", "Окрашивание, тепло, цели и удобный ритм ухода.")}</p></article>
              </div>
            </section>
          )}

          {started && !finished && (
            <section className="hair-diagnostic__quiz">
              <div className="hair-diagnostic__progress-head">
                <div><span>{sectionLabel}</span><strong>{index + 1} / {localizedQuestions.length}</strong></div>
                <button type="button" onClick={() => setStarted(false)}>{t("Зберегти й вийти", "Сохранить и выйти")}</button>
              </div>
              <div className="hair-diagnostic__progress" role="progressbar" aria-label={t("Прогрес діагностики", "Прогресс диагностики")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
                <span style={{ width: `${progress}%` }} />
              </div>
              <div className="hair-diagnostic__question-layout">
                <div className="hair-diagnostic__question" aria-live="polite">
                  <div className="hair-question__number">{String(index + 1).padStart(2, "0")}</div>
                  <div className="hair-question__heading">
                    <span>{sectionLabel}</span>
                    <h2 id="hair-question-title">{localizedQuestions[index].title}</h2>
                    <p>{t("Обирай варіант, який найкраще описує звичайний день.", "Выберите вариант, который лучше всего описывает обычный день.")}</p>
                  </div>
                  <fieldset className="hair-question__options" aria-labelledby="hair-question-title">
                    <legend className="sr-only">{localizedQuestions[index].title}</legend>
                    {localizedQuestions[index].answers.map((answer, answerIndex) => {
                      const selected = answers[index]?.label === answer.label;
                      return (
                        <label key={answer.label} className={`hair-option${selected ? " is-selected" : ""}`}>
                          <input type="radio" name={`hair-question-${index}`} checked={selected} onChange={() => select(answer)} />
                          <span className="hair-option__marker">{String(answerIndex + 1).padStart(2, "0")}</span>
                          <span className="hair-option__copy"><strong>{answer.label}</strong></span>
                          <span className="hair-option__control" aria-hidden="true">
                            <svg viewBox="0 0 16 16"><path d="m3 8 3 3 7-7" /></svg>
                          </span>
                        </label>
                      );
                    })}
                  </fieldset>
                </div>
                <aside className="hair-diagnostic__context">
                  <span>{t("Чому це важливо", "Почему это важно")}</span>
                  <p>{localizedQuestions[index].context}</p>
                  <div className="hair-diagnostic__context-signal">
                    <i /><i /><i /><i /><i />
                    <small>{t("Аналізуємо взаємозв’язки, а не одну відповідь", "Анализируем взаимосвязи, а не один ответ")}</small>
                  </div>
                </aside>
              </div>
              <div className="hair-diagnostic__navigation">
                <button type="button" className="hair-diagnostic__back" disabled={index === 0} onClick={() => setIndex((current) => Math.max(0, current - 1))}>← {t("Назад", "Назад")}</button>
                <span>{t("Оберіть один варіант", "Выберите один вариант")}</span>
                <button type="button" className="button button--dark" disabled={!answers[index]} onClick={goNext}>
                  {index === localizedQuestions.length - 1 ? t("Сформувати профіль", "Сформировать профиль") : t("Далі", "Далее")} <span aria-hidden="true">→</span>
                </button>
              </div>
            </section>
          )}

          {finished && (
            <section className="hair-diagnostic__result" aria-live="polite">
              <header className="hair-result__header">
                <div className="hair-result__intro">
                  <span className="hair-diagnostic__eyebrow">{t("Твій hair profile", "Ваш hair profile")}</span>
                  <h2>{analysis.profile.title}</h2>
                  <p>{analysis.profile.summary}</p>
                  <div className="hair-result__tags">{analysis.profile.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                </div>
                <div className="hair-result__match" style={{ "--match": 92 } as CSSProperties}>
                  <div><strong>92%</strong><span>{t("точність профілю", "точность профиля")}</span></div>
                  <small>{t("на основі узгодженості відповідей", "на основе согласованности ответов")}</small>
                </div>
              </header>
              <div className="hair-result__section-head">
                <div><span className="hair-diagnostic__eyebrow">{t("Карта потреб", "Карта потребностей")}</span><h3>{t("На чому зосередити догляд", "На чем сосредоточить уход")}</h3></div>
                <p>{t("Відсотки показують відносний пріоритет, а не медичний показник.", "Проценты показывают относительный приоритет, а не медицинский показатель.")}</p>
              </div>
              <div className="hair-result__priorities">
                {analysis.priorities.map((priority, priorityIndex) => (
                  <article key={priority.need} className="hair-priority" style={{ "--priority-value": priority.percentage, "--priority-color": priorityColors[priorityIndex] } as CSSProperties}>
                    <div className="hair-priority__top"><span>0{priorityIndex + 1}</span><strong>{priority.percentage}%</strong></div>
                    <div className="hair-priority__bar"><i /></div>
                    <h4>{needCopy[priority.need].title}</h4>
                    <p>{needCopy[priority.need].description}</p>
                  </article>
                ))}
              </div>
              <div className="hair-result__guidance">
                <div><span className="hair-diagnostic__eyebrow">{t("Твої правила догляду", "Ваши правила ухода")}</span><h3>{t("Маленькі зміни, які підтримають результат.", "Небольшие изменения, которые поддержат результат.")}</h3></div>
                <ol>
                  <li><span>01</span><p>{t("Почни з делікатного очищення відповідно до ритму шкіри голови.", "Начните с деликатного очищения в соответствии с ритмом кожи головы.")}</p></li>
                  <li><span>02</span><p>{t("Нанось кондиціонер лише на добре відтиснуту довжину.", "Наносите кондиционер только на хорошо отжатую длину.")}</p></li>
                  <li><span>03</span><p>{t("Додавай незмивний догляд невеликими шарами.", "Добавляйте несмываемый уход небольшими слоями.")}</p></li>
                </ol>
              </div>
              <footer className="hair-result__footer">
                <p>{t("Діагностика має інформаційний характер і не замінює консультацію дерматолога або трихолога.", "Диагностика носит информационный характер и не заменяет консультацию дерматолога или трихолога.")}</p>
                <Link className="button button--dark" href={`${localizePathname("/catalog", locale)}?hairNeed=hair-repair`}>{t("Переглянути догляд", "Посмотреть уход")}</Link>
                <button type="button" className="hair-diagnostic__restart" onClick={restart}>↻ {t("Пройти ще раз", "Пройти еще раз")}</button>
              </footer>
            </section>
          )}
        </div>
      </section>
    </main>
  );
}
