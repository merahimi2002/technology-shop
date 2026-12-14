import { Star } from 'lucide-react';

export function ProductRatingStars({
  score,
  size = 16,
}: {
  score: number;
  size?: number;
}) {
  return (
    <span className="inline-flex gap-0.5" dir="ltr" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <span
          key={index}
          className="relative block shrink-0 text-base-content/45"
        >
          <Star size={size} />
          <span
            className="absolute inset-y-0 left-0 overflow-hidden text-warning"
            style={{
              width: `${Math.max(0, Math.min(100, score * 100 - index * 100))}%`,
            }}
          >
            <Star size={size} className="fill-current" />
          </span>
        </span>
      ))}
    </span>
  );
}
