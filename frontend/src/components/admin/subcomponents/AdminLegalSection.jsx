import React, { useState, useEffect } from 'react';
import { FileText, ShieldAlert, Check, RotateCcw } from 'lucide-react';
import Button from '../../ui/Button';
import Input from '../../ui/Input';
import { DEFAULT_LEGAL_POLICIES, mergeLegalPolicies } from '../../../utils/legalDefaults';

export const AdminLegalSection = ({ onSaveSuccess }) => {
  const [formState, setFormState] = useState(DEFAULT_LEGAL_POLICIES);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);

  useEffect(() => {
    fetch('/api/content/legal_policies')
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          setFormState(mergeLegalPolicies(res.data));
        }
      })
      .catch(() => {});
  }, []);

  const handleField = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleRestoreDefaults = () => {
    if (!confirm('¿Restaurar los textos legales sugeridos para Costa Rica?')) return;
    setFormState({ ...DEFAULT_LEGAL_POLICIES });
  };

  const handleSaveLegal = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedOk(false);

    const nextStamp = new Date().toISOString().slice(0, 10);
    const nextVersion = `CR-${nextStamp}-${Date.now().toString().slice(-4)}`;
    const payload = {
      ...formState,
      legalVersion: nextVersion,
      updatedAt: nextStamp
    };

    try {
      const res = await fetch('/api/admin/content/legal_policies', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: payload })
      });
      const data = await res.json();
      if (data.success) {
        setFormState(payload);
        setSavedOk(true);
        if (onSaveSuccess) onSaveSuccess(payload);
        setTimeout(() => setSavedOk(false), 4000);
      } else {
        alert(data.message || 'No se pudieron guardar los textos legales');
      }
    } catch {
      alert('Error de conexión al guardar textos legales');
    } finally {
      setSaving(false);
    }
  };

  const textareaCls =
    'w-full bg-night-900 text-text-primary rounded-xl p-3 text-xs border border-gold-DEFAULT/25 focus:outline-none focus:border-gold-DEFAULT leading-relaxed resize-y';

  return (
    <form
      onSubmit={handleSaveLegal}
      className="p-6 rounded-2xl bg-night-800/80 border border-gold-DEFAULT/25 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-night-700/80 pb-3">
        <div>
          <h3 className="font-serif text-lg font-bold text-text-primary flex items-center gap-2">
            <FileText className="w-5 h-5 text-gold-bright" />
            <span>Textos Legales y Aviso +18 (Costa Rica)</span>
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Personaliza Términos, Privacidad (Ley 8968), Reembolsos (Ley 7472), Cookies y el aviso de
            mayoría de edad. Versión activa:{' '}
            <strong className="text-gold-light">{formState.legalVersion}</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={handleRestoreDefaults}
          className="inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-gold-light px-3 py-1.5 rounded-lg border border-night-700 hover:border-gold-DEFAULT/40 transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restaurar plantilla CR</span>
        </button>
      </div>

      {savedOk && (
        <div className="p-3 rounded-xl bg-status-success/15 border border-status-success/40 text-status-success text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>
            ¡Textos legales y aviso +18 actualizados! Nueva versión registrada:{' '}
            {formState.legalVersion}
          </span>
        </div>
      )}

      {/* Aviso +18 Editable */}
      <div className="p-4 rounded-xl bg-night-900/70 border border-gold-DEFAULT/20 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-gold-bright uppercase tracking-wider">
          <ShieldAlert className="w-4 h-4" />
          <span>1. Ventana de Verificación +18 (Bienestar Íntimo)</span>
        </div>
        <Input
          label="Título del Aviso +18"
          value={formState.adultGateTitle}
          onChange={(e) => handleField('adultGateTitle', e.target.value)}
          required
        />
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1">
            Mensaje de Verificación de Edad
          </label>
          <textarea
            rows={3}
            value={formState.adultGateText}
            onChange={(e) => handleField('adultGateText', e.target.value)}
            className={textareaCls}
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1">
            Nota de Privacidad y Empaque Discreto
          </label>
          <textarea
            rows={2}
            value={formState.adultGateNotice}
            onChange={(e) => handleField('adultGateNotice', e.target.value)}
            className={textareaCls}
            required
          />
        </div>
      </div>

      {/* Documentos Legales */}
      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gold-light mb-1">
            2. Términos y Condiciones de Uso y Venta
          </label>
          <textarea
            rows={5}
            value={formState.termsText}
            onChange={(e) => handleField('termsText', e.target.value)}
            className={textareaCls}
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gold-light mb-1">
            3. Política de Privacidad y Datos Personales (Ley N.º 8968 CR)
          </label>
          <textarea
            rows={5}
            value={formState.privacyText}
            onChange={(e) => handleField('privacyText', e.target.value)}
            className={textareaCls}
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gold-light mb-1">
            4. Política de Cambios, Garantías y Reembolsos (Ley N.º 7472 CR)
          </label>
          <textarea
            rows={5}
            value={formState.refundsText}
            onChange={(e) => handleField('refundsText', e.target.value)}
            className={textareaCls}
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gold-light mb-1">
            5. Política de Cookies y Almacenamiento del Navegador
          </label>
          <textarea
            rows={4}
            value={formState.cookiesText}
            onChange={(e) => handleField('cookiesText', e.target.value)}
            className={textareaCls}
            required
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" variant="primary" size="md" isLoading={saving} icon={Check}>
          Guardar Documentos Legales y +18
        </Button>
      </div>
    </form>
  );
};

export default AdminLegalSection;
