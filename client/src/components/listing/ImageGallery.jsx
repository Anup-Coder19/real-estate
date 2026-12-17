import { useState } from 'react';
import { CATEGORY_ICON } from '../../utils/constants.js';

export default function ImageGallery({ images = [], category, title }) {
  const [active, setActive] = useState(0);
  const Icon = CATEGORY_ICON[category];

  if (!images.length) {
    return (
      <div className="grid aspect-video place-items-center rounded-lg bg-brand-soft text-brand/50">
        {Icon && <Icon className="size-16" aria-hidden />}
      </div>
    );
  }
  return (
    <div>
      <div className="aspect-video overflow-hidden rounded-lg bg-brand-soft">
        <img src={images[active].url} alt={`${title} - photo ${active + 1}`} className="size-full object-cover" />
      </div>
      {images.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.publicId}
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === active}
              className={`h-16 w-24 shrink-0 overflow-hidden rounded border-2 ${i === active ? 'border-brand' : 'border-transparent'}`}
            >
              <img src={img.url} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
