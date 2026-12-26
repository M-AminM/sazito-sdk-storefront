export const toolLabels = {
  quiz: "استایل تمرینت",
  size: "سایزیاب",
  outfit: "ست‌ساز",
  doll: "ست روی مانکن",
  pack: "ساک باشگاه",
  swipe: "بکش و پسند کن",
} as const;

export type ShopTool = keyof typeof toolLabels;

export function toolHref(tool: ShopTool) {
  return `/?tool=${tool}#shopping-tools`;
}
