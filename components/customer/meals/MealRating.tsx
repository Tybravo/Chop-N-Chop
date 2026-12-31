import { Star } from "lucide-react";

/** Shows nothing for meals and vendors without ratings. */
export function MealRating({ rating, count }: { rating?: number | null; count: number }) {
  if (!rating || count === 0) return null;
  return (
    <span className="inline-flex items-center gap-1 text-[12px] font-bold text-gray-700 dark:text-gray-300">
      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
      <span className="sr-only">Rated</span> {rating.toFixed(1)} <span className="font-medium text-gray-500 dark:text-gray-400">({count})</span>
    </span>
  );
}
