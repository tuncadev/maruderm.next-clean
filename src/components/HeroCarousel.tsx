"use client";

import { useState } from "react";
import Image from "next/image";
import type { HeroSlide } from "@/lib/homepage";
import { toInternalPath, imageDimensions } from "@/lib/url";
import { ArrowIcon } from "@/components/icons";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

interface HeroCarouselProps {
  slides: HeroSlide[];
  productsCount: number;
  categoriesCount: number;
}

export default function HeroCarousel({
  slides,
  productsCount,
  categoriesCount,
}: HeroCarouselProps) {
  const { locale, dictionary } = useStorefrontI18n();
  const labels = dictionary.ui;
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);

  if (slides.length === 0) {
    return null;
  }

  const active = slides[activeIndex];
  const goTo = (index: number) => {
    setHasInteracted(true);
    setActiveIndex(((index % slides.length) + slides.length) % slides.length);
  };

  return (
    <section
      className={`home-hero${hasInteracted ? " is-interactive" : ""}`}
      data-slide-theme={active.theme}
      aria-label={labels.heroOffers}
      aria-roledescription={labels.carousel}
    >
      <div className="home-hero__slides" aria-live="off">
        {slides.map((slide, index) => (
          <div
            key={`${slide.theme}-${index}`}
            className={`home-hero__slide home-hero__slide--${slide.theme}${
              index === activeIndex ? " is-active" : ""
            }`}
            data-image-position={slide.imagePosition}
            role="group"
            aria-roledescription={labels.slide}
            aria-label={`${index + 1} ${labels.of} ${slides.length}`}
            aria-hidden={index !== activeIndex}
            inert={index !== activeIndex}
          >
            <div className="shell home-hero__grid">
              <div className="home-hero__copy">
                <span className="kicker">{slide.eyebrow}</span>
                <h1 dangerouslySetInnerHTML={{ __html: slide.heading }} />
                <p>{slide.description}</p>
                <div className="home-hero__actions">
                  <a
                    className={`button${index === 0 ? " button--dark" : ""}`}
                    href={localizePathname(toInternalPath(slide.primaryUrl), locale)}
                  >
                    {slide.primaryLabel}
                    <ArrowIcon />
                  </a>
                  <a className="text-link" href={slide.secondaryUrl.startsWith("#") ? slide.secondaryUrl : localizePathname(toInternalPath(slide.secondaryUrl), locale)}>
                    {slide.secondaryLabel}
                  </a>
                </div>
                {index === 0 && (
                  <div className="home-hero__proof">
                    <span>
                      <strong>{productsCount}+</strong> {labels.productsUnit}
                    </span>
                    <span>
                      <strong>{categoriesCount}</strong> {labels.careCategories}
                    </span>
                  </div>
                )}
              </div>
              <div className="home-hero__visual">
                <span className="home-hero__orbit home-hero__orbit--one" />
                <span className="home-hero__orbit home-hero__orbit--two" />
                <Image
                  src={slide.productImageUrl}
                  alt={slide.productName}
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  sizes="(max-width: 700px) 82vw, (max-width: 1100px) 50vw, 520px"
                  {...(imageDimensions(slide.productImageUrl) ?? { width: 600, height: 600 })}
                />
                <span className="home-hero__note home-hero__note--top">
                  {slide.noteTop}
                </span>
                <span className="home-hero__note home-hero__note--bottom">
                  {slide.noteBottom}
                </span>
                <div className="home-hero__product-label">
                  <small>{slide.productLabel}</small>
                  <strong>{slide.productName}</strong>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <div className="shell home-hero__controls">
          <div className="home-hero__navigation" aria-label={labels.sliderControls}>
            <button
              type="button"
              className="home-hero__arrow home-hero__arrow--previous"
              aria-label={labels.previousSlide}
              onClick={() => goTo(activeIndex - 1)}
            >
              <ArrowIcon />
            </button>
            <div className="home-hero__pagination" aria-label={labels.selectSlide}>
              {slides.map((slide, index) => (
                <button
                  key={`dot-${slide.theme}-${index}`}
                  type="button"
                  className={index === activeIndex ? "is-active" : ""}
                  aria-label={`${labels.showSlide} ${index + 1}`}
                  aria-current={index === activeIndex}
                  onClick={() => goTo(index)}
                />
              ))}
            </div>
            <button
              type="button"
              className="home-hero__arrow home-hero__arrow--next"
              aria-label={labels.nextSlide}
              onClick={() => goTo(activeIndex + 1)}
            >
              <ArrowIcon />
            </button>
          </div>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {labels.slide} {activeIndex + 1} {labels.of} {slides.length}
      </p>
    </section>
  );
}
