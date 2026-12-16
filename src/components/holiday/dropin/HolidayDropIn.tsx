"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Locale } from "@/i18n/config";
import { HOLIDAY_CATALOG_PATH, holidayLink } from "@/lib/holidayLinks";
import Fir from "./Fir";
import { hangFir } from "./motion";
import styles from "./holiday.module.css";

type Props = {
  placement: "home_dropin" | "catalog_dropin";
  locale: Locale;
};

function Rope({ id, width }: { id: string; width: number }) {
  return (
    <g fill="none" strokeLinecap="round">
      <defs>
        <path id={id} />
      </defs>
      <use href={`#${id}`} strokeWidth={width + 2} stroke="#6f5232" />
      <use href={`#${id}`} strokeWidth={width} stroke="#b8946a" />
      <use
        href={`#${id}`}
        strokeWidth={width * 0.6}
        stroke="#e2c9a3"
        strokeDasharray={`${width * 0.5} ${width}`}
      />
    </g>
  );
}

export default function HolidayDropIn({ placement, locale }: Props) {
  const [state, setState] = useState<"waiting" | "open" | "leaving" | "closed">("waiting");
  const stage = useRef<HTMLElement>(null);
  const tree = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const motion = useRef<ReturnType<typeof hangFir> | null>(null);
  const active = state === "open" || state === "leaving";
  const ru = locale === "ru";
  const title = ru ? "Праздничные наборы" : "Святкові набори";
  const closeLabel = ru ? "Скрыть объявление" : "Сховати оголошення";

  useEffect(() => {
    if (placement === "catalog_dropin") {
      const timer = window.setTimeout(() => setState("open"), 500);
      return () => window.clearTimeout(timer);
    }
    const section = document.getElementById("home-categories");
    if (!section) return;
    const events = new AbortController();
    const check = () => {
      if (window.scrollY <= 0 || section.getBoundingClientRect().bottom > window.innerHeight) return;
      events.abort();
      setState("open");
    };
    window.addEventListener("scroll", check, { passive: true, signal: events.signal });
    window.addEventListener("resize", check, { signal: events.signal });
    check();
    return () => events.abort();
  }, [placement]);

  useLayoutEffect(() => {
    if (!active) return;
    const scene = stage.current!;
    motion.current = hangFir(
      tree.current!,
      tag.current!,
      scene.querySelector<SVGPathElement>("#fir-rope")!,
      scene.querySelector<SVGPathElement>("#fir-twine")!,
    );
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && getComputedStyle(scene).visibility === "visible") setState("leaving");
    };
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("keydown", escape);
      motion.current?.destroy();
      motion.current = null;
    };
  }, [active]);

  useEffect(() => {
    if (state !== "leaving") return;
    const timer = window.setTimeout(() => setState("closed"), motion.current?.leave());
    return () => window.clearTimeout(timer);
  }, [state]);

  if (state === "waiting") return null;
  const close = () => setState("leaving");
  return createPortal(
    state === "closed" ? (
      <button type="button" className={styles.reopen} onClick={() => setState("open")}>
        {title}
      </button>
    ) : (
      <aside
        className={styles.stage}
        ref={stage}
        aria-label={title}
        data-holiday-dropin={state}
        inert={state === "leaving"}
      >
        <div className={styles.scrim} aria-hidden="true" onClick={close} />
        <svg className={styles.layer} aria-hidden="true">
          <Rope id="fir-rope" width={6} />
          <Rope id="fir-twine" width={2.5} />
        </svg>
        <div ref={tree} className={styles.tree}>
          <Fir />
        </div>
        <div ref={tag} className={styles.tag}>
          <button type="button" className={styles.mobileClose} aria-label={closeLabel} onClick={close}>
            ×
          </button>
          <h2>{title}</h2>
          <p>
            {ru
              ? "Уход для лица, волос и тела, собранный в подарок."
              : "Догляд для обличчя, волосся й тіла, зібраний у подарунок."}
          </p>
          <Link href={holidayLink(locale, HOLIDAY_CATALOG_PATH, placement)}>
            {ru ? "Посмотреть наборы" : "Переглянути набори"}
          </Link>
        </div>
        <button type="button" className={styles.close} aria-label={closeLabel} onClick={close}>
          ×
        </button>
      </aside>
    ),
    document.body,
  );
}
