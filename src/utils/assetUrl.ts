/**
 * Resolves root-relative public/asset paths against Vite's configured BASE_URL
 * so images and PDFs work both at "/" (AI Studio / Express) and on subpaths
 * like "/TRIDAR/" (GitHub Pages).
 */
export function assetUrl(path: string): string {
  if (!path) return path;
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${normalizedPath}`;
}
