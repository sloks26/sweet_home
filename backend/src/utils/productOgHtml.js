import prisma from '../config/prisma.js';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function toAbsoluteUrl(origin, assetUrl) {
  if (!assetUrl) return `${origin}/og-image.jpg`;
  if (assetUrl.startsWith('http://') || assetUrl.startsWith('https://')) return assetUrl;
  return `${origin}${assetUrl.startsWith('/') ? '' : '/'}${assetUrl}`;
}

/**
 * Inyecta metaetiquetas Open Graph y Twitter dinámicas para /producto/:slug
 * de modo que WhatsApp, Facebook e Instagram muestren foto, nombre y precio del producto.
 */
export async function buildProductOgHtml(baseHtml, slugOrId, origin = 'https://sweethomeandboutiquecr.com') {
  try {
    const cleanKey = String(slugOrId || '').trim();
    if (!cleanKey) return baseHtml;

    const isObjectId = /^[a-f\d]{24}$/i.test(cleanKey);
    const product = await prisma.product.findFirst({
      where: isObjectId
        ? { OR: [{ slug: cleanKey }, { id: cleanKey }], isActive: true }
        : { slug: cleanKey, isActive: true },
      include: {
        category: { select: { name: true, isAdult: true } },
        images: { orderBy: { order: 'asc' }, take: 1 }
      }
    });

    if (!product) return baseHtml;

    const isAdult = Boolean(product.isAdult || product.category?.isAdult);
    const priceFormatted = `₡${Number(product.price || 0).toLocaleString('es-CR')}`;
    const canonicalUrl = `${origin}/producto/${encodeURIComponent(product.slug || product.id)}`;

    const pageTitle = isAdult
      ? 'Bienestar Íntimo (+18) | Sweet Home & Boutique CR'
      : `${product.name} (${priceFormatted}) | Sweet Home & Boutique CR`;

    const rawDesc = isAdult
      ? 'Sección exclusiva para mayores de 18 años con envío 100% discreto en todo Costa Rica.'
      : product.shortDescription ||
        product.description ||
        `${product.name} disponible en Sweet Home & Boutique CR por ${priceFormatted}. Envíos a todo Costa Rica.`;
    const pageDesc = String(rawDesc).replace(/\s+/g, ' ').trim().slice(0, 160);

    const primaryImage = !isAdult && product.images?.[0]?.url
      ? toAbsoluteUrl(origin, product.images[0].url)
      : `${origin}/og-image.jpg`;

    const safeTitle = escapeHtml(pageTitle);
    const safeDesc = escapeHtml(pageDesc);
    const safeUrl = escapeHtml(canonicalUrl);
    const safeImg = escapeHtml(primaryImage);

    return baseHtml
      .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
      .replace(
        /<meta name="description" content="[^"]*"\s*\/?>/i,
        `<meta name="description" content="${safeDesc}" />`
      )
      .replace(
        /<meta property="og:url" content="[^"]*"\s*\/?>/i,
        `<meta property="og:url" content="${safeUrl}" />`
      )
      .replace(
        /<meta property="og:title" content="[^"]*"\s*\/?>/i,
        `<meta property="og:title" content="${safeTitle}" />`
      )
      .replace(
        /<meta property="og:description" content="[^"]*"\s*\/?>/i,
        `<meta property="og:description" content="${safeDesc}" />`
      )
      .replace(
        /<meta property="og:image" content="[^"]*"\s*\/?>/i,
        `<meta property="og:image" content="${safeImg}" />`
      )
      .replace(
        /<meta property="og:image:secure_url" content="[^"]*"\s*\/?>/i,
        `<meta property="og:image:secure_url" content="${safeImg}" />`
      )
      .replace(
        /<meta property="og:image:alt" content="[^"]*"\s*\/?>/i,
        `<meta property="og:image:alt" content="${safeTitle}" />`
      )
      .replace(
        /<meta name="twitter:url" content="[^"]*"\s*\/?>/i,
        `<meta name="twitter:url" content="${safeUrl}" />`
      )
      .replace(
        /<meta name="twitter:title" content="[^"]*"\s*\/?>/i,
        `<meta name="twitter:title" content="${safeTitle}" />`
      )
      .replace(
        /<meta name="twitter:description" content="[^"]*"\s*\/?>/i,
        `<meta name="twitter:description" content="${safeDesc}" />`
      )
      .replace(
        /<meta name="twitter:image" content="[^"]*"\s*\/?>/i,
        `<meta name="twitter:image" content="${safeImg}" />`
      );
  } catch {
    return baseHtml;
  }
}
