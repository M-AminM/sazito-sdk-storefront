"use client";

import { useSyncExternalStore } from "react";

const storageKey = "khaneh-favorites";
const empty: number[] = [];
let favorites = empty;
let stored: string | null | undefined;
const listeners = new Set<() => void>();

function snapshot() {
  try {
    const value = localStorage.getItem(storageKey);
    if (stored !== value) {
      const parsed: unknown = JSON.parse(value ?? "[]");
      favorites = Array.isArray(parsed) ? parsed.filter((id): id is number => Number.isSafeInteger(id)) : empty;
      stored = value;
    }
  } catch { /* Keep the in-memory list if storage is unavailable. */ }
  return favorites;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function useFavorites() {
  return useSyncExternalStore(subscribe, snapshot, () => empty);
}

export function toggleFavorite(id: number) {
  const current = snapshot();
  favorites = current.includes(id) ? current.filter(item => item !== id) : [...current, id];
  try {
    const value = JSON.stringify(favorites);
    localStorage.setItem(storageKey, value);
    stored = value;
  } catch { /* Keep the in-memory list if storage is unavailable. */ }
  for (const notify of listeners) notify();
}
