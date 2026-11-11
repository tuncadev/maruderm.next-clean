import type { ProductDecisionContent } from "@/lib/product-decision-content";

export default function ProductDecisionGuide({ guide }: { guide: ProductDecisionContent }) {
  return (
    <section className="product-decision-guide" id="chy-pidiide-meni" aria-labelledby="product-decision-title">
      <div className="shell">
        <div className="product-decision-guide__panel">
          <span className="kicker">Допомога з вибором</span>
          <h2 id="product-decision-title">{guide.title ?? "Чи підійде вам ця сироватка?"}</h2>
          <p className="product-decision-guide__intro">{guide.intro}</p>
          <div className="product-decision-guide__grid">
            <article>
              <h3>Кому розглянути</h3>
              <p>{guide.suitability}</p>
            </article>
            <article>
              <h3>Що у складі</h3>
              {guide.ingredients.map((ingredient) => (
                <p key={ingredient.title}><strong>{ingredient.title}.</strong> {ingredient.text}</p>
              ))}
              {guide.ingredientsNote ? (
                <p>{guide.ingredientsNote}</p>
              ) : (
                <p><a href="#product-specifications">Перегляньте повний склад</a>, особливо якщо знаєте про власну реакцію на певний компонент.</p>
              )}
            </article>
            <article>
              <h3>Як включити в догляд</h3>
              {guide.usage.map((step) => <p key={step.title}>{step.text}</p>)}
            </article>
            <article>
              <h3>Що варто врахувати</h3>
              <p>{guide.limitations}</p>
            </article>
          </div>
          {guide.faqs.map((faq) => (
            <div className="product-decision-guide__question" key={faq.question}>
              <h3>{faq.question}</h3>
              <p>{faq.answer}</p>
            </div>
          ))}
          <details className="product-decision-guide__sources">
            <summary>Джерело інформації про склад і застосування</summary>
            {guide.sources.map((source) => (
              <p key={source.url}><a href={source.url}>{source.label}</a>. {source.note}</p>
            ))}
          </details>
        </div>
      </div>
    </section>
  );
}
