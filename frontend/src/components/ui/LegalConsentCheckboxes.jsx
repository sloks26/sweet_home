import React from 'react';

/**
 * Reusable separate consent checkboxes (Terms+Refunds & Privacy Policy) with direct links
 * to inspect each legal document before submitting forms (Costa Rica Ley 8968 / Ley 7472).
 */
export const LegalConsentCheckboxes = ({
  acceptedTerms,
  setAcceptedTerms,
  acceptedPrivacy,
  setAcceptedPrivacy,
  onOpenLegalDoc,
  variant = 'dark',
  idPrefix = 'consent',
  compact = false
}) => {
  const isLight = variant === 'light';
  const textCls = isLight ? 'text-[#4A3B59]' : 'text-text-secondary';
  const linkCls = isLight
    ? 'text-[#8B5CF6] hover:text-[#6D28D9] font-semibold underline cursor-pointer'
    : 'text-gold-light hover:text-gold-bright font-semibold underline cursor-pointer';
  const boxBg = isLight
    ? 'bg-[#FCF9FB] border-[#E5D4E1]'
    : 'bg-night-900/60 border-night-700/80';

  const openDoc = (e, topic) => {
    e.preventDefault();
    e.stopPropagation();
    if (onOpenLegalDoc) {
      onOpenLegalDoc(topic);
    } else if (typeof window !== 'undefined') {
      window.location.hash = topic;
    }
  };

  return (
    <div
      className={`rounded-2xl border ${boxBg} ${
        compact ? 'p-3 space-y-2 text-[11px]' : 'p-3.5 space-y-2.5 text-xs'
      } text-left`}
    >
      <label
        htmlFor={`${idPrefix}-terms`}
        className={`flex items-start gap-2.5 cursor-pointer leading-snug ${textCls}`}
      >
        <input
          id={`${idPrefix}-terms`}
          type="checkbox"
          required
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          className="mt-0.5 w-4 h-4 rounded border-gold-DEFAULT/50 accent-gold-DEFAULT shrink-0 cursor-pointer"
        />
        <span>
          He leído y acepto los{' '}
          <button type="button" onClick={(e) => openDoc(e, 'terminos')} className={linkCls}>
            Términos y Condiciones
          </button>{' '}
          y la{' '}
          <button type="button" onClick={(e) => openDoc(e, 'reembolsos')} className={linkCls}>
            Política de Reembolsos y Garantías
          </button>
          . *
        </span>
      </label>

      <label
        htmlFor={`${idPrefix}-privacy`}
        className={`flex items-start gap-2.5 cursor-pointer leading-snug ${textCls}`}
      >
        <input
          id={`${idPrefix}-privacy`}
          type="checkbox"
          required
          checked={acceptedPrivacy}
          onChange={(e) => setAcceptedPrivacy(e.target.checked)}
          className="mt-0.5 w-4 h-4 rounded border-gold-DEFAULT/50 accent-gold-DEFAULT shrink-0 cursor-pointer"
        />
        <span>
          Acepto la{' '}
          <button type="button" onClick={(e) => openDoc(e, 'privacidad')} className={linkCls}>
            Política de Privacidad
          </button>{' '}
          y el tratamiento de mis datos (Ley 8968 CR). *
        </span>
      </label>
    </div>
  );
};

export default LegalConsentCheckboxes;
