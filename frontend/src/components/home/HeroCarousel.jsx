import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import Button from '../ui/Button';
import { HERO_VIDEO_SCENES, HERO_PHRASE_SETS } from './heroConstants';

export const HeroCarousel = ({ banners = [], isMenuOpen = false, onSelectCategory }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phraseTick, setPhraseTick] = useState(0);
  const [videoSceneIdx, setVideoSceneIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showMobileArrows, setShowMobileArrows] = useState(true);
  const [failedVideos, setFailedVideos] = useState({});
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 640 : false
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  // Soporte de Swipe táctil en móvil y sincronización exacta por cuadro del video
  const touchStartXRef = useRef(0);
  const touchEndXRef = useRef(0);
  const arrowTimerRef = useRef(null);
  const videoRef = useRef(null);

  const syncSceneFromTime = (t) => {
    let nextScene = 0;
    if (t >= 15.5 || t < 2.4) nextScene = 0;
    else if (t < 5.15) nextScene = 1;
    else if (t < 8.15) nextScene = 2;
    else if (t < 10.9) nextScene = 3;
    else nextScene = 4;
    setVideoSceneIdx((prev) => (prev === nextScene ? prev : nextScene));
  };

  useEffect(() => {
    if (prefersReducedMotion || failedVideos[currentIndex]) return undefined;
    let rafId = null;
    const pollVideoClock = () => {
      const vid = videoRef.current;
      if (vid && !vid.paused) {
        syncSceneFromTime(vid.currentTime);
      }
      rafId = requestAnimationFrame(pollVideoClock);
    };
    rafId = requestAnimationFrame(pollVideoClock);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [currentIndex, prefersReducedMotion, failedVideos]);

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 640px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleViewport = () => setIsMobileViewport(mobileQuery.matches);
    const handleMotion = () => setPrefersReducedMotion(motionQuery.matches);

    handleViewport();
    handleMotion();
    mobileQuery.addEventListener?.('change', handleViewport);
    motionQuery.addEventListener?.('change', handleMotion);
    return () => {
      mobileQuery.removeEventListener?.('change', handleViewport);
      motionQuery.removeEventListener?.('change', handleMotion);
    };
  }, []);

  useEffect(() => {
    // Mostrar flechas brevemente al inicio (3 segundos) para enseñar al usuario que se desliza, y luego desvanecerlas
    arrowTimerRef.current = setTimeout(() => {
      setShowMobileArrows(false);
    }, 3000);
    return () => {
      if (arrowTimerRef.current) clearTimeout(arrowTimerRef.current);
    };
  }, []);

  // Banner principal de video multiservicio si la API está cargando o vacía
  const slides =
    banners.length > 0
      ? banners
      : [
          {
            id: 'default-1',
            title: 'Donde cada detalle ilumina tu hogar y tu estilo',
            subtitle:
              'Descubre piezas exclusivas, aromas cautivadores y moda que realza tu esencia con envíos a todo Costa Rica.',
            badge: 'Nueva Colección 2026',
            ctaText: 'Explorar Catálogo',
            ctaLink: '#catalogo',
            videoUrl: '/videos/hero-boutique-desktop.mp4',
            mobileVideoUrl: '/videos/hero-boutique-mobile.mp4',
            desktopImage: '/videos/hero-poster-desktop.jpg',
            mobileImage: '/videos/hero-poster-mobile.jpg'
          }
        ];

  useEffect(() => {
    if (currentIndex >= slides.length) {
      setCurrentIndex(0);
    }
  }, [slides.length, currentIndex]);

  // Autoplay: 10.5s en slides con video para disfrutar el recorrido completo, 7s en fotografía
  useEffect(() => {
    if (isPaused || isMenuOpen || slides.length <= 1) return undefined;
    const activeSlide = slides[currentIndex];
    const hasVideo = Boolean(
      activeSlide?.videoUrl && !failedVideos[currentIndex] && !prefersReducedMotion
    );
    const delayMs = hasVideo ? 10500 : 7000;
    const timer = setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, delayMs);
    return () => clearTimeout(timer);
  }, [currentIndex, isPaused, isMenuOpen, slides, failedVideos, prefersReducedMotion]);

  // Transición suave de frases doradas cada 3.2 segundos (solo en slides estáticos sin video)
  useEffect(() => {
    const activeSlide = slides[currentIndex];
    const hasVideo = Boolean(activeSlide?.videoUrl && !failedVideos[currentIndex]);
    if (isPaused || isMenuOpen || prefersReducedMotion || hasVideo) return undefined;
    const phraseInterval = setInterval(() => {
      setPhraseTick((prev) => prev + 1);
    }, 3200);
    return () => clearInterval(phraseInterval);
  }, [isPaused, isMenuOpen, prefersReducedMotion, slides, currentIndex, failedVideos]);

  const renderEditorialHeadline = (titleText) => {
    const rawTitle = String(titleText || '');
    const lower = rawTitle.toLowerCase();
    const matchedConfig = HERO_PHRASE_SETS.find((cfg) => lower.includes(cfg.match));

    if (!matchedConfig) {
      const words = rawTitle.trim().split(/\s+/);
      if (words.length <= 2) {
        return <span className="text-gold-shimmer inline-block px-2 -mx-2">{rawTitle}</span>;
      }
      const splitPoint = Math.max(1, words.length - 2);
      return (
        <>
          {words.slice(0, splitPoint).join(' ')}{' '}
          <span className="font-script text-gold-shimmer text-4xl sm:text-7xl lg:text-8xl font-normal inline-block px-4 sm:px-6 py-2 sm:py-3 -mx-4 sm:-mx-6 -my-1.5 sm:-my-2.5 leading-[1.3] drop-shadow-[0_2px_14px_rgba(242,193,78,0.38)]">
            {words.slice(splitPoint).join(' ')}
          </span>
        </>
      );
    }

    const activePhrase = matchedConfig.phrases[phraseTick % matchedConfig.phrases.length];

    return (
      <>
        {matchedConfig.prefix && <span className="block">{matchedConfig.prefix}</span>}
        <span className="block my-0.5 sm:my-1 min-h-[1.32em] overflow-visible">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activePhrase}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="font-script text-gold-shimmer text-4xl sm:text-7xl lg:text-8xl font-normal inline-block sm:whitespace-nowrap px-4 sm:px-6 py-2 sm:py-3 -mx-4 sm:-mx-6 -my-2 sm:-my-3 leading-[1.3] drop-shadow-[0_2px_14px_rgba(242,193,78,0.38)]"
            >
              {activePhrase}
            </motion.span>
          </AnimatePresence>
        </span>
        {matchedConfig.suffix && <span className="block">{matchedConfig.suffix}</span>}
      </>
    );
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  // Manejo de Gestos Swipe en Móvil
  const handleTouchStart = (e) => {
    setIsPaused(true);
    touchStartXRef.current = e.touches[0].clientX;
    touchEndXRef.current = e.touches[0].clientX;

    // Mostrar brevemente al tocar y volver a desvanecer tras 2s para mantener pantalla limpia
    setShowMobileArrows(true);
    if (arrowTimerRef.current) clearTimeout(arrowTimerRef.current);
    arrowTimerRef.current = setTimeout(() => {
      setShowMobileArrows(false);
    }, 2000);
  };

  const handleTouchMove = (e) => {
    touchEndXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diff = touchStartXRef.current - touchEndXRef.current;
    const threshold = 45; // Mínimo de píxeles para reconocer swipe

    if (diff > threshold) {
      nextSlide(); // Swipe izquierda -> siguiente slide
    } else if (diff < -threshold) {
      prevSlide(); // Swipe derecha -> slide anterior
    }

    // Reactivar autoplay tras interacción
    setTimeout(() => setIsPaused(false), 3000);
  };

  return (
    <section
      className="relative w-full h-[520px] sm:h-[600px] lg:h-[680px] overflow-hidden select-none bg-night-950"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-label="Galería Hero Principal"
    >
      {slides.map((slide, idx) => {
        const isActive = idx === currentIndex;
        const isFirst = idx === 0;
        const rawVideoSrc = isMobileViewport
          ? slide.mobileVideoUrl || slide.videoUrl
          : slide.videoUrl;
        const canRenderVideo = Boolean(rawVideoSrc && !failedVideos[idx] && !prefersReducedMotion);
        const isBoutiqueVideo = String(rawVideoSrc || '').includes('hero-boutique');
        const videoPoster = isBoutiqueVideo
          ? isMobileViewport
            ? '/videos/hero-poster-mobile.jpg'
            : '/videos/hero-poster-desktop.jpg'
          : isMobileViewport
            ? slide.mobileImage || slide.desktopImage
            : slide.desktopImage;
        const currentVideoScene = HERO_VIDEO_SCENES[videoSceneIdx] || HERO_VIDEO_SCENES[0];
        const useSyncedSceneCopy = canRenderVideo && isBoutiqueVideo;
        const activeCtaText = useSyncedSceneCopy
          ? currentVideoScene.ctaText
          : slide.ctaText || 'Ver Colección';
        const activeCtaLink = useSyncedSceneCopy
          ? currentVideoScene.ctaLink
          : slide.ctaLink || '#catalogo';

        return (
          <div
            key={slide.id || idx}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {/* Video Cinemático Adaptativo o Imagen HD del Slide (strictly absolute background) */}
            {canRenderVideo ? (
              <video
                ref={isActive ? videoRef : undefined}
                key={rawVideoSrc}
                src={rawVideoSrc}
                poster={videoPoster}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                aria-hidden="true"
                onError={() => setFailedVideos((prev) => ({ ...prev, [idx]: true }))}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
            ) : (
              <picture className="absolute inset-0 w-full h-full block">
                <source
                  media="(max-width: 640px)"
                  srcSet={
                    slide.mobileImage ||
                    `${slide.desktopImage.split('?')[0]}?w=768&q=80&auto=format&fit=crop`
                  }
                />
                <img
                  src={slide.desktopImage}
                  alt={slide.title}
                  width={1920}
                  height={680}
                  loading={isFirst ? 'eager' : 'lazy'}
                  fetchPriority={isFirst ? 'high' : 'auto'}
                  decoding={isFirst ? 'sync' : 'async'}
                  className="w-full h-full object-cover object-center"
                />
              </picture>
            )}

            {/* Degradado cinematográfico: en móvil deja despejada toda la mitad superior del video; en PC protege el lateral izquierdo */}
            <div className="hidden sm:block absolute inset-0 bg-gradient-to-r from-night-950/90 via-night-950/60 to-transparent pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-t from-night-950/95 via-night-950/55 via-45% to-transparent sm:from-night-950/80 sm:via-transparent sm:to-black/20 pointer-events-none" />

            {/* Contenido de la Diapositiva: abajo en móvil para mostrar el video arriba, centrado en PC */}
            <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-12 flex flex-col justify-end pb-6 sm:pb-0 sm:justify-center">
              <div className="max-w-2xl space-y-2 sm:space-y-4">
                {useSyncedSceneCopy ? (
                  <div className="min-h-[122px] sm:min-h-[250px] flex flex-col justify-end sm:justify-center">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={currentVideoScene.key}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-1.5 sm:space-y-4"
                      >
                        <h1 className="font-serif text-[22px] sm:text-5xl lg:text-6xl font-bold text-white leading-[1.12] sm:leading-[1.15] tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
                          <span className="block">{currentVideoScene.prefix}</span>
                          <span className="block my-0 sm:my-1">
                            <span className="font-script text-gold-shimmer text-[33px] sm:text-7xl lg:text-8xl font-normal inline-block sm:whitespace-nowrap px-3 sm:px-6 py-0.5 sm:py-3 -mx-3 sm:-mx-6 -my-0.5 sm:-my-3 leading-[1.2] sm:leading-[1.3] drop-shadow-[0_2px_14px_rgba(242,193,78,0.38)]">
                              {currentVideoScene.script}
                            </span>
                          </span>
                          <span className="block">{currentVideoScene.suffix}</span>
                          <span className="sr-only">
                            {' '}
                            - Sweet Home & Boutique CR | Tienda en Línea Costa Rica
                          </span>
                        </h1>
                        <p className="font-sans text-[11px] sm:text-base text-white/95 font-medium leading-snug sm:leading-relaxed max-w-lg line-clamp-2 sm:line-clamp-none drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                          {currentVideoScene.subtitle}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                ) : (
                  <>
                    {isFirst ? (
                      <h1 className="font-serif text-[22px] sm:text-5xl lg:text-6xl font-bold text-white leading-[1.12] sm:leading-[1.15] tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
                        {renderEditorialHeadline(slide.title)}
                        <span className="sr-only">
                          {' '}
                          - Sweet Home & Boutique CR | Tienda en Línea Costa Rica
                        </span>
                      </h1>
                    ) : (
                      <h2 className="font-serif text-[22px] sm:text-5xl lg:text-6xl font-bold text-white leading-[1.12] sm:leading-[1.15] tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
                        {renderEditorialHeadline(slide.title)}
                      </h2>
                    )}

                    {slide.subtitle && (
                      <p className="font-sans text-[11px] sm:text-base text-white/95 font-medium leading-snug sm:leading-relaxed max-w-lg line-clamp-2 sm:line-clamp-none drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                        {slide.subtitle}
                      </p>
                    )}
                  </>
                )}

                <div className="pt-1 sm:pt-2 flex flex-nowrap items-center gap-2 sm:gap-4">
                  <Button
                    variant="glowGold"
                    size="lg"
                    iconRight={ArrowRight}
                    className="!text-[13px] sm:!text-base !px-3.5 sm:!px-6 !py-2.5 sm:!py-3.5 !gap-1.5 sm:!gap-2.5 whitespace-nowrap shrink-0"
                    onClick={() => {
                      if (activeCtaLink.startsWith('#')) {
                        const el = document.querySelector(activeCtaLink);
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      } else {
                        const slug = activeCtaLink.replace('/categoria/', '').replace('/', '');
                        if (onSelectCategory && slug) {
                          onSelectCategory(slug);
                        } else {
                          const el = document.querySelector('#catalogo');
                          if (el) el.scrollIntoView({ behavior: 'smooth' });
                        }
                      }
                    }}
                  >
                    {activeCtaText}
                  </Button>

                  <Button
                    variant="glow"
                    size="lg"
                    className="!text-[13px] sm:!text-base !px-3.5 sm:!px-6 !py-2.5 sm:!py-3.5 !gap-1.5 sm:!gap-2.5 whitespace-nowrap shrink-0"
                    onClick={() => {
                      const el = document.querySelector('#nuestra-historia');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    Nuestra Historia
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Flechas de Navegación: Siempre visibles y claras en PC; en móvil aparecen 3s para educar y desaparecen */}
      {slides.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className={`absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-night-950/80 border border-gold-DEFAULT/50 text-gold-light hover:text-gold-bright hover:border-gold-bright hover:bg-night-900 transition-all duration-300 flex items-center justify-center group/btn shadow-xl cursor-pointer md:opacity-95 md:scale-100 md:pointer-events-auto ${
              showMobileArrows
                ? 'opacity-90 scale-100 pointer-events-auto'
                : 'opacity-0 scale-90 pointer-events-none'
            }`}
            aria-label="Diapositiva anterior"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 group-hover/btn:-translate-x-0.5 transition-transform" />
          </button>

          <button
            onClick={nextSlide}
            className={`absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-night-950/80 border border-gold-DEFAULT/50 text-gold-light hover:text-gold-bright hover:border-gold-bright hover:bg-night-900 transition-all duration-300 flex items-center justify-center group/btn shadow-xl cursor-pointer md:opacity-95 md:scale-100 md:pointer-events-auto ${
              showMobileArrows
                ? 'opacity-90 scale-100 pointer-events-auto'
                : 'opacity-0 scale-90 pointer-events-none'
            }`}
            aria-label="Siguiente diapositiva"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 group-hover/btn:translate-x-0.5 transition-transform" />
          </button>

          {/* Indicadores / Paginadores Dorados Minimalistas */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2.5 z-20">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentIndex === idx
                    ? 'w-8 bg-gold-metallic shadow-gold-sm'
                    : 'w-2 bg-night-600/70 hover:bg-gold-DEFAULT/40'
                }`}
                aria-label={`Ir a la diapositiva ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default HeroCarousel;
