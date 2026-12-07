export const NEW_BADGE_MAX_DAYS = 15;
const NEW_BADGE_WINDOW_MS = NEW_BADGE_MAX_DAYS * 24 * 60 * 60 * 1000;

/**
 * Muestra la etiqueta "Nuevo" solo si está activa y no han pasado más de 15 días desde createdAt.
 */
export function isProductNewBadgeActive(product) {
  if (!product?.isNew) return false;
  if (!product?.createdAt) return true;
  const createdMs = new Date(product.createdAt).getTime();
  if (!Number.isFinite(createdMs)) return true;
  return Date.now() - createdMs <= NEW_BADGE_WINDOW_MS;
}
