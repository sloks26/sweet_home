import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, ShoppingBag, Check, Share2 } from 'lucide-react';
import Button from '../ui/Button';
import WhatsAppIcon from '../ui/WhatsAppIcon';
import ProductGallery from './subcomponents/ProductGallery';
import ProductInfoTabs from './subcomponents/ProductInfoTabs';
import { useCartStore } from '../../store/cartStore';
import { useWishlistStore } from '../../store/wishlistStore';
import { isProductNewBadgeActive } from '../../utils/productBadges';

export const ProductDetailModal = ({
  isOpen,
  onClose,
  product,
  onBuyNow,
  storeSettings,
  legalPolicies,
  onOpenLegalDoc
}) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState({});
  const [addedToCartSuccess, setAddedToCartSuccess] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  const addItem = useCartStore((state) => state.addItem);
  const { isInWishlist, toggleWishlist } = useWishlistStore();

  const isFavorited = product ? isInWishlist(product.id) : false;

  const isOutOfStock = product ? product.stock <= 0 : false;
  const isLowStock = product
    ? product.stock > 0 && product.stock <= (product.lowStockThreshold || 5)
    : false;

  const hasDiscount = product && product.compareAtPrice && product.compareAtPrice > product.price;
  const savingsAmount = hasDiscount ? Number(product.compareAtPrice) - Number(product.price) : 0;
  const discountPercent = hasDiscount
    ? Math.round((savingsAmount / product.compareAtPrice) * 100)
    : 0;

  const renderEditorialHeadline = (rawTitle) => {
    const words = String(rawTitle || '').trim().split(/\s+/);
    if (words.length <= 1) {
      return <span className="text-gold-gradient">{rawTitle}</span>;
    }
    return (
      <>
        {words.slice(0, -1).join(' ')}{' '}
        <span className="text-gold-gradient">{words[words.length - 1]}</span>
      </>
    );
  };

  const leadSubtitle =
    product?.shortDescription?.trim() ||
    (product?.description
      ? product.description.split(/[.!?]\s/)[0]?.slice(0, 170)
      : 'Calidad garantizada y empaque boutique con envío a todo Costa Rica.');

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    const cartItems = useCartStore.getState().items;
    let variantKey = 'default';
    if (selectedVariants) {
      const entries = Object.entries(selectedVariants).filter(([_, v]) => Boolean(v));
      if (entries.length > 0) {
        variantKey = entries
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([k, v]) => `${k}:${v}`)
          .join('|');
      }
    }
    const itemKey = `${product.id}_${variantKey}`;
    const alreadyInCart = cartItems.some((i) => i.key === itemKey);

    if (!alreadyInCart) {
      addItem(product, quantity, selectedVariants);
    }

    if (onBuyNow) {
      onClose();
      onBuyNow();
    }
  };

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setAddedToCartSuccess(false);

      if (product.variants && product.variants.length > 0) {
        const initialVariants = {};
        product.variants.forEach((v) => {
          try {
            const opts = typeof v.options === 'string' ? JSON.parse(v.options) : v.options;
            if (Array.isArray(opts) && opts.length > 0) {
              initialVariants[v.name] = opts[0];
            }
          } catch (e) {
            initialVariants[v.name] = v.options;
          }
        });
        setSelectedVariants(initialVariants);
      } else {
        setSelectedVariants({});
      }
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem(product, quantity, selectedVariants);
    setAddedToCartSuccess(true);
    setTimeout(() => setAddedToCartSuccess(false), 2500);
  };

  const handleWhatsAppConsult = () => {
    const phone = (storeSettings?.whatsapp || '50664656625').replace(/\D/g, '');
    const variantEntries = Object.entries(selectedVariants).filter(([_, v]) => Boolean(v));
    const variantText =
      variantEntries.length > 0
        ? `\n✨ Variante: ${variantEntries.map(([k, v]) => `${k}: ${v}`).join(', ')}`
        : '';
    const formattedPrice = `₡${Number(product.price || 0).toLocaleString('es-CR')}`;
    const productUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/producto/${encodeURIComponent(product.slug || product.id)}`
        : '';

    const message = encodeURIComponent(
      `¡Hola Sweet Home & Boutique CR! 💖\n\nMe gustaría consultar sobre este producto:\n🛍️ *${product.name}*${variantText}\n💰 Precio: ${formattedPrice}\n${productUrl ? `🔗 Ver en tienda: ${productUrl}\n` : ''}\n¿Tienen disponibilidad para envío o entrega? Muchas gracias ✨`
    );

    window.open(`https://wa.me/${phone}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopyProductLink = async () => {
    if (typeof window === 'undefined') return;
    const shareUrl = `${window.location.origin}/producto/${encodeURIComponent(product.slug || product.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${product.name} — Sweet Home & Boutique CR`,
          url: shareUrl
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShareLink(true);
      setTimeout(() => setCopiedShareLink(false), 2500);
    } catch {
      window.prompt('Copia el enlace directo de este producto:', shareUrl);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        {/* Fondo oscuro */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-night-950/85 backdrop-blur-md"
        />

        {/* Modal Principal estilo Editorial High-Converting */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 18 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-5xl bg-gradient-to-br from-[#1B0C2E] via-[#120721] to-[#090312] border border-gold-DEFAULT/35 rounded-3xl overflow-hidden shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)] z-10 my-auto flex flex-col max-h-[92vh]"
        >
          {/* Halo dorado ambiental sutil */}
          <div
            className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-gold-DEFAULT/10 blur-[100px]"
            aria-hidden="true"
          />

          {/* Botón Cerrar */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-30 p-2 rounded-full bg-night-950/85 border border-gold-DEFAULT/30 text-text-secondary hover:text-gold-light hover:border-gold-DEFAULT/70 transition-all shadow-md cursor-pointer"
            aria-label="Cerrar detalle"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative z-10 overflow-y-auto flex-1 p-5 sm:p-9 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* COLUMNA IZQUIERDA (Desktop): Copy Editorial, Precio en Colones y CTA */}
              <div className="lg:col-span-6 order-2 lg:order-1 space-y-5">
                {/* Categoría y SKU */}
                <div className="flex flex-wrap items-center justify-between gap-2 pr-10 text-[11px] text-text-muted">
                  <div className="flex items-center gap-2 uppercase tracking-widest font-semibold text-gold-bright/90">
                    <span>{product.category?.name || 'Boutique'}</span>
                    {product.subcategory?.name && (
                      <>
                        <span className="text-text-muted">•</span>
                        <span className="text-text-secondary normal-case tracking-normal font-medium">
                          {product.subcategory.name}
                        </span>
                      </>
                    )}
                  </div>
                  {product.sku && <span className="font-mono">SKU: {product.sku}</span>}
                </div>

                {/* Título Editorial de Alto Impacto + Subtítulo */}
                <div className="space-y-3">
                  <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-[1.1] tracking-tight">
                    {renderEditorialHeadline(product.name)}
                  </h1>
                  <p className="text-sm sm:text-[15px] text-text-secondary leading-relaxed max-w-lg">
                    {leadSubtitle}
                  </p>
                </div>

                {/* Bloque de Precio Estilo Conversión en Colones (₡) */}
                <div className="pt-1 space-y-2">
                  <span className="text-xs font-medium text-text-secondary block">
                    {hasDiscount ? 'Precio especial' : 'Precio en boutique'}
                  </span>
                  <div className="flex flex-wrap items-center gap-5">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-4xl sm:text-5xl font-extrabold text-gold-gradient tracking-tight leading-none">
                        ₡{Number(product.price || 0).toLocaleString('es-CR')}
                      </span>
                      <span className="text-xs font-semibold text-gold-light/75">CRC</span>
                    </div>

                    {hasDiscount && (
                      <>
                        <div className="h-10 w-px bg-white/15" aria-hidden="true" />
                        <div className="space-y-0.5 text-xs">
                          <div className="text-text-muted">
                            Antes{' '}
                            <span className="text-base sm:text-lg line-through font-semibold text-white/75 ml-1">
                              ₡{Number(product.compareAtPrice).toLocaleString('es-CR')}
                            </span>
                          </div>
                          <div className="text-gold-bright font-semibold">
                            Ahorras ₡{savingsAmount.toLocaleString('es-CR')}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] pt-1">
                    <span className="text-text-muted flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-status-success" />
                      IVA incluido • SINPE Móvil y Transferencia
                    </span>
                    {isOutOfStock ? (
                      <span className="text-status-error font-semibold">Agotado temporalmente</span>
                    ) : isLowStock ? (
                      <span className="text-status-warning font-semibold">
                        Quedan {product.stock} unidades
                      </span>
                    ) : (
                      <span className="text-status-success font-semibold">
                        Disponible ({product.stock})
                      </span>
                    )}
                  </div>
                </div>

                {/* Variantes */}
                {product.variants && product.variants.length > 0 && (
                  <div className="space-y-4 pt-2 border-t border-night-700/60">
                    {product.variants.map((v) => {
                      let optionsList = [];
                      try {
                        optionsList =
                          typeof v.options === 'string' ? JSON.parse(v.options) : v.options;
                      } catch (e) {
                        optionsList = [v.options];
                      }

                      return (
                        <div key={v.id || v.name} className="space-y-2">
                          <label className="text-xs font-semibold text-gold-light uppercase tracking-wider flex items-center justify-between">
                            <span>{v.name}:</span>
                            <span className="text-text-primary normal-case font-medium">
                              {selectedVariants[v.name] || 'Seleccionar'}
                            </span>
                          </label>

                          <div className="flex flex-wrap gap-2">
                            {optionsList.map((opt) => {
                              const isSelected = selectedVariants[v.name] === opt;
                              return (
                                <button
                                  key={opt}
                                  onClick={() =>
                                    setSelectedVariants((prev) => ({ ...prev, [v.name]: opt }))
                                  }
                                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                                    isSelected
                                      ? 'bg-gold-metallic text-night-950 border border-gold-bright shadow-gold-sm scale-105'
                                      : 'bg-night-800 text-text-secondary border border-night-700 hover:border-gold-DEFAULT/40 hover:text-text-primary'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* CTA Principal Pill Dorado + Controles Secundarios */}
                <div className="space-y-3 pt-1">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={handleBuyNow}
                    className="w-full sm:w-auto min-w-[260px] px-9 py-3.5 rounded-full bg-gradient-to-r from-[#FAEAAC] via-[#F2C14E] to-[#C89220] text-[#140722] font-bold text-sm sm:text-base shadow-[0_12px_32px_-6px_rgba(242,193,78,0.55)] hover:brightness-105 hover:-translate-y-0.5 active:scale-[0.99] disabled:opacity-45 disabled:pointer-events-none transition-all cursor-pointer"
                  >
                    {isOutOfStock ? 'Agotado temporalmente' : 'Comprar Ahora'}
                  </button>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <div className="flex items-center border border-night-700 rounded-full bg-night-900/90 p-1">
                      <button
                        type="button"
                        onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                        disabled={quantity <= 1 || isOutOfStock}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-text-secondary hover:text-gold-light hover:bg-night-800 disabled:opacity-30 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-bold text-xs text-text-primary">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((prev) => Math.min(product.stock, prev + 1))}
                        disabled={quantity >= product.stock || isOutOfStock}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-text-secondary hover:text-gold-light hover:bg-night-800 disabled:opacity-30 cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <Button
                      variant={addedToCartSuccess ? 'outline' : 'secondary'}
                      size="sm"
                      icon={addedToCartSuccess ? Check : ShoppingBag}
                      disabled={isOutOfStock}
                      onClick={handleAddToCart}
                    >
                      {addedToCartSuccess ? '¡Agregado!' : 'Agregar al carrito'}
                    </Button>

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      className={`p-2.5 rounded-full border transition-all cursor-pointer ${
                        isFavorited
                          ? 'border-nebula-magenta bg-nebula-magenta/20 text-nebula-light'
                          : 'border-night-700 bg-night-900/80 text-text-secondary hover:text-nebula-light hover:border-nebula-magenta/40'
                      }`}
                      title={isFavorited ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                    >
                      <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleWhatsAppConsult}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#25D366]/15 via-[#128C7E]/20 to-[#25D366]/15 border border-[#25D366]/45 text-[#25D366] font-semibold text-xs flex items-center justify-center gap-2 hover:bg-[#25D366]/25 hover:border-[#25D366] transition-all cursor-pointer"
                    >
                      <WhatsAppIcon className="w-4 h-4 shrink-0" />
                      <span>Consultar por WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyProductLink}
                      className="w-full py-2.5 px-4 rounded-xl bg-night-900/80 border border-gold-DEFAULT/30 text-gold-light font-semibold text-xs flex items-center justify-center gap-2 hover:bg-gold-DEFAULT/15 hover:border-gold-DEFAULT transition-all cursor-pointer"
                    >
                      {copiedShareLink ? (
                        <>
                          <Check className="w-4 h-4 text-status-success shrink-0" />
                          <span className="text-status-success">¡Enlace copiado!</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-4 h-4 shrink-0" />
                          <span>Compartir este producto</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* COLUMNA DERECHA (Desktop): Showcase Fotográfico */}
              <div className="lg:col-span-6 order-1 lg:order-2">
                <ProductGallery
                  images={product.images}
                  productName={product.name}
                  hasDiscount={hasDiscount}
                  discountPercent={discountPercent}
                  isNew={isProductNewBadgeActive(product)}
                  isAdult={product.isAdult}
                />
              </div>
            </div>

            {/* Pestañas inferiores */}
            <ProductInfoTabs
              product={product}
              legalPolicies={legalPolicies}
              onOpenLegalDoc={onOpenLegalDoc}
            />
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ProductDetailModal;
