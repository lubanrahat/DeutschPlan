"use client";

import { MotionConfig } from "framer-motion";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "deutschplan:reduce-motion";
const EVENT = "deutschplan:reduce-motion";

type MotionPreference = {
  reduceMotion: boolean;
  setReduceMotion: (value: boolean) => void;
};

const MotionPreferenceContext = createContext<MotionPreference | null>(null);

/** Mirrors the stored `user_settings.reduce_motion` value on the client. */
function readStoredPreference() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function MotionPreferenceProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [reduceMotion, setReduceMotionState] = useState(readStoredPreference);

  const apply = useCallback((value: boolean) => {
    setReduceMotionState(value);
    document.documentElement.dataset.reduceMotion = String(value);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(value));
    } catch {
      // Private mode: the in-memory value still applies for this session.
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(reduceMotion);
  }, [reduceMotion]);

  useEffect(() => {
    const handleExternalChange = (event: Event) => {
      const next = (event as CustomEvent<boolean>).detail;
      if (typeof next === "boolean") apply(next);
    };
    window.addEventListener(EVENT, handleExternalChange);
    return () => window.removeEventListener(EVENT, handleExternalChange);
  }, [apply]);

  const value = useMemo(
    () => ({ reduceMotion, setReduceMotion: apply }),
    [reduceMotion, apply],
  );

  return (
    <MotionPreferenceContext.Provider value={value}>
      <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
        {children}
      </MotionConfig>
    </MotionPreferenceContext.Provider>
  );
}

export function useMotionPreference() {
  const context = useContext(MotionPreferenceContext);
  if (!context) {
    throw new Error(
      "useMotionPreference must be used inside MotionPreferenceProvider",
    );
  }
  return context;
}
