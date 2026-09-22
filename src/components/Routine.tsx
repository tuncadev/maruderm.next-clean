import type { RoutineStep, SectionCopy } from "@/lib/homepage";

interface RoutineProps {
  copy: SectionCopy;
  steps: RoutineStep[];
}

export default function Routine({ copy, steps }: RoutineProps) {
  return (
    <section className="section routine">
      <div className="shell">
        <div className="routine__intro">
          <span className="kicker">{copy.eyebrow}</span>
          <h2>{copy.heading}</h2>
          <p>{copy.description}</p>
        </div>
        <div className="routine__grid">
          {steps.map((step) => (
            <article key={step.step} className={`routine-card routine-card--${step.tone}`}>
              <span>{step.step}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
