"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";

export type AccountTab = "overview" | "orders" | "profile" | "wishlist" | "notifications" | "recent";

const VALID_TABS: AccountTab[] = ["overview", "orders", "profile", "wishlist", "notifications", "recent"];

function tabFromHash(hash: string): AccountTab {
  const key = hash.replace("#", "");

  return (VALID_TABS as string[]).includes(key) ? (key as AccountTab) : "overview";
}

function subscribe(callback: () => void): () => void {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function getSnapshot(): AccountTab {
  return tabFromHash(window.location.hash);
}

function getServerSnapshot(): AccountTab {
  return "overview";
}

interface AccountTabContextValue {
  active: AccountTab;
  setActive: (tab: AccountTab) => void;
}

const AccountTabContext = createContext<AccountTabContextValue | null>(null);

export function AccountTabProvider({ children }: { children: ReactNode }) {
  const active = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setActive = (tab: AccountTab) => {
    window.location.hash = tab;
  };

  return <AccountTabContext.Provider value={{ active, setActive }}>{children}</AccountTabContext.Provider>;
}

export function useAccountTab(): AccountTabContextValue {
  const context = useContext(AccountTabContext);

  if (!context) {
    throw new Error("useAccountTab must be used within an AccountTabProvider");
  }

  return context;
}
