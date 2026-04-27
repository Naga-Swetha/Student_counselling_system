import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, max = 5, size = 16, interactive = false, onChange }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star key={i} size={size}
          className={i < Math.round(rating) ? 'star-filled fill-amber-400' : 'star-empty'}
          onClick={() => interactive && onChange?.(i + 1)}
          style={interactive ? { cursor: 'pointer' } : {}}
        />
      ))}
    </div>
  );
}
