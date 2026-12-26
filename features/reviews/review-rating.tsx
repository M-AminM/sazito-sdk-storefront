import { Star } from "lucide-react";
import { number } from "@/features/catalog/filters";

const ratingNumber = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 });

export function Stars({ rate }: { rate: number }) {
  const rating = Number.isFinite(rate) ? Math.min(5, Math.max(0, rate)) : 0;
  return <span className="review-stars" role="img" aria-label={`امتیاز ${ratingNumber.format(rating)} از ۵`}>
    {[1, 2, 3, 4, 5].map(value => <Star key={value} aria-hidden="true" fill={value <= Math.round(rating) ? "currentColor" : "none"} />)}
  </span>;
}

export function ReviewTotal({ average, total }: { average: number; total: number }) {
  return <span className="review-total">
    <strong>{ratingNumber.format(average)} از ۵</strong><span>({number.format(total)} دیدگاه)</span>
  </span>;
}
