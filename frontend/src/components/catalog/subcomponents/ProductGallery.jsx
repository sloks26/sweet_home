import React, { useState, useRef } from 'react';
import { ZoomIn } from 'lucide-react';
import Badge from '../../ui/Badge';

export const ProductGallery = ({
  images = [],
  productName,
  hasDiscount,
  discountPercent,
  isNew,
  isAdult
}) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isZooming, setIsZooming] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const imageContainerRef = useRef(null);

  const displayImages =
    images.length > 0
      ? images
      : [
          {
            url: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&q=80',
            alt: productName
          }
        ];

  const currentImage = displayImages[selectedImageIndex] || displayImages[0];

  const handleMouseMove = (e) => {
    if (!imageContainerRef.current) return;
    const { left, top, width, height } = imageContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPosition({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  return (
    <div className="space-y-4">
      {/* Marco editorial limpio de la imagen */}
      <div
        ref={imageContainerRef}
        onMouseEnter={() => setIsZooming(true)}
        onMouseLeave={() => setIsZooming(false)}
        onMouseMove={handleMouseMove}
        className="relative aspect-[4/3] sm:aspect-square w-full rounded-3xl overflow-hidden bg-white/[0.97] border border-gold-DEFAULT/35 cursor-crosshair group shadow-[0_24px_60px_-15px_rgba(0,0,0,0.75)]"
      >
        <img
          src={currentImage.url}
          alt={currentImage.alt || productName}
          className={`relative z-10 w-full h-full object-contain p-3 transition-opacity duration-200 ${
            isZooming ? 'md:opacity-0' : 'opacity-100'
          }`}
        />

        {/* Lente de Zoom Ampliado en tiempo real */}
        {isZooming && (
          <div
            className="absolute inset-0 z-20 pointer-events-none hidden md:block bg-white"
            style={{
              backgroundImage: `url(${currentImage.url})`,
              backgroundPosition: `${zoomPosition.x}% ${zoomPosition.y}%`,
              backgroundSize: '210%',
              backgroundRepeat: 'no-repeat'
            }}
          />
        )}

        {/* Badges Flotantes limpios sobre la imagen */}
        <div className="absolute top-3.5 left-3.5 z-30 flex flex-col gap-1.5 pointer-events-none">
          {hasDiscount && (
            <Badge variant="discount" size="sm">
              -{discountPercent}% OFF
            </Badge>
          )}
          {isNew && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#1A0D26]/90 border border-gold-DEFAULT/50 text-gold-light text-[10px] font-bold tracking-wide shadow-md">
              Nuevo
            </span>
          )}
          {isAdult && (
            <Badge variant="adult" size="sm">
              +18 Discreto
            </Badge>
          )}
        </div>

        {/* Indicador sutil de zoom */}
        {!isZooming && (
          <div className="hidden md:flex absolute bottom-3.5 right-3.5 z-30 px-2.5 py-1 rounded-full bg-night-950/75 backdrop-blur-sm border border-gold-DEFAULT/25 text-[10px] text-white/90 items-center gap-1.5 pointer-events-none">
            <ZoomIn className="w-3 h-3 text-gold-bright" />
            <span>Acercar</span>
          </div>
        )}
      </div>

      {/* Tira de Miniaturas */}
      {displayImages.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-thin">
          {displayImages.map((img, idx) => (
            <button
              key={img.id || idx}
              onClick={() => setSelectedImageIndex(idx)}
              className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 border transition-all ${
                selectedImageIndex === idx
                  ? 'border-gold-bright ring-2 ring-gold-DEFAULT/50 shadow-gold-sm scale-105'
                  : 'border-night-700/80 opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={img.url}
                alt={img.alt || `Vista ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductGallery;
