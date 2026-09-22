"use client";

import { useEffect } from "react";
import { recordRecentlyViewed } from "@/lib/recentlyViewed";
import { useConsent } from "@/components/consent/ConsentProvider";

export default function RecentlyViewedTracker({ productId }: { productId: number }) {
  const { choices } = useConsent();

  useEffect(() => {
    if (choices.functional) recordRecentlyViewed(productId);
  }, [choices.functional, productId]);

  return null;
}
