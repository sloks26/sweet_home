import React, { useEffect, useRef, useState } from 'react';
import {
  CYLINDER_PALETTES,
  computeSmoothTrend,
  drawTrendOverlay,
  drawCylinder
} from './accountingCanvasUtils';

/**
 * Unified High-DPI Canvas 3D Cylinder + Smooth Gold Trend Wave Chart (STAND CRM style)
 * preserving Sweet Home's emerald (income) and rose (expense) colors.
 */
export const AccountingCylinderChart = ({
  currentData,
  maxVal,
  viewMode,
  activePeriod,
  showTrend = true,
  selectedBar,
  onSelectBar
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [containerWidth, setContainerWidth] = useState(640);

  const progressRef = useRef(1);
  const activeIdxRef = useRef(null);
  const animKey = `${activePeriod}-${viewMode}-${currentData.length}-${maxVal}`;
  const lastAnimKeyRef = useRef('');

  const activeIdx = selectedBar !== null ? selectedBar : hoveredIdx;
  activeIdxRef.current = activeIdx;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const updateWidth = () => {
      const nextW = el.clientWidth;
      if (nextW > 0) setContainerWidth(nextW);
    };
    updateWidth();

    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(updateWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const W = Math.max(280, containerWidth);
    const H = 252;
    const padTop = 16;
    const padBottom = 6;
    const botY = H - padBottom;
    const plotHeight = botY - padTop;
    const n = currentData.length;

    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const seriesForTrend = currentData.map((d) =>
      viewMode === 'expense' ? d.expense || 0 : d.income || 0
    );
    const smoothedTrend = computeSmoothTrend(seriesForTrend);
    const slotWidth = n ? W / n : W;
    const trendPoints = smoothedTrend.map((val, idx) => ({
      x: (idx + 0.5) * slotWidth,
      y: val > 0 ? botY - (val / maxVal) * plotHeight : botY
    }));

    const renderFrame = (progress) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // 4 líneas horizontales sutiles + base inferior
      ctx.save();
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const y = Math.round(padTop + (i / 4) * plotHeight) + 0.5;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
      ctx.beginPath();
      ctx.moveTo(0, Math.round(botY) + 0.5);
      ctx.lineTo(W, Math.round(botY) + 0.5);
      ctx.stroke();
      ctx.restore();

      if (!n) return;

      const singleBarW = Math.max(12, Math.min(slotWidth * 0.48, 30));
      const pairBarW = Math.max(8, Math.min(slotWidth * 0.30, 20));
      const pairGap = Math.max(3, Math.min(slotWidth * 0.08, 6));
      const highlighted = activeIdxRef.current;

      // 1. Cilindros 3D (detrás de la onda de tendencia)
      currentData.forEach((item, idx) => {
        const inc = item.income || 0;
        const exp = item.expense || 0;
        const cx = (idx + 0.5) * slotWidth;
        const isHighlighted = highlighted === idx;

        if (isHighlighted) {
          ctx.save();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
          const padCol = Math.min(4, slotWidth * 0.08);
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(idx * slotWidth + padCol, padTop - 4, slotWidth - padCol * 2, botY - padTop + 4, 10);
          } else {
            ctx.rect(idx * slotWidth + padCol, padTop - 4, slotWidth - padCol * 2, botY - padTop + 4);
          }
          ctx.fill();
          ctx.restore();
        }

        const showIncome = (viewMode === 'comparative' || viewMode === 'income') && inc > 0;
        const showExpense = (viewMode === 'comparative' || viewMode === 'expense') && exp > 0;

        if (showIncome && showExpense) {
          const offset = (pairBarW + pairGap) / 2;
          const incTargetY = botY - Math.max(10, (inc / maxVal) * plotHeight);
          const expTargetY = botY - Math.max(10, (exp / maxVal) * plotHeight);

          drawCylinder(ctx, {
            x: cx - offset,
            w: pairBarW,
            botY,
            barY: botY - (botY - incTargetY) * progress,
            palette: CYLINDER_PALETTES.income,
            isHighlighted
          });
          drawCylinder(ctx, {
            x: cx + offset,
            w: pairBarW,
            botY,
            barY: botY - (botY - expTargetY) * progress,
            palette: CYLINDER_PALETTES.expense,
            isHighlighted
          });
        } else if (showIncome) {
          const incTargetY = botY - Math.max(10, (inc / maxVal) * plotHeight);
          drawCylinder(ctx, {
            x: cx,
            w: singleBarW,
            botY,
            barY: botY - (botY - incTargetY) * progress,
            palette: CYLINDER_PALETTES.income,
            isHighlighted
          });
        } else if (showExpense) {
          const expTargetY = botY - Math.max(10, (exp / maxVal) * plotHeight);
          drawCylinder(ctx, {
            x: cx,
            w: singleBarW,
            botY,
            barY: botY - (botY - expTargetY) * progress,
            palette: CYLINDER_PALETTES.expense,
            isHighlighted
          });
        }
      });

      // 2. Onda de tendencia dorada suavizada frente a los cilindros
      if (showTrend && seriesForTrend.some((v) => v > 0)) {
        drawTrendOverlay(ctx, {
          points: trendPoints,
          padTop,
          botY,
          progress,
          highlighted
        });
      }
    };

    let rafId = null;
    const shouldAnimate = lastAnimKeyRef.current !== animKey;
    lastAnimKeyRef.current = animKey;

    if (!shouldAnimate && progressRef.current >= 1) {
      renderFrame(1);
      return undefined;
    }

    progressRef.current = 0;
    const duration = 600;
    const startTime = performance.now();

    const tick = (now) => {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      progressRef.current = eased;
      renderFrame(eased);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        progressRef.current = 1;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [currentData, maxVal, viewMode, animKey, showTrend, containerWidth, hoveredIdx, selectedBar]);

  const getIndexFromPointer = (clientX) => {
    const el = containerRef.current;
    if (!el || !currentData.length) return null;
    const rect = el.getBoundingClientRect();
    const relX = clientX - rect.left;
    if (relX < 0 || relX > rect.width) return null;
    const idx = Math.floor((relX / rect.width) * currentData.length);
    return Math.max(0, Math.min(currentData.length - 1, idx));
  };

  const handleMouseMove = (e) => {
    const idx = getIndexFromPointer(e.clientX);
    if (idx !== hoveredIdx) setHoveredIdx(idx);
  };

  const handleMouseLeave = () => {
    setHoveredIdx(null);
  };

  const handleClick = (e) => {
    const idx = getIndexFromPointer(e.clientX);
    if (idx === null) return;
    onSelectBar(selectedBar === idx ? null : idx);
  };

  const activeItem = activeIdx !== null ? currentData[activeIdx] : null;
  const activeInc = activeItem?.income || 0;
  const activeExp = activeItem?.expense || 0;
  const activeNet = activeInc - activeExp;
  const pctLeft =
    activeIdx !== null && currentData.length
      ? ((activeIdx + 0.5) / currentData.length) * 100
      : 50;

  const tooltipAlignStyle =
    pctLeft < 16
      ? { left: '8px', transform: 'translateX(0)' }
      : pctLeft > 84
        ? { right: '8px', transform: 'translateX(0)' }
        : { left: `${pctLeft}%`, transform: 'translateX(-50%)' };

  const highestVal =
    viewMode === 'income'
      ? activeInc
      : viewMode === 'expense'
        ? activeExp
        : Math.max(activeInc, activeExp);
  const barTopPx =
    activeItem && highestVal > 0 ? Math.max(14, 246 - Math.max(10, (highestVal / maxVal) * 230) - 88) : 20;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      className="relative w-full h-[252px] cursor-pointer select-none"
    >
      <canvas ref={canvasRef} className="block w-full h-[252px]" />

      {activeItem && (
        <div
          style={{
            ...tooltipAlignStyle,
            top: `${Math.min(130, Math.max(10, barTopPx))}px`,
            backgroundColor: '#0D051A'
          }}
          className="pointer-events-none absolute z-40 px-3.5 py-2.5 rounded-xl border border-gold-DEFAULT/65 shadow-[0_12px_30px_rgba(0,0,0,0.92)] text-[11px] whitespace-nowrap tabular-nums transition-all duration-150"
        >
          <p className="font-bold text-[#FFE08A] border-b border-white/10 pb-1 mb-1.5 text-xs">
            {activeItem.label || activeItem.month}
          </p>
          {(viewMode === 'comparative' || viewMode === 'income') && (
            <p className="text-emerald-300 font-semibold flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-emerald-400 inline-block" />
                Ingresos:
              </span>
              <span className="font-bold">₡{activeInc.toLocaleString('es-CR')}</span>
            </p>
          )}
          {(viewMode === 'comparative' || viewMode === 'expense') && (
            <p className="text-rose-300 font-semibold flex items-center justify-between gap-4 mt-0.5">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-rose-400 inline-block" />
                Egresos:
              </span>
              <span className="font-bold">₡{activeExp.toLocaleString('es-CR')}</span>
            </p>
          )}
          {viewMode === 'comparative' && (
            <p
              className={`pt-1 mt-1 border-t border-white/10 flex items-center justify-between gap-4 font-extrabold ${
                activeNet >= 0 ? 'text-[#FFE08A]' : 'text-rose-400'
              }`}
            >
              <span>Neto:</span>
              <span>₡{activeNet.toLocaleString('es-CR')}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default AccountingCylinderChart;
