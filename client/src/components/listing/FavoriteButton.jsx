import { Heart } from 'lucide-react';
import useFavorites from '../../hooks/useFavorites.js';

export default function FavoriteButton({ listingId, className = '' }) {
  const { isFavorite, toggle } = useFavorites();
  const saved = isFavorite(listingId);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault(); // cards are links - don't navigate when saving
        e.stopPropagation();
        toggle(listingId);
      }}
      aria-pressed={saved}
      aria-label={saved ? 'Remove from saved' : 'Save property'}
      className={`grid size-9 place-items-center rounded-full bg-white/95 text-ink shadow-sm transition-colors hover:text-danger ${className}`}
    >
      <Heart
        className={`size-5 transition-all duration-200 ${
          saved
            ? 'fill-red-500 text-red-500'
            : 'fill-none text-gray-600 hover:text-red-500'
        }`}
      />
    </button>
  );
}
