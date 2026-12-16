"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import Link from "next/link";
import { holidayLink, HOLIDAY_CATALOG_PATH } from "@/lib/holidayLinks";
import Globe from "./Globe";
import Lineup from "./Lineup";
import SetOffer from "./SetOffer";
import { palette, sets } from "./sets";
import styles from "./holiday.module.css";

function Sky() {
  const snow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sky = snow.current!;
    const flakes = Array.from({ length: 135 }, () => {
      const flake = document.createElement("i");
      flake.style.left = Math.random() * 108 - 8 + "%";
      flake.style.opacity = String(0.16 + Math.random() * 0.55);
      flake.style.setProperty("--size", 1 + Math.random() * 3.2 + "px");
      flake.style.setProperty("--speed", 14 + Math.random() * 18 + "s");
      flake.style.setProperty("--start", -Math.random() * 32 + "s");
      return flake;
    });
    sky.replaceChildren(...flakes);
    return () => sky.replaceChildren();
  }, []);
  return <div ref={snow} className={styles.snow} aria-hidden="true" />;
}

function Heading({ title }: { title: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [first, second] = title.split("|");
  useEffect(() => {
    const heading = ref.current!;
    const fit = () => {
      if (!heading.isConnected) return;
      heading.style.fontSize = "";
      if (window.matchMedia("(max-width: 760px)").matches) return;
      const widest = Math.max(...Array.from(heading.children, (line) => line.getBoundingClientRect().width));
      if (widest > heading.clientWidth) {
        heading.style.fontSize =
          (parseFloat(getComputedStyle(heading).fontSize) * heading.clientWidth) / widest + "px";
      }
    };
    fit();
    document.fonts.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [title]);
  return (
    <h1 ref={ref} className={styles.title}>
      <span>{first}</span> <span>{second}</span>
    </h1>
  );
}

export default function HolidayHero({ locale }: { locale: Locale }) {
  const ru = locale === "ru";
  const root = useRef<HTMLElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const playing = visible && !paused && !detailsOpen;
  const set = sets[index];
  const collection = ru ? "Праздничные наборы" : "Святкові набори";

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      setReduced(preference.matches);
      if (preference.matches) setPaused(true);
    };
    const followLink = () => {
      const match = sets.findIndex((item) => "#" + item.slug === location.hash);
      if (match >= 0) {
        setIndex(match);
        setPaused(true);
      }
    };
    let inView = false;
    const syncVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncVisibility();
    });
    observer.observe(root.current!);
    syncMotion();
    followLink();
    preference.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    window.addEventListener("hashchange", followLink);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
      window.removeEventListener("hashchange", followLink);
    };
  }, []);

  function select(next: number) {
    const target = (next + sets.length) % sets.length;
    setIndex(target);
    setPaused(true);
    history.replaceState(history.state, "", "#" + sets[target].slug);
  }

  return (
    <section
      ref={root}
      aria-label={collection}
      aria-roledescription="Карусель"
      className={[styles.campaign, playing ? "" : styles.paused].join(" ")}
      style={palette(set)}
      onKeyDown={(event) => {
        if (detailsOpen || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "ArrowLeft") select(index - 1);
        if (event.key === "ArrowRight") select(index + 1);
      }}
    >
      <div className={styles.skies} aria-hidden="true">
        {sets.map((item, i) => (
          <div
            key={item.slug}
            className={styles.sky + (index === i ? " " + styles.active : "")}
            style={palette(item)}
          />
        ))}
      </div>
      <Sky />
      <div
        className={styles.hero}
        onPointerDown={(event) => {
          if (event.isPrimary && !detailsOpen && !(event.target as Element).closest("dialog")) {
            swipe.current = { x: event.clientX, y: event.clientY };
          }
        }}
        onPointerCancel={() => {
          swipe.current = null;
        }}
        onPointerUp={(event) => {
          const start = swipe.current;
          swipe.current = null;
          if (!start || !event.isPrimary || detailsOpen) return;
          const dx = event.clientX - start.x;
          if (Math.abs(dx) > Math.max(45, Math.abs(event.clientY - start.y) * 1.5))
            select(index - Math.sign(dx));
        }}
      >
        <div className={styles.intro}>
          <div className={styles.edition}>
            <svg
              viewBox="0 0 36 36"
              width="28"
              height="28"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            >
              {[0, 60, 120, 180, 240, 300].map((angle) => (
                <path
                  key={angle}
                  d="M18 2v16m-4-13 4 4 4-4m-9 5 5 4 5-4"
                  transform={`rotate(${angle} 18 18)`}
                />
              ))}
            </svg>
            <Link
              className={styles.collectionLink}
              prefetch={false}
              scroll={false}
              href={holidayLink(locale, HOLIDAY_CATALOG_PATH, "home_hero", set.slug)}
            >
              {collection} <span aria-hidden="true">→</span>
            </Link>
            <span className={styles.separator} />
            <span>
              {set.items.length} {ru ? "средства" : "засоби"}
            </span>
          </div>
          <Heading title={set.title[locale]} />
          <p className={styles.description}>{set.description[locale]}</p>
        </div>
        <Globe
          label={ru ? "Встряхнуть снежный шар" : "Струсити снігову кулю"}
          playing={playing}
          reduced={reduced}
        >
          <Lineup key={set.slug} set={set} />
        </Globe>
        <SetOffer set={set} locale={locale} placement="home_hero" onOpenChange={setDetailsOpen} />
      </div>
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.arrow}
          aria-label={ru ? "Предыдущий набор" : "Попередній набір"}
          onClick={() => select(index - 1)}
        >
          <svg viewBox="0 0 30 20" aria-hidden="true">
            <path d="M28 10H2m9-9-9 9 9 9" />
          </svg>
        </button>
        <span>{String(index + 1).padStart(2, "0")}</span>
        <div className={styles.steps}>
          {sets.map((item, i) => (
            <button
              key={item.slug}
              type="button"
              aria-label={item.title[locale].replace("|", " ")}
              aria-current={i === index}
              onClick={() => select(i)}
              onAnimationEnd={() => {
                if (i === index && playing) setIndex((index + 1) % sets.length);
              }}
            />
          ))}
        </div>
        <span>{String(sets.length).padStart(2, "0")}</span>
        <button
          type="button"
          className={styles.arrow}
          aria-label={ru ? "Следующий набор" : "Наступний набір"}
          onClick={() => select(index + 1)}
        >
          <svg viewBox="0 0 30 20" aria-hidden="true">
            <path d="M2 10h26m-9-9 9 9-9 9" />
          </svg>
        </button>
        <button
          type="button"
          className={styles.motion}
          aria-label={paused ? (ru ? "Воспроизвести" : "Відтворити") : ru ? "Приостановить" : "Призупинити"}
          onClick={() => setPaused(!paused)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={paused ? "M6 4L19 12L6 20Z" : "M8 5v14M16 5v14"} />
          </svg>
        </button>
      </div>
      <div className="sr-only" aria-live={paused ? "polite" : "off"}>
        {set.title[locale].replace("|", " ")}, {set.price} ₴
      </div>
    </section>
  );
}
