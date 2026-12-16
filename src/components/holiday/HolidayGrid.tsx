"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import styles from "./holiday.module.css";

export default function HolidayGrid({ children, targetSlug }: { children: ReactNode; targetSlug?: string }) {
  const grid = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    const container = grid.current;
    if (!header || !container) return;

    const syncOffset = () => {
      container.style.setProperty("--holiday-header-height", `${header.offsetHeight}px`);
    };

    syncOffset();
    const observer = new ResizeObserver(syncOffset);
    observer.observe(header);

    // Run after route scroll handling, also correcting older fragment links after hydration.
    const slug = targetSlug ?? window.location.hash.slice(1);
    const target = slug && document.getElementById(slug);
    const frame = target && container.contains(target)
      ? requestAnimationFrame(() => target.scrollIntoView({ block: "start", behavior: "instant" }))
      : undefined;
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [targetSlug]);

  return (
    <div className={`shell ${styles.collectionGrid}`} ref={grid}>
      {children}
    </div>
  );
}
