/** Keep the API's complete product path, while navigating within this app. */
export function localProductHref(value?: string, { search = "", hash = "#top" } = {}) {
  if (!value?.trim()) return undefined;
  try {
    const url = new URL(value, "https://store.invalid");
    if (!["http:", "https:"].includes(url.protocol)) return undefined;
    const parts = url.pathname.split("/").filter(Boolean);
    if (!parts.length) return undefined;
    return `/products/${parts.map(part => encodeURIComponent(decodeURIComponent(part))).join("/")}${search}${hash}`;
  } catch { return undefined; }
}
