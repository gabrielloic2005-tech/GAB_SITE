'use client';

import { useState } from 'react';
import { ImageIcon } from 'lucide-react';
import { ProductArt } from './ProductArt';

type GalleryImage = { id: string; filename: string; alt: string | null };

export function ProductGallery({
  images,
  categorySlug,
  name
}: {
  images: GalleryImage[];
  categorySlug: string;
  name: string;
}) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="overflow-hidden rounded-2xl border border-steel-200 bg-ink-900 shadow-industrial">
        <div className="aspect-[4/3] w-full">
          <ProductArt categorySlug={categorySlug} className="h-full w-full" />
        </div>
        <p className="flex items-center gap-2 border-t border-white/10 px-4 py-3 text-xs text-steel-400">
          <ImageIcon className="h-3.5 w-3.5 flex-none text-amber-400" aria-hidden="true" />
          Representative illustration — design and colour may vary slightly from the product supplied.
        </p>
      </div>
    );
  }

  const current = images[Math.min(active, images.length - 1)];

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-steel-200 bg-ink-900 shadow-industrial">
        <div className="aspect-[4/3] w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/uploads/${current.filename}`} alt={current.alt || name} className="h-full w-full object-cover" />
        </div>
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2.5">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1} of ${images.length}`}
              aria-pressed={i === active}
              className={`overflow-hidden rounded-lg border-2 bg-ink-900 transition ${
                i === active ? 'border-amber-500' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/uploads/${img.filename}`} alt="" className="aspect-[4/3] w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
