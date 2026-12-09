export type RailMetrics = {
  direction: string;
  scrollLeft: number;
  scrollWidth: number;
  clientWidth: number;
};

/** Logical progress starts at the reading edge, including RTL's negative scrollLeft. */
export function railPosition({ direction, scrollLeft, scrollWidth, clientWidth }: RailMetrics) {
  const max = Math.max(0, scrollWidth - clientWidth);
  const position = Math.min(max, Math.max(0, direction === "rtl" ? -scrollLeft : scrollLeft));
  return { position, max };
}

export function railScrollTarget(metrics: RailMetrics, step: "next" | "previous") {
  const { position, max } = railPosition(metrics);
  const distance = Math.max(1, metrics.clientWidth);
  const target = Math.min(max, Math.max(0, position + (step === "next" ? distance : -distance)));
  return target === 0 ? 0 : metrics.direction === "rtl" ? -target : target;
}
