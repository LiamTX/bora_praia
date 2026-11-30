"use client";

import { useCallback, useEffect, useState } from "react";
import { product } from "@/config/product";
import type { Beach } from "@/types/api";

const updateEvent = "praia-certa:recent-beaches-updated";

export function useRecentBeaches(beaches: Beach[]) {
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);

  useEffect(() => {
    const read = () => {
      try {
        const stored = JSON.parse(localStorage.getItem(product.recentStorageKey) ?? "[]");
        setRecentSlugs(Array.isArray(stored) ? stored.filter((item) => typeof item === "string") : []);
      } catch {
        setRecentSlugs([]);
      }
    };
    read();
    window.addEventListener(updateEvent, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(updateEvent, read);
      window.removeEventListener("storage", read);
    };
  }, []);

  const addRecent = useCallback((beach: Beach) => {
    const next = [beach.slug, ...recentSlugs.filter((slug) => slug !== beach.slug)].slice(0, 5);
    setRecentSlugs(next);
    try {
      localStorage.setItem(product.recentStorageKey, JSON.stringify(next));
    } catch {
      return;
    }
    window.dispatchEvent(new Event(updateEvent));
  }, [recentSlugs]);

  const recentBeaches = recentSlugs
    .map((slug) => beaches.find((beach) => beach.slug === slug))
    .filter((beach): beach is Beach => Boolean(beach));

  return { recentBeaches, addRecent };
}
