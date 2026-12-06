import React, { useState } from 'react';
import { Star, Send, CheckCircle2, Sparkles, ArrowLeft } from 'lucide-react';
import Button from '../ui/Button';
import LegalConsentCheckboxes from '../ui/LegalConsentCheckboxes';
import { mergeLegalPolicies } from '../../utils/legalDefaults';

export const WriteReviewPage = ({ legalPolicies, onOpenLegalDoc, onBackToHome }) => {
  const [clientName, setClientName] = useState('');
  const [clientLocation, setClientLocation] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!clientName.trim() || !comment.trim()) {
      setErrorMsg('Por favor completa tu nombre y tu comentario.');
      return;
    }

    if (!acceptedTerms || !acceptedPrivacy) {
      setErrorMsg('Debes aceptar los Términos y la Política de Privacidad para enviar tu reseña.');
      return;
    }

    setSubmitting(true);
    try {
      const legal = mergeLegalPolicies(legalPolicies);
      const res = await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: clientName.trim(),
          clientLocation: clientLocation.trim() || 'Costa Rica',
          rating,
          comment: comment.trim(),
          acceptedTerms,
          acceptedPrivacy,
          legalDocsVersion: legal.legalVersion
        })
      });
      const data = await res.json();
      if (data.success) {
        setSubmittedSuccess(true);
        setClientName('');
        setClientLocation('');
        setRating(5);
        setComment('');
        setAcceptedTerms(false);
        setAcceptedPrivacy(false);
      } else {
        setErrorMsg(data.message || 'No se pudo enviar tu reseña.');
      }
    } catch {
      setErrorMsg('Error de conexión al enviar tu reseña.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="min-h-[75vh] max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <div className="text-center space-y-2.5">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-gold-bright uppercase tracking-widest">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Sweet Home &amp; Boutique CR</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-text-primary">
          Cuéntanos tu <span className="text-gold-gradient">Experiencia</span>
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary max-w-lg mx-auto leading-relaxed">
          Tu opinión es muy valiosa para nuestra boutique. Completa este breve formulario y nuestro
          equipo revisará tu reseña para publicarla en la tienda.
        </p>
      </div>

      {submittedSuccess ? (
        <div className="p-8 rounded-3xl bg-night-800/90 border-2 border-emerald-500/40 shadow-2xl text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
          <h2 className="font-serif text-2xl font-bold text-text-primary">
            ¡Muchas gracias por tu reseña!
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary max-w-md mx-auto leading-relaxed">
            Tu comentario fue enviado con éxito y ya llegó a nuestro panel administrativo para ser
            aprobado y publicado.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" size="md" icon={ArrowLeft} onClick={onBackToHome}>
              Ir a la tienda
            </Button>
            <button
              type="button"
              onClick={() => setSubmittedSuccess(false)}
              className="text-xs font-semibold text-gold-light hover:underline cursor-pointer px-3 py-2"
            >
              Escribir otra reseña
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmitReview}
          className="p-6 sm:p-8 rounded-3xl bg-night-800/90 border border-gold-DEFAULT/30 shadow-2xl space-y-5"
        >
          {errorMsg && (
            <div className="p-3 rounded-xl bg-status-error/10 border border-status-error/30 text-status-error text-xs">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gold-light mb-1.5">
                Tu Nombre *
              </label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Ej: María Fernanda"
                className="w-full rounded-xl border border-night-600 bg-night-950 px-3.5 py-2.5 text-xs text-text-primary focus:border-gold-DEFAULT focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gold-light mb-1.5">
                Cantón / Ciudad
              </label>
              <input
                type="text"
                value={clientLocation}
                onChange={(e) => setClientLocation(e.target.value)}
                placeholder="Ej: Heredia, Escazú..."
                className="w-full rounded-xl border border-night-600 bg-night-950 px-3.5 py-2.5 text-xs text-text-primary focus:border-gold-DEFAULT focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gold-light mb-1.5">
              Calificación
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onMouseEnter={() => setHoverRating(num)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(num)}
                  className="p-1 focus:outline-none cursor-pointer"
                  aria-label={`Calificar con ${num} estrellas`}
                >
                  <Star
                    className={`w-7 h-7 transition-colors ${
                      num <= (hoverRating || rating)
                        ? 'fill-current text-gold-bright'
                        : 'text-night-600'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gold-light mb-1.5">
              Tu Comentario *
            </label>
            <textarea
              rows={4}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Cuéntanos qué compraste y cómo fue tu experiencia..."
              className="w-full rounded-xl border border-night-600 bg-night-950 px-3.5 py-2.5 text-xs text-text-primary focus:border-gold-DEFAULT focus:outline-none"
            />
          </div>

          <LegalConsentCheckboxes
            acceptedTerms={acceptedTerms}
            setAcceptedTerms={setAcceptedTerms}
            acceptedPrivacy={acceptedPrivacy}
            setAcceptedPrivacy={setAcceptedPrivacy}
            onOpenLegalDoc={onOpenLegalDoc}
            variant="dark"
            idPrefix="share-review"
            compact
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={onBackToHome}
              className="text-xs font-semibold text-text-muted hover:text-gold-light inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver a la tienda</span>
            </button>
            <Button type="submit" variant="primary" size="md" icon={Send} isLoading={submitting}>
              Enviar Reseña
            </Button>
          </div>
        </form>
      )}
    </section>
  );
};

export default WriteReviewPage;
