"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useConsent } from "@/components/consent/ConsentProvider";
import { clearAnalyticsSession, navigationContext, sendAnalyticsEvent } from "@/lib/analytics";
import { readUtm } from "@/lib/utmAttribution";
import { stripLocalePrefix } from "@/i18n/pathname";

function categoryName(pathname: string): string {
  const segment = pathname.split("/").filter(Boolean).at(-1) ?? "catalog";
  return decodeURIComponent(segment).replaceAll("-", " ");
}

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const { choices } = useConsent();
  const startedAt = useRef(0);
  const routePathname = stripLocalePrefix(pathname);

  useEffect(() => {
    if (choices.analytics) return;
    clearAnalyticsSession();
  }, [choices.analytics]);

  useEffect(() => {
    if (!choices.analytics) return;

    startedAt.current = Date.now();
    void sendAnalyticsEvent({
      eventType: "page_view",
      path: pathname,
      objectType: "page",
      ...navigationContext(pathname),
      utm: readUtm(window.location.search),
    });

    if (routePathname === "/catalog" || routePathname.startsWith("/catalog/")) {
      void sendAnalyticsEvent({
        eventType: "category_view",
        path: pathname,
        objectType: "category",
        categoryName: categoryName(routePathname),
      });
    }
    if (routePathname === "/checkout") {
      void sendAnalyticsEvent({ eventType: "checkout_started", path: pathname });
    }
    if (routePathname === "/checkout/success" || routePathname === "/checkout/payment/success") {
      void sendAnalyticsEvent({ eventType: "checkout_completed", path: pathname });
    }

    let engaged = false;
    const markEngaged = () => {
      if (engaged) return;
      engaged = true;
      void sendAnalyticsEvent({
        eventType: "engagement",
        path: pathname,
        durationMs: Date.now() - startedAt.current,
      });
    };
    const timer = window.setTimeout(markEngaged, 10000);
    document.addEventListener("click", markEngaged, { once: true, passive: true });
    document.addEventListener("keydown", markEngaged, { once: true });

    const reached = new Set<number>();
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const depth = Math.min(100, Math.round((window.scrollY / scrollable) * 100));
      [25, 50, 75, 100].forEach((threshold) => {
        if (depth >= threshold && !reached.has(threshold)) {
          reached.add(threshold);
          void sendAnalyticsEvent({ eventType: "scroll_depth", path: pathname, scrollDepth: threshold });
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const seenSteps = new Set<string>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const step = (entry.target as HTMLElement).dataset.analyticsCheckoutStep;
        if (entry.isIntersecting && step && !seenSteps.has(step)) {
          seenSteps.add(step);
          void sendAnalyticsEvent({ eventType: "checkout_step", path: pathname, checkoutStep: step });
        }
      });
    }, { threshold: 0.35 });
    document.querySelectorAll<HTMLElement>("[data-analytics-checkout-step]").forEach((element) => observer.observe(element));

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("click", markEngaged);
      document.removeEventListener("keydown", markEngaged);
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, [choices.analytics, pathname, routePathname]);

  return null;
}
