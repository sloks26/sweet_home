export const DEFAULT_LEGAL_VERSION = '2026-12-v1';

/**
 * Extracts originating client IP and truncated User-Agent from Express request
 * for traceable Costa Rica PRODHAB (Ley 8968) / MEIC (Ley 7472) consent logging.
 */
export function extractRequestMeta(req) {
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp =
    (typeof forwarded === 'string' && forwarded.split(',')[0]?.trim()) ||
    req.ip ||
    req.socket?.remoteAddress ||
    'unknown';
  const rawUa = typeof req.get === 'function' ? req.get('user-agent') : req.headers['user-agent'];
  return {
    ipAddress: String(rawIp).slice(0, 64),
    userAgent: String(rawUa || 'unknown').slice(0, 280)
  };
}

/**
 * Resolves the active legal policy version from SiteContent('legal_policies'),
 * falling back cleanly to DEFAULT_LEGAL_VERSION.
 */
export async function getActiveLegalVersion(db) {
  try {
    const doc = await db.siteContent.findUnique({ where: { key: 'legal_policies' } });
    if (doc?.data) {
      const parsed = JSON.parse(doc.data);
      if (parsed?.legalVersion) return String(parsed.legalVersion).slice(0, 40);
    }
  } catch (_) {
    /* ignore invalid JSON and fallback */
  }
  return DEFAULT_LEGAL_VERSION;
}

/**
 * Persists an immutable consent record in consent_logs.
 */
export async function saveConsentLog(
  db,
  {
    eventType,
    subjectEmail = null,
    subjectName = null,
    orderId = null,
    acceptedTerms = false,
    acceptedPrivacy = false,
    acceptedAge18 = false,
    legalDocsVersion = DEFAULT_LEGAL_VERSION,
    ipAddress = null,
    userAgent = null
  }
) {
  return db.consentLog.create({
    data: {
      eventType,
      subjectEmail: subjectEmail ? String(subjectEmail).trim().slice(0, 120) : null,
      subjectName: subjectName ? String(subjectName).trim().slice(0, 120) : null,
      orderId,
      acceptedTerms: Boolean(acceptedTerms),
      acceptedPrivacy: Boolean(acceptedPrivacy),
      acceptedAge18: Boolean(acceptedAge18),
      legalDocsVersion: String(legalDocsVersion || DEFAULT_LEGAL_VERSION).slice(0, 40),
      ipAddress,
      userAgent
    }
  });
}
