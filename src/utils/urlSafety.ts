/**
 * Validates and sanitizes navigation links, button URLs, and media sources
 * so unsafe schemes such as javascript: or vbscript: cannot execute.
 */
export function sanitizeSafeUrl(raw: string | undefined | null, fallback = '/'): string {
  const value = String(raw ?? '').trim();
  if (!value) return fallback;

  if (value.startsWith('/') && !value.startsWith('//')) {
    return value;
  }
  if (value.startsWith('#')) {
    return value;
  }

  try {
    const parsed = new URL(value);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:' ||
      parsed.protocol === 'tel:'
    ) {
      return value;
    }
  } catch {
    // Allow simple relative page slugs like "menu" -> "/menu"
    if (/^[a-zA-Z0-9/_-]+$/.test(value)) {
      return value.startsWith('/') ? value : `/${value}`;
    }
  }

  return fallback;
}

export function isExternalHttpUrl(url: string): boolean {
  return /^https?:\/\//i.test(url.trim());
}
