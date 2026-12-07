import React, { useState, useRef, useEffect } from 'react';
import { Heart, Eye, ShoppingBag, Check } from 'lucide-react';
import ResponsiveImage from '../ui/ResponsiveImage';
import { useCartStore } from '../../store/cartStore';
import { useWishlistStore } from '../../store/wishlistStore';
import { isProductNewBadgeActive } from '../../utils/productBadges';

export const ProductCard = ({ product, onQuickView, onClick }) => {
  const addItem = useCartStore((state) => state.addItem);
  const { isInWishlist, toggleWishlist } = useWishlistStore();
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    };
  }, []);

  const isFavorited = isInWishlist(product.id);
  const isOutOfStock = typeof product.stock === 'number' && product.stock <= 0;
  const coverImage =
    product.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=600&q=80';

  // Descuento porcentual si aplica
  const discountPercent =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;

  const handleCardClick = (e) => {
    if (onClick && !e.target.closest('button')) {
      onClick(product);
    }
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    addItem(product);
    setJustAdded(true);
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    addedTimerRef.current = setTimeout(() => {
      setJustAdded(false);
    }, 1200);
  };

  return (
    <div
      onClick={handleCardClick}
      className="group editorial-card overflow-hidden flex flex-col justify-between cursor-pointer border border-[#EEDDE8] hover:border-gold-DEFAULT/60 bg-white"
    >
      {/* Contenedor Fotográfico sin recortes: Producto completo siempre visible */}
      <div className="relative aspect-square overflow-hidden bg-gradient-to-b from-[#FDF8FB] to-[#F7EEF4] flex items-center justify-center p-3">
        {/* Fondo ambiental sutil que armoniza con los colores del producto */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25 blur-lg scale-110 pointer-events-none"
          style={{ backgroundImage: `url(${coverImage})` }}
        />

        <ResponsiveImage
          src={coverImage}
          alt={product.name}
          aspectRatio="1/1"
          objectFit="contain"
          width={480}
          height={480}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          containerClassName="w-full h-full flex items-center justify-center relative z-10"
          className={`transition-all duration-500 ease-out drop-shadow-[0_10px_16px_rgba(26,13,38,0.14)] group-hover:scale-105 group-hover:-translate-y-1 ${
            isOutOfStock ? 'opacity-65 grayscale-[30%]' : ''
          }`}
        />

        {/* Badges Discretos Superiores */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 pointer-events-none">
          {isOutOfStock && (
            <span className="px-2.5 py-0.5 rounded-full bg-night-950/90 text-rose-200 border border-rose-400/40 text-[10px] font-bold tracking-wider uppercase shadow-sm">
              Agotado
            </span>
          )}
          {!isOutOfStock && isProductNewBadgeActive(product) && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#1A0D26]/90 text-gold-light text-[10px] font-bold tracking-wider uppercase shadow-sm border border-gold-DEFAULT/50">
              Nuevo
            </span>
          )}
          {discountPercent && (
            <span className="px-2.5 py-0.5 rounded-full bg-nebula-magenta text-white text-[10px] font-bold tracking-wider uppercase shadow-sm">
              -{discountPercent}%
            </span>
          )}
          {product.isAdult && (
            <span className="px-2 py-0.5 rounded-full bg-night-950/80 text-gold-light text-[10px] font-semibold tracking-wider">
              🔞 +18
            </span>
          )}
        </div>

        {/* Botón Favoritos 3D Flotante */}
        <div className="absolute top-3 right-3 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product);
            }}
            className={`p-2.5 rounded-full cursor-pointer transition-all ${
              isFavorited
                ? 'bg-gradient-to-b from-pink-500 to-nebula-magenta text-white border border-pink-300/60 shadow-[0_3px_0_#86198f,0_6px_14px_rgba(192,38,211,0.4)] hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-[0_1px_0_#86198f]'
                : 'btn-3d-white text-[#685B78] hover:text-nebula-magenta'
            }`}
            aria-label={isFavorited ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          >
            <Heart className={`w-3.5 h-3.5 pointer-events-none ${isFavorited ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Vista Rápida en Hover (Escritorio) */}
        {onQuickView && (
          <div className="absolute bottom-3 inset-x-3 hidden sm:flex justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(product);
              }}
              className="btn-glow-border w-full py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-gold-bright pointer-events-none" />
              <span>Vista Rápida</span>
            </button>
          </div>
        )}
      </div>

      {/* Información del Producto Limpia (Abajo de la fotografía) */}
      <div className="p-3.5 sm:p-5 flex flex-col justify-between flex-1 space-y-3 bg-white">
        <div>
          <span className="text-[10px] font-bold text-galaxy-light uppercase tracking-widest block">
            {product.category?.name || 'Sweet Home'}
          </span>

          <h3 className="font-serif text-base sm:text-lg font-bold text-[#1A0D26] line-clamp-1 mt-1 group-hover:text-galaxy-DEFAULT transition-colors">
            {product.name}
          </h3>

          <p className="text-xs text-[#685B78] line-clamp-2 mt-1 leading-relaxed">
            {product.shortDescription || product.description}
          </p>
        </div>

        {/* Precios y Botón Táctil 3D de Carrito */}
        <div className="pt-3 border-t border-[#F2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex sm:flex-col items-baseline sm:items-start gap-2 sm:gap-0">
            <div className="text-base sm:text-lg font-extrabold text-[#1A0D26] tabular-nums">
              ₡{product.price.toLocaleString('es-CR')}
            </div>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <div className="text-[11px] sm:text-xs text-[#7A6A8C] line-through font-medium tabular-nums">
                ₡{product.compareAtPrice.toLocaleString('es-CR')}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className={`w-full sm:w-auto min-h-[38px] px-3.5 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 ${
              isOutOfStock
                ? 'bg-[#F3EDF2] text-[#8E7F9B] border border-[#E2D6E0] font-semibold cursor-not-allowed'
                : justAdded
                  ? 'btn-glow-gold cursor-pointer'
                  : 'btn-glow-border cursor-pointer'
            }`}
            title={isOutOfStock ? 'Producto temporalmente agotado' : 'Agregar al carrito'}
          >
            {isOutOfStock ? (
              <span>Agotado</span>
            ) : justAdded ? (
              <>
                <Check className="w-3.5 h-3.5 pointer-events-none" />
                <span>¡Listo!</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5 pointer-events-none" />
                <span>Agregar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
