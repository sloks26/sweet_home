import React, { useState } from 'react';
import { BarChart3, FileSpreadsheet, Sparkles } from 'lucide-react';
import Button from '../../ui/Button';
import AccountingCylinderChart from './AccountingGlassBar';

export const AccountingChart = ({ charts, onExportExcel }) => {
  const [activePeriod, setActivePeriod] = useState('monthly'); // 'monthly' | 'daily' | 'weekly'
  const [viewMode, setViewMode] = useState('comparative'); // 'comparative' | 'income' | 'expense'
  const [showTrend, setShowTrend] = useState(true);
  const [selectedBar, setSelectedBar] = useState(null);

  const handlePeriodChange = (period) => {
    setActivePeriod(period);
    setSelectedBar(null);
  };

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    setSelectedBar(null);
  };

  const currentData =
    activePeriod === 'daily'
      ? charts?.daily || []
      : activePeriod === 'weekly'
        ? charts?.weekly || []
        : charts?.monthly || [];

  // Encontrar el valor máximo para escalar la altura de las barras
  const rawMax = Math.max(
    ...currentData.map((d) => {
      if (viewMode === 'income') return d.income || 0;
      if (viewMode === 'expense') return d.expense || 0;
      return Math.max(d.income || 0, d.expense || 0);
    }),
    10000 // Escala mínima si no hay datos
  );
  // Redondear tope de escala para eje Y limpio
  const maxVal = Math.ceil(rawMax / 5000) * 5000;

  const formatCompactAmount = (amt) => {
    if (!amt || amt === 0) return '₡0';
    const abs = Math.abs(amt);
    if (abs >= 1000000) {
      return `₡${(amt / 1000000).toFixed(1).replace('.0', '')}M`;
    }
    if (abs >= 1000) {
      return `₡${(amt / 1000).toFixed(amt % 1000 === 0 ? 0 : 1).replace('.0', '')}k`;
    }
    return `₡${amt.toLocaleString('es-CR')}`;
  };

  const periodTotals = currentData.reduce(
    (acc, item) => {
      acc.income += item.income || 0;
      acc.expense += item.expense || 0;
      return acc;
    },
    { income: 0, expense: 0 }
  );
  const periodNet = periodTotals.income - periodTotals.expense;

  const yAxisTicks = [maxVal, Math.round(maxVal * 0.75), Math.round(maxVal * 0.5), Math.round(maxVal * 0.25), 0];

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-b from-[#180C2C]/95 to-[#110720]/95 border border-white/[0.07] border-t-gold-DEFAULT/30 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.55)] space-y-5">
      {/* Encabezado y Filtros */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-gold-DEFAULT/25 to-gold-DEFAULT/5 border border-gold-DEFAULT/35 text-gold-bright shrink-0 shadow-sm mt-0.5">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-lg sm:text-xl font-bold text-text-primary">
              {viewMode === 'income'
                ? 'Gráfica de Ingresos y Ventas (₡)'
                : viewMode === 'expense'
                  ? 'Gráfica de Egresos y Gastos (₡)'
                  : 'Gráfica de Ingresos vs Egresos (₡)'}
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              {viewMode === 'income'
                ? 'Visualiza el crecimiento de ingresos por ventas y abonos en colones.'
                : viewMode === 'expense'
                  ? 'Controla los desembolsos en mercadería, empaques y envíos.'
                  : 'Monitorea el flujo financiero de la boutique comparando ingresos contra egresos.'}
            </p>
          </div>
        </div>

        {/* Acciones: Selector de Vista, Tipo, Período y Excel */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Selector de Modo: Comparativa | Solo Ingresos | Solo Egresos */}
          <div className="flex rounded-xl bg-[#0A0412] p-1 border border-white/[0.07] text-xs shadow-inner">
            <button
              type="button"
              onClick={() => handleViewModeChange('comparative')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                viewMode === 'comparative'
                  ? 'bg-gradient-to-r from-amber-300 to-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-text-secondary hover:text-white'
              }`}
            >
              Comparativa
            </button>
            <button
              type="button"
              onClick={() => handleViewModeChange('income')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                viewMode === 'income'
                  ? 'bg-emerald-500 text-white font-bold shadow-sm'
                  : 'text-text-secondary hover:text-emerald-400'
              }`}
            >
              Solo Ingresos
            </button>
            <button
              type="button"
              onClick={() => handleViewModeChange('expense')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                viewMode === 'expense'
                  ? 'bg-rose-500 text-white font-bold shadow-sm'
                  : 'text-text-secondary hover:text-rose-400'
              }`}
            >
              Solo Egresos
            </button>
          </div>

          {/* Tabs Período: Día, Semana, Mes */}
          <div className="flex rounded-xl bg-[#0A0412] p-1 border border-white/[0.07] text-xs shadow-inner">
            <button
              type="button"
              onClick={() => handlePeriodChange('daily')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                activePeriod === 'daily'
                  ? 'bg-[#21113A] text-gold-bright font-bold shadow-sm border border-gold-DEFAULT/35'
                  : 'text-text-secondary hover:text-white'
              }`}
            >
              Por Día
            </button>
            <button
              type="button"
              onClick={() => handlePeriodChange('weekly')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                activePeriod === 'weekly'
                  ? 'bg-[#21113A] text-gold-bright font-bold shadow-sm border border-gold-DEFAULT/35'
                  : 'text-text-secondary hover:text-white'
              }`}
            >
              Por Semana
            </button>
            <button
              type="button"
              onClick={() => handlePeriodChange('monthly')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                activePeriod === 'monthly'
                  ? 'bg-[#21113A] text-gold-bright font-bold shadow-sm border border-gold-DEFAULT/35'
                  : 'text-text-secondary hover:text-white'
              }`}
            >
              Por Mes
            </button>
          </div>

          {/* Botón Exportar a Excel */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            icon={FileSpreadsheet}
            onClick={onExportExcel}
            className="bg-emerald-500/10 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/20"
          >
            Exportar a Excel
          </Button>
        </div>
      </div>

      {/* Resumen Financiero del Período + Leyenda */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-white/[0.07]">
        <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
          {(viewMode === 'comparative' || viewMode === 'income') && (
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-gradient-to-t from-emerald-600 to-emerald-400 inline-block shadow-[0_0_8px_rgba(52,211,153,0.4)]" />
              <span>Ingresos:</span>
              <strong className="text-emerald-300 tabular-nums">
                ₡{periodTotals.income.toLocaleString('es-CR')}
              </strong>
            </div>
          )}
          {(viewMode === 'comparative' || viewMode === 'expense') && (
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-gradient-to-t from-rose-600 to-rose-400 inline-block shadow-[0_0_8px_rgba(251,113,133,0.4)]" />
              <span>Egresos:</span>
              <strong className="text-rose-300 tabular-nums">
                ₡{periodTotals.expense.toLocaleString('es-CR')}
              </strong>
            </div>
          )}
          <button
            type="button"
            onClick={() => setShowTrend((prev) => !prev)}
            title="Mostrar u ocultar curva de tendencia"
            className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border transition-all cursor-pointer ${
              showTrend
                ? 'bg-amber-400/10 border-amber-400/35 text-amber-300'
                : 'bg-white/[0.03] border-white/10 text-text-muted opacity-60 hover:opacity-100'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full inline-block ${
                showTrend ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.75)]' : 'bg-white/30'
              }`}
            />
            <span>Tendencia</span>
          </button>
          {viewMode === 'comparative' && (
            <div className="flex items-center gap-1.5 text-gold-light">
              <Sparkles className="w-3.5 h-3.5 text-gold-bright" />
              <span>Balance del período:</span>
              <strong
                className={`tabular-nums ${periodNet >= 0 ? 'text-[#FFE08A]' : 'text-rose-400'}`}
              >
                {periodNet >= 0 ? '+' : ''}₡{periodNet.toLocaleString('es-CR')}
              </strong>
            </div>
          )}
        </div>
        <span className="text-[11px] text-text-muted">
          Toca o pasa el cursor sobre cualquier mes para ver el detalle exacto
        </span>
      </div>

      {/* Contenedor de la Gráfica Financiera con Eje Y Real y Etiquetas Claras */}
      <div className="w-full overflow-x-auto pt-2 pb-1">
        <div
          className={`${
            activePeriod === 'monthly' || activePeriod === 'daily'
              ? 'min-w-[600px] lg:min-w-full'
              : 'min-w-full'
          } rounded-2xl bg-[#090312] border border-white/[0.08] p-4 sm:p-6 transition-all`}
        >
          <div className="flex items-start gap-3">
            {/* Eje Y Izquierdo (Alineado exactamente con las 5 líneas horizontales) */}
            <div className="flex flex-col justify-between text-right pr-2 text-[10px] font-semibold text-text-muted tabular-nums select-none w-12 shrink-0 h-[252px] pt-[11px] pb-[1px]">
              {yAxisTicks.map((val, i) => (
                <span key={i} className="leading-none">
                  {formatCompactAmount(val)}
                </span>
              ))}
            </div>

            {/* Área Principal del Gráfico Unificado (Cilindros 3D + Onda Dorada) */}
            <div className="flex-1 min-w-0 flex flex-col">
              <AccountingCylinderChart
                currentData={currentData}
                maxVal={maxVal}
                viewMode={viewMode}
                activePeriod={activePeriod}
                showTrend={showTrend}
                selectedBar={selectedBar}
                onSelectBar={setSelectedBar}
              />

              {/* Fila del Eje X: Grilla exacta sincronizada pixel a pixel con las columnas */}
              <div
                style={{
                  gridTemplateColumns: `repeat(${Math.max(1, currentData.length)}, minmax(0, 1fr))`
                }}
                className="grid pt-3 pb-1 px-0"
              >
                {currentData.map((item, idx) => {
                  const net = (item.income || 0) - (item.expense || 0);
                  const isActive = selectedBar === idx;

                  return (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => setSelectedBar(isActive ? null : idx)}
                      className="min-w-0 flex flex-col items-center text-center tabular-nums cursor-pointer focus:outline-none group/label"
                    >
                      <span
                        className={`block text-xs font-bold capitalize truncate max-w-full transition-colors ${
                          isActive
                            ? 'text-[#FFE08A]'
                            : 'text-text-primary group-hover/label:text-gold-light'
                        }`}
                      >
                        {item.label || item.month}
                      </span>
                      <span
                        className={`inline-block text-[10px] sm:text-[11px] font-extrabold mt-1 px-1.5 py-0.5 rounded max-w-full truncate ${
                          viewMode === 'income'
                            ? (item.income || 0) > 0
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : 'text-text-muted'
                            : viewMode === 'expense'
                              ? (item.expense || 0) > 0
                                ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                                : 'text-text-muted'
                              : net > 0
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                : net < 0
                                  ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                                  : 'text-text-muted'
                        }`}
                      >
                        {viewMode === 'income'
                          ? formatCompactAmount(item.income)
                          : viewMode === 'expense'
                            ? formatCompactAmount(item.expense)
                            : net > 0
                              ? `+${formatCompactAmount(net)}`
                              : net < 0
                                ? `-${formatCompactAmount(Math.abs(net))}`
                                : '₡0'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountingChart;
