import { Star } from 'lucide-react';

export function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5`} className="inline-flex gap-0.5 text-primary">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={size} fill={star <= Math.round(rating) ? 'currentColor' : 'none'} aria-hidden />
      ))}
    </span>
  );
}
