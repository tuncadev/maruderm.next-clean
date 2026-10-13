"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useConsent } from "@/components/consent/ConsentProvider";
import { revokeMetaConsent, trackMetaPageView } from "@/lib/metaPixel";

export default function MetaPixelTracker() {
  const pathname = usePathname();
  const { choices } = useConsent();

  useEffect(() => {
    if (choices.marketing) trackMetaPageView(pathname);
    else revokeMetaConsent();
  }, [choices.marketing, pathname]);

  return null;
}
