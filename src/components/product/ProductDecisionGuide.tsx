export default function ProductDecisionGuide() {
  return (
    <section className="product-decision-guide" id="chy-pidiide-meni" aria-labelledby="product-decision-title">
      <div className="shell">
        <div className="product-decision-guide__panel">
          <span className="kicker">Допомога з вибором</span>
          <h2 id="product-decision-title">Чи підійде вам ця сироватка?</h2>
          <p className="product-decision-guide__intro">
            Якщо ваша мета — додатковий догляд за нерівним тоном і помітними порами,
            розгляньте сироватку з ніацинамідом 10%. Вона доповнює догляд після очищення.
          </p>
          <div className="product-decision-guide__grid">
            <article>
              <h3>Кому розглянути</h3>
              <p>
                Тим, хто шукає окремий незмивний засіб для догляду за виглядом тону
                та текстури. Оцінюйте повний склад і власний комфорт, а не лише відсоток
                ніацинаміду.
              </p>
            </article>
            <article>
              <h3>Що у складі</h3>
              <p>
                Ніацинамід, гліцерин, пантенол, алантоїн і кілька форм гіалуронової
                кислоти. <a href="#product-specifications">Перегляньте повний склад</a>,
                особливо якщо знаєте про власну реакцію на певний компонент.
              </p>
            </article>
            <article>
              <h3>Як включити в догляд</h3>
              <p>
                Кілька крапель на чисту суху шкіру, потім крем. У розділі застосування
                бренд зазначає вечірній догляд. Звірте спосіб нанесення з інструкцією
                вашого паковання.
              </p>
            </article>
            <article>
              <h3>Що варто врахувати</h3>
              <p>
                Косметична сироватка не є лікуванням акне. Не очікуйте зникнення пор
                або однакового результату для всіх; строк змін не гарантований.
              </p>
            </article>
          </div>
          <div className="product-decision-guide__question">
            <h3>Чи замінить її очищувальний засіб із ніацинамідом?</h3>
            <p>
              Ні. Змивне очищення й незмивна сироватка мають різні завдання.
              Наявність одного інгредієнта не означає однакову формулу, концентрацію
              або спосіб застосування.
            </p>
          </div>
          <details className="product-decision-guide__sources">
            <summary>Джерело інформації про склад і застосування</summary>
            <p>
              <a href="https://www.marudermcosmetics.com/en/niacinamide-10-serum-30-ml">
                Сироватка з ніацинамідом 10% — картка на сайті бренду
              </a>.
              Опис згадує ранок і вечір, а розділ застосування — вечір.
              Для вашого засобу керуйтеся актуальною інструкцією на пакованні.
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}
