import { CONSENT_COOKIE, parseConsent } from "@/lib/consent";

const PIXEL_ID = "1457829669604773";
const SCRIPT_ID = "maruderm-meta-pixel";

type PixelCommand = unknown[];
type Pixel = {
  (...args: PixelCommand): void;
  callMethod?: (...args: PixelCommand) => void;
  queue: PixelCommand[];
  push: Pixel;
  loaded: boolean;
  version: string;
  disablePushState?: boolean;
};
type PixelWindow = Window & { fbq?: Pixel; _fbq?: Pixel };

let initialized = false;
let initialPageViewSent = false;
let lastPath: string | null = null;

function marketingAllowed(): boolean {
  const cookie = document.cookie.split("; ").find((item) => item.startsWith(`${CONSENT_COOKIE}=`));
  return parseConsent(cookie?.slice(CONSENT_COOKIE.length + 1))?.marketing === true;
}

function bootstrap(): Pixel {
  const target = window as PixelWindow;
  if (!target.fbq) {
    const pixel = ((...args: PixelCommand) => {
      if (pixel.callMethod) pixel.callMethod(...args);
      else pixel.queue.push(args);
    }) as Pixel;
    pixel.queue = [];
    pixel.push = pixel;
    pixel.loaded = true;
    pixel.version = "2.0";
    // Next.js navigation is tracked explicitly, avoiding automatic duplicates.
    pixel.disablePushState = true;
    target.fbq = pixel;
    target._fbq = pixel;
  }
  return target.fbq;
}

// Grants consent, initializes the pixel and loads the vendor script once.
function preparePixel(): Pixel {
  const pixel = bootstrap();
  // A queued revoke stops Meta's startup queue. Remove it only after renewed
  // consent; once loaded, grant is executed immediately by the vendor.
  if (!pixel.callMethod) {
    pixel.queue = pixel.queue.filter((command) => !(command[0] === "consent" && command[1] === "revoke"));
  }
  pixel("consent", "grant");
  if (!initialized) {
    // Automatic events stay off; only the events sent from this module are tracked.
    pixel("set", "autoConfig", false, PIXEL_ID);
    pixel("init", PIXEL_ID);
    initialized = true;
  }
  if (!document.getElementById(SCRIPT_ID)) {
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    script.onerror = () => {
      script.remove();
      lastPath = null;
    };
    document.head.appendChild(script);
  }
  return pixel;
}

export function trackMetaPageView(path: string): void {
  if (!marketingAllowed()) return;
  const pixel = preparePixel();
  // React effect replays must not count the same navigation twice.
  if (lastPath === path) return;
  lastPath = path;
  if (!initialPageViewSent) pixel("track", "PageView");
  else pixel("trackSingle", PIXEL_ID, "PageView");
  initialPageViewSent = true;
}

export type MetaCartAddition = {
  productId: number;
  quantity: number;
  unitPrice: number;
  currency: string;
};

// Called once per confirmed Store API add; failed adds never reach this.
export function trackMetaAddToCart({ productId, quantity, unitPrice, currency }: MetaCartAddition): void {
  if (!marketingAllowed()) return;
  const id = String(productId);
  const eventID = globalThis.crypto?.randomUUID?.() ?? `atc-${id}-${Date.now()}`;
  preparePixel()("trackSingle", PIXEL_ID, "AddToCart", {
    content_ids: [id],
    content_type: "product",
    contents: [{ id, quantity }],
    value: Math.round(unitPrice * quantity * 100) / 100,
    currency,
  }, { eventID });
}

export function revokeMetaConsent(): void {
  const pixel = (window as PixelWindow).fbq;
  if (pixel) {
    // Discard pending events if consent changes while the vendor script loads.
    if (!pixel.callMethod) {
      pixel.queue = [];
      initialized = false;
      initialPageViewSent = false;
    }
    pixel("consent", "revoke");
  }
  lastPath = null;
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.map((_, index) => parts.slice(index).join(".")).filter((domain) => domain.includes("."))];
  for (const name of ["_fbp", "_fbc"]) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${domain ? `; Domain=${domain}` : ""}${location.protocol === "https:" ? "; Secure" : ""}`;
    }
  }
}
