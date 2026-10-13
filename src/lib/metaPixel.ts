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
};
type PixelWindow = Window & { fbq?: Pixel; _fbq?: Pixel };

let initialized = false;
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
    target.fbq = pixel;
    target._fbq = pixel;
  }
  return target.fbq;
}

export function trackMetaPageView(path: string): void {
  if (!marketingAllowed()) return;
  const pixel = bootstrap();
  if (!initialized) {
    pixel("consent", "revoke");
    // Keep this integration limited to the supplied PageView event.
    pixel("set", "autoConfig", false, PIXEL_ID);
    pixel("init", PIXEL_ID);
    initialized = true;
  }
  pixel("consent", "grant");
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
  // React effect replays must not count the same navigation twice.
  if (lastPath === path) return;
  lastPath = path;
  pixel("trackSingle", PIXEL_ID, "PageView");
}

export function revokeMetaConsent(): void {
  const pixel = (window as PixelWindow).fbq;
  if (pixel) {
    // Discard pending events if consent changes while the vendor script loads.
    pixel.queue = pixel.queue.filter((command) =>
      !["track", "trackSingle"].includes(String(command[0])) &&
      !(command[0] === "consent" && command[1] === "grant"),
    );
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
