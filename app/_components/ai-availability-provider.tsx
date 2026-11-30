"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { loadAiAvailability } from "@/app/_actions/ai-availability";

const STALE_MS = 30_000;

const disabled = {
  professionalAiEnabled: false,
  athleteAiEnabled: false,
  accountType: null as string | null,
  enabled: false,
  chatEnabled: false,
  planningEnabled: false,
};
const Context = createContext(disabled);
export function AiAvailabilityProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(disabled);
  const pathname = usePathname();
  const prevPathnameRef = useRef<string | null>(pathname);
  const lastFetchedAtRef = useRef(0);
  const inflightRef = useRef(false);

  const refresh = useCallback(async (force = false) => {
    const now = Date.now();
    if (inflightRef.current) return;
    if (
      !force &&
      lastFetchedAtRef.current > 0 &&
      now - lastFetchedAtRef.current < STALE_MS
    ) {
      return;
    }

    inflightRef.current = true;
    try {
      const next = await loadAiAvailability();
      lastFetchedAtRef.current = Date.now();
      setState(next);
    } catch {
      setState(disabled);
    } finally {
      inflightRef.current = false;
    }
  }, []);

  useEffect(() => {
    let active = true;
    void loadAiAvailability()
      .then((next) => {
        if (!active) return;
        lastFetchedAtRef.current = Date.now();
        setState(next);
      })
      .catch(() => {
        if (active) setState(disabled);
      });
    const reload = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const forceReload = () => {
      void refresh(true);
    };
    const timer = window.setInterval(reload, STALE_MS);
    window.addEventListener("focus", reload);
    window.addEventListener("ai-availability-changed", forceReload);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("focus", reload);
      window.removeEventListener("ai-availability-changed", forceReload);
    };
  }, [refresh]);

  useEffect(() => {
    const prev = prevPathnameRef.current;
    prevPathnameRef.current = pathname;
    if (
      prev &&
      prev !== pathname &&
      (prev.startsWith("/auth") || prev === "/onboarding")
    ) {
      let active = true;
      void loadAiAvailability()
        .then((next) => {
          if (!active) return;
          lastFetchedAtRef.current = Date.now();
          setState(next);
        })
        .catch(() => {
          if (active) setState(disabled);
        });
      return () => {
        active = false;
      };
    }
  }, [pathname]);
  return <Context.Provider value={state}>{children}</Context.Provider>;
}
export function useAiAvailability() {
  return useContext(Context);
}
export function AiFeature({
  children,
  audience,
  capability,
}: {
  children: ReactNode;
  audience?: "COACH" | "ATHLETE";
  capability?: "chat" | "planning";
}) {
  const policy = useAiAvailability();
  const permitted =
    capability === "chat"
      ? policy.chatEnabled
      : capability === "planning"
        ? policy.planningEnabled
        : policy.enabled;
  const enabled = permitted && (!audience || audience === policy.accountType);
  return enabled ? children : null;
}
