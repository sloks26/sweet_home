import React from 'react';
import { Instagram } from 'lucide-react';

export const InstagramFeedSection = ({ storeSettings }) => {
  const instaHandle = storeSettings?.social?.instagram?.handle || '@sweethomeandboutiquecr';
  const instaUrl =
    storeSettings?.social?.instagram?.url || 'https://instagram.com/sweethomeandboutiquecr';

  const instaPhotos = [
    {
      url: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=500&q=80',
      alt: 'Hogar cálido'
    },
    {
      url: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=500&q=80',
      alt: 'Perfumes exclusivos'
    },
    {
      url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&q=80',
      alt: 'Bolsos y moda'
    },
    {
      url: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500&q=80',
      alt: 'Velas y aromaterapia'
    },
    {
      url: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=500&q=80',
      alt: 'Empaques de regalo'
    }
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-16">
      {/* Feed Instagram */}
      <div className="space-y-6 text-center">
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-text-primary">
            Síguenos en Instagram{' '}
            <a
              href={instaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold-gradient font-script text-4xl sm:text-5xl inline-block px-2 -mx-1 hover:brightness-110 transition-all"
            >
              {instaHandle}
            </a>
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {instaPhotos.map((photo, idx) => (
            <a
              key={idx}
              href={instaUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${photo.alt} en Instagram ${instaHandle}`}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-night-950 border border-gold-DEFAULT/20 block"
            >
              <img
                src={photo.url}
                alt={photo.alt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-night-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-gold-light">
                <Instagram className="w-8 h-8 drop-shadow-md" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default InstagramFeedSection;
