export const CYLINDER_PALETTES = {
  income: {
    h0: '#34d399',
    h28: '#10b981',
    h68: '#059669',
    h100: '#064e3b',
    cap0: '#d1fae5',
    cap45: '#6ee7b7',
    cap100: '#10b981',
    shadow: 'rgba(16, 185, 129, 0.36)'
  },
  expense: {
    h0: '#fb7185',
    h28: '#f43f5e',
    h68: '#e11d48',
    h100: '#881337',
    cap0: '#ffe4e6',
    cap45: '#fda4af',
    cap100: '#f43f5e',
    shadow: 'rgba(244, 63, 94, 0.36)'
  }
};

/**
 * Computes a smoothed foreground trend curve (~82% scale) matching STAND CRM
 * so the golden wave glides cleanly in front of the 3D cylinders.
 */
export function computeSmoothTrend(values) {
  const n = values.length;
  if (!n) return [];
  const weights = [0.16, 0.38, 0.62, 0.38, 0.16];

  return values.map((_, i) => {
    let sum = 0;
    let wSum = 0;
    for (let k = -2; k <= 2; k++) {
      const idx = i + k;
      if (idx >= 0 && idx < n) {
        const w = weights[k + 2];
        sum += (values[idx] || 0) * w;
        wSum += w;
      }
    }
    return Math.round((wSum ? sum / wSum : 0) * 0.82);
  });
}

function buildTrendSegments(ctx, points, padTop, botY) {
  if (!points.length) return;
  const clampY = (y) => Math.max(padTop, Math.min(botY, y));
  const tension = 0.22;

  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : points.length - 1];

    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const flatAtZero = p1.y >= botY - 0.5 || p2.y >= botY - 0.5;
    const cp1y = flatAtZero ? p1.y : clampY(p1.y + (p2.y - p0.y) * tension);
    const cp2y = flatAtZero ? p2.y : clampY(p2.y - (p3.y - p1.y) * tension);

    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
  }
}

/**
 * Draws the foreground glowing gold trend area and smooth curve in front of cylinders.
 */
export function drawTrendOverlay(ctx, { points, padTop, botY, progress, highlighted }) {
  if (points.length < 2) return;

  const animatedPts = points.map((p) => ({
    x: p.x,
    y: botY - (botY - p.y) * progress
  }));

  // 1. Área translúcida dorada debajo de la onda
  const waveFill = ctx.createLinearGradient(0, padTop, 0, botY);
  waveFill.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
  waveFill.addColorStop(0.68, 'rgba(245, 158, 11, 0.06)');
  waveFill.addColorStop(1, 'rgba(9, 3, 18, 0.0)');

  ctx.save();
  ctx.beginPath();
  buildTrendSegments(ctx, animatedPts, padTop, botY);
  ctx.lineTo(animatedPts[animatedPts.length - 1].x, botY);
  ctx.lineTo(animatedPts[0].x, botY);
  ctx.closePath();
  ctx.fillStyle = waveFill;
  ctx.fill();
  ctx.restore();

  // 2. Línea suavizada luminosa por delante de los cilindros
  ctx.save();
  ctx.beginPath();
  buildTrendSegments(ctx, animatedPts, padTop, botY);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(251, 191, 36, 0.45)';
  ctx.shadowBlur = 10;
  ctx.stroke();
  ctx.restore();

  // 3. Punto indicador dorado sobre la columna activa/hovered
  if (highlighted !== null && animatedPts[highlighted]) {
    const pt = animatedPts[highlighted];
    ctx.save();
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#fbbf24';
    ctx.shadowColor = 'rgba(251, 191, 36, 0.85)';
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#090312';
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Draws a single 3D cylinder matching STAND CRM geometry:
 * curved base perspective, left-to-right directional shading, dark floor fade,
 * and an illuminated elliptical top cap.
 */
export function drawCylinder(ctx, { x, w, botY, barY, palette, isHighlighted }) {
  const rx = w / 2;
  const ry = Math.max(4, Math.min(6.5, rx * 0.36));
  const topY = Math.min(barY + ry * 0.6, botY - 2);
  const h = botY - topY;
  if (h <= 1.5) return;

  const traceBody = () => {
    ctx.beginPath();
    ctx.moveTo(x - rx, topY);
    ctx.lineTo(x - rx, botY - ry * 0.65);
    ctx.quadraticCurveTo(x - rx, botY, x, botY);
    ctx.quadraticCurveTo(x + rx, botY, x + rx, botY - ry * 0.65);
    ctx.lineTo(x + rx, topY);
    ctx.closePath();
  };

  // 1. Cuerpo del cilindro con luz lateral 3D + resplandor sutil del tono
  ctx.save();
  ctx.shadowColor = palette.shadow;
  ctx.shadowBlur = isHighlighted ? 22 : 16;
  ctx.shadowOffsetY = 4;

  traceBody();
  const hGrad = ctx.createLinearGradient(x - rx, 0, x + rx, 0);
  hGrad.addColorStop(0, palette.h0);
  hGrad.addColorStop(0.28, palette.h28);
  hGrad.addColorStop(0.68, palette.h68);
  hGrad.addColorStop(1, palette.h100);
  ctx.fillStyle = hGrad;
  ctx.fill();
  ctx.restore();

  // 2. Desvanecimiento inferior hacia el piso oscuro de la gráfica
  traceBody();
  const vGrad = ctx.createLinearGradient(0, topY, 0, botY);
  vGrad.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
  vGrad.addColorStop(0.62, 'rgba(0, 0, 0, 0)');
  vGrad.addColorStop(1, 'rgba(9, 3, 18, 0.56)');
  ctx.fillStyle = vGrad;
  ctx.fill();

  // 3. Tapa elíptica superior 3D iluminada
  ctx.beginPath();
  ctx.ellipse(x, topY, rx, ry, 0, 0, Math.PI * 2);
  const capGrad = ctx.createLinearGradient(x - rx, topY - ry, x + rx, topY + ry);
  capGrad.addColorStop(0, palette.cap0);
  capGrad.addColorStop(0.45, palette.cap45);
  capGrad.addColorStop(1, palette.cap100);
  ctx.fillStyle = capGrad;
  ctx.fill();
}
