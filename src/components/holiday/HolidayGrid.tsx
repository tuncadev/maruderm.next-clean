"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import styles from "./holiday.module.css";

export default function HolidayGrid({ children }: { children: ReactNode }) {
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

    // The browser may have followed the fragment before hydration measured the header.
    const target = document.getElementById(window.location.hash.slice(1));
    if (target && container.contains(target)) {
      target.scrollIntoView({ block: "start", behavior: "instant" });
    }
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`shell ${styles.collectionGrid}`} ref={grid}>
      {children}
    </div>
  );
}
