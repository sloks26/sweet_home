import React, { useState, useEffect } from 'react';
import { Star, ChevronLeft, ChevronRight, Sparkles, Quote } from 'lucide-react';

export const TestimonialsSection = ({ testimonials = [] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const list = Array.isArray(testimonials) ? testimonials : [];

  // Autoplay suave cada 6 segundos cuando hay más de 1 reseña real
  useEffect(() => {
    if (isPaused || list.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % list.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused, list.length]);

  const handlePrev = () => {
    if (list.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + list.length) % list.length);
  };

  const handleNext = () => {
    if (list.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % list.length);
  };

  const currentItem = list[currentIndex] || list[0] || null;

  return (
    <section
      className="relative w-full bg-gradient-to-b from-[#F8ECF4] via-[#FDF7FA] to-[#F3E5EF] text-[#1A0D26] py-20 px-4 sm:px-8 border-b border-[#E7D4E1] overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Foco radial sutil detrás de la tarjeta */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[280px] rounded-full bg-gold-light/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-5xl mx-auto space-y-10">
        {/* Encabezado */}
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-galaxy-light uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 text-gold-dark" />
            <span>Experiencias Reales Sweet Home</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1A0D26] tracking-tight">
            Lo que dicen{' '}
            <span className="italic font-normal text-galaxy-DEFAULT">nuestras clientas</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#685B78]">
            Opiniones verificadas de personas reales en Costa Rica que confían en nuestra boutique.
          </p>
        </div>

        {/* Carrusel de Reseñas Aprobadas o Invitación Inicial */}
        <div className="relative max-w-3xl mx-auto">
          {currentItem ? (
            <>
              <div className="relative">
                {/* Capa trasera de profundidad */}
                <div
                  className="hidden sm:block absolute inset-x-5 -bottom-2.5 top-3 rounded-3xl bg-white/60 border border-[#E6D3E1] shadow-md pointer-events-none"
                  aria-hidden="true"
                />
                <div className="relative z-10 p-8 sm:p-12 rounded-3xl bg-gradient-to-b from-white via-white to-[#FCF7FA] border border-[#E5D2DF] border-t-white shadow-[0_24px_55px_-18px_rgba(43,18,76,0.20),0_6px_18px_-6px_rgba(184,134,11,0.12)] flex flex-col items-center text-center space-y-6 overflow-hidden transition-all duration-500">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-b from-[#FFFDF8] to-[#F7EAD2] border border-gold-DEFAULT/35 shadow-[0_8px_18px_-6px_rgba(184,134,11,0.3),inset_0_2px_4px_rgba(255,255,255,0.95)] flex items-center justify-center">
                    <Quote className="w-6 h-6 text-[#A87708]" />
                  </div>

                <div className="flex items-center gap-1.5 text-gold-dark">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < (currentItem.rating || 5)
                          ? 'fill-current text-gold-dark'
                          : 'text-[#E0D4DC]'
                      }`}
                    />
                  ))}
                </div>

                <p className="font-serif text-base sm:text-xl text-[#3A2C4B] italic leading-relaxed max-w-2xl">
                  &ldquo;{currentItem.comment}&rdquo;
                </p>

                <div className="flex items-center gap-3.5 pt-4 border-t border-[#F2E8F0] w-full justify-center">
                  {currentItem.clientAvatar ? (
                    <img
                      src={currentItem.clientAvatar}
                      alt={currentItem.clientName}
                      className="w-11 h-11 rounded-full object-cover border-2 border-gold-DEFAULT/40 shadow-sm"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#2B124C] to-[#1A0B2E] text-gold-light font-serif font-bold text-base flex items-center justify-center border-2 border-gold-DEFAULT/50 shadow-sm shrink-0">
                      {(currentItem.clientName || 'C').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="text-left">
                    <h3 className="font-serif text-base font-bold text-[#1A0D26]">
                      {currentItem.clientName}
                    </h3>
                    <span className="text-xs text-galaxy-light font-medium block">
                      {currentItem.clientLocation || 'Costa Rica'}
                    </span>
                  </div>
                </div>
                </div>
              </div>

              {list.length > 1 && (
                <>
                  <button
                    onClick={handlePrev}
                    className="absolute left-0 sm:-left-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border border-[#EBDCE6] text-[#1A0D26] hover:text-galaxy-DEFAULT hover:border-gold-DEFAULT shadow-md flex items-center justify-center transition-all cursor-pointer"
                    aria-label="Testimonio anterior"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <button
                    onClick={handleNext}
                    className="absolute right-0 sm:-right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border border-[#EBDCE6] text-[#1A0D26] hover:text-galaxy-DEFAULT hover:border-gold-DEFAULT shadow-md flex items-center justify-center transition-all cursor-pointer"
                    aria-label="Siguiente testimonio"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  <div className="flex items-center justify-center gap-2 pt-6">
                    {list.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentIndex(idx)}
                        className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                          currentIndex === idx
                            ? 'w-6 bg-gold-dark'
                            : 'w-2 bg-[#D9C8D6] hover:bg-gold-DEFAULT/50'
                        }`}
                        aria-label={`Ir al testimonio ${idx + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="relative">
              <div
                className="hidden sm:block absolute inset-x-5 -bottom-2.5 top-3 rounded-3xl bg-white/60 border border-[#E6D3E1] shadow-md pointer-events-none"
                aria-hidden="true"
              />
              <div className="relative z-10 p-8 sm:p-10 rounded-3xl bg-gradient-to-b from-white via-white to-[#FCF7FA] border border-[#E5D2DF] border-t-white shadow-[0_24px_55px_-18px_rgba(43,18,76,0.20),0_6px_18px_-6px_rgba(184,134,11,0.12)] text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-b from-[#FFFDF8] to-[#F7EAD2] border border-gold-DEFAULT/35 shadow-[0_10px_20px_-6px_rgba(184,134,11,0.3),inset_0_2px_4px_rgba(255,255,255,0.95)] flex items-center justify-center">
                  <Quote className="w-6 h-6 text-[#A87708]" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#1A0D26]">
                  ¿Ya recibiste tu pedido de Sweet Home & Boutique CR?
                </h3>
                <p className="text-xs sm:text-sm text-[#685B78] max-w-lg mx-auto leading-relaxed">
                  Aquí solo mostramos reseñas 100% reales de nuestras clientas. ¡Sé la primera en
                  compartir tu experiencia con nosotros!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
