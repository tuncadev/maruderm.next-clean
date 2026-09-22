"use client";

import { useState } from "react";

interface AccordionItem {
  title: string;
  html: string;
}

export default function ProductAccordions({ items }: { items: AccordionItem[] }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="product-accordions">
      {items.map((item, index) => (
        <article key={item.title} className={`product-accordion${index === openIndex ? " is-open" : ""}`}>
          <button
            type="button"
            aria-expanded={index === openIndex}
            onClick={() => setOpenIndex((current) => (current === index ? -1 : index))}
          >
            <span>{item.title}</span>
            <i />
          </button>
          <div dangerouslySetInnerHTML={{ __html: item.html }} />
        </article>
      ))}
    </div>
  );
}
