"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import {
  getWishlistIdsAction,
  isLoggedInAction,
  toggleWishlistAction,
} from "@/app/actions/wishlist";
import { useConsent } from "@/components/consent/ConsentProvider";

const STORAGE_KEY = "maruderm-wishlist";

interface WishlistContextValue {
  ids: number[];
  ready: boolean;
  pending: boolean;
  loggedIn: boolean;
  isSaved: (productId: number) => boolean;
  toggle: (productId: number) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

function readLocalWishlist(): number[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "number") : [];
  } catch {
    return [];
  }
}

function writeLocalWishlist(ids: number[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors (private browsing, quota, etc.).
  }
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<number[]>([]);
  const [loggedIn, setLoggedIn] = useState(false);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const pathname = usePathname();
  const { choices } = useConsent();

  useEffect(() => {
    // Re-checks on every navigation, not just on mount: login/register/logout
    // redirect via a Server Action, which keeps this provider (in the root
    // layout) mounted across the transition -- without this, `loggedIn`
    // would stay stuck at whatever it was when the app first loaded.
    isLoggedInAction().then((value) => {
      setLoggedIn(value);

      if (value) {
        getWishlistIdsAction()
          .then(setIds)
          .finally(() => setReady(true));
      } else {
        setIds(choices.functional ? readLocalWishlist() : []);
        setReady(true);
      }
    });
  }, [pathname, choices.functional]);

  const toggle = useCallback(
    async (productId: number) => {
      if (!ready) return;

      setPending(true);

      try {
        if (loggedIn) {
          const next = await toggleWishlistAction(productId);
          setIds(next);
        } else {
          setIds((current) => {
            const next = current.includes(productId)
              ? current.filter((id) => id !== productId)
              : [...current, productId];
            if (choices.functional) writeLocalWishlist(next);
            return next;
          });
        }
      } finally {
        setPending(false);
      }
    },
    [choices.functional, loggedIn, ready],
  );

  const isSaved = useCallback((productId: number) => ids.includes(productId), [ids]);

  return (
    <WishlistContext.Provider value={{ ids, ready, pending, loggedIn, isSaved, toggle }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }

  return context;
}
