const NORMALIZED_BASE = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

export function withBaseUrl(path: string): string {
  if (!path) return path;
  if (/^(https?:|data:|blob:|\/\/)/i.test(path)) {
    return path;
  }
  if (NORMALIZED_BASE !== '/' && path.startsWith(NORMALIZED_BASE)) {
    return path;
  }
  const cleanPath = path.replace(/^\/+/, '');
  return `${NORMALIZED_BASE}${cleanPath}`;
}
