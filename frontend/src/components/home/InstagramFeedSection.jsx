import React, { useState } from 'react';
import { Instagram, Mail, CheckCircle2, ArrowRight } from 'lucide-react';
import Button from '../ui/Button';
import LegalConsentCheckboxes from '../ui/LegalConsentCheckboxes';
import { mergeLegalPolicies } from '../../utils/legalDefaults';

export const InstagramFeedSection = ({ storeSettings, legalPolicies, onOpenLegalDoc }) => {
  const [email, setEmail] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [subscribed, setSubscribed] = useState(false);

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

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim()) return;
    if (!acceptedTerms || !acceptedPrivacy) {
      setErrorMsg('Debes aceptar los Términos y la Política de Privacidad para suscribirte.');
      return;
    }

    setSubmitting(true);
    try {
      const legal = mergeLegalPolicies(legalPolicies);
      const res = await fetch('/api/legal/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType: 'NEWSLETTER',
          email: email.trim(),
          acceptedTerms: true,
          acceptedPrivacy: true,
          legalDocsVersion: legal.legalVersion
        })
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setErrorMsg(data.message || 'No se pudo completar tu suscripción.');
        return;
      }
      setSubscribed(true);
      setAcceptedTerms(false);
      setAcceptedPrivacy(false);
    } catch {
      setErrorMsg('Error de conexión al registrar tu suscripción.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-16 space-y-12">
      {/* Feed Instagram */}
      <div className="space-y-6 text-center">
        <div>
          <span className="text-xs font-semibold text-gold-bright uppercase tracking-wider block mb-1">
            Comunidad Sweet Home
          </span>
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

      {/* Caja de Newsletter */}
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-night-900 via-night-800 to-night-900 border border-gold-DEFAULT/30 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-2 text-center md:text-left max-w-lg">
          <div className="inline-flex items-center gap-1.5 text-xs text-gold-bright font-semibold">
            <Mail className="w-4 h-4" />
            <span>Club Exclusivo Sweet Home</span>
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-text-primary">
            Recibe 10% de descuento en tu primer pedido
          </h3>
          <p className="text-xs sm:text-sm text-text-secondary">
            Ingresa tu correo y usa el código{' '}
            <strong className="text-gold-light">BIENVENIDA10</strong> al finalizar tu compra por
            SINPE Móvil o Transferencia.
          </p>
        </div>

        {subscribed ? (
          <div className="p-4 rounded-2xl bg-night-950/80 border border-status-success/40 text-status-success flex items-center gap-3 text-sm">
            <CheckCircle2 className="w-6 h-6 shrink-0" />
            <span>¡Gracias por suscribirte! Ya puedes usar el cupón BIENVENIDA10.</span>
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="flex flex-col w-full md:w-auto max-w-md gap-3">
            {errorMsg && (
              <p className="text-xs text-status-error bg-status-error/10 border border-status-error/30 rounded-xl px-3 py-2">
                {errorMsg}
              </p>
            )}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Escribe tu correo electrónico..."
                required
                className="px-4 py-3 rounded-xl bg-night-950 border border-gold-DEFAULT/30 text-text-primary placeholder:text-text-muted text-sm focus:outline-none focus:border-gold-DEFAULT focus:ring-2 focus:ring-gold-DEFAULT/25 min-w-[240px] flex-1"
              />
              <Button
                type="submit"
                variant="glowGold"
                size="md"
                iconRight={ArrowRight}
                isLoading={submitting}
              >
                Suscribirme
              </Button>
            </div>
            <LegalConsentCheckboxes
              acceptedTerms={acceptedTerms}
              setAcceptedTerms={setAcceptedTerms}
              acceptedPrivacy={acceptedPrivacy}
              setAcceptedPrivacy={setAcceptedPrivacy}
              onOpenLegalDoc={onOpenLegalDoc}
              variant="dark"
              idPrefix="newsletter"
              compact
            />
          </form>
        )}
      </div>
    </section>
  );
};

export default InstagramFeedSection;
