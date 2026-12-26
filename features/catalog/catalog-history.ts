"use client";

import { useSyncExternalStore } from "react";
import type { CatalogGroup, SortOrder } from "./filters";

export type CatalogView = {
  group: CatalogGroup;
  query: string;
  expanded: boolean;
  sort: SortOrder;
  inStock: boolean;
  onSale: boolean;
  category?: number;
  minPrice: string;
  maxPrice: string;
  page: number;
  showFilters: boolean;
};

const viewKey = "pulseCatalogView";
const positionKey = "pulseCatalogPosition";
const changed = "pulse:catalog-view";

function readView(): string {
  const saved = window.history.state?.[viewKey];
  return typeof saved === "string" ? saved : "";
}

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(changed, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(changed, onChange);
  };
}

export function useCatalogView(initial: CatalogView) {
  const snapshot = useSyncExternalStore(subscribe, readView, () => "");
  const view = snapshot ? JSON.parse(snapshot) as CatalogView : initial;

  function update(patch: Partial<CatalogView>) {
    const current = readView();
    const next = { ...(current ? JSON.parse(current) as CatalogView : view), ...patch };
    // Keep filters with the catalog entry so Back can restore them without adding a history entry per edit.
    window.history.replaceState({ ...window.history.state, [viewKey]: JSON.stringify(next) }, "");
    window.dispatchEvent(new Event(changed));
  }

  return { view, update };
}

export function rememberCatalogPosition(rail: HTMLUListElement | null) {
  const position = { top: window.scrollY, left: rail?.scrollLeft ?? 0 };
  window.history.replaceState({ ...window.history.state, [positionKey]: position }, "");
}

export function restoreCatalogPosition(rail: HTMLUListElement | null) {
  const position = window.history.state?.[positionKey];
  if (!position || !Number.isFinite(position.top) || !Number.isFinite(position.left)) return;
  rail?.scrollTo({ left: position.left, behavior: "instant" });
  window.scrollTo({ top: position.top, behavior: "instant" });
  window.history.replaceState({ ...window.history.state, [positionKey]: null }, "");
}
