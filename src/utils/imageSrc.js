// Утилита: возвращает корректный src для <img>
// - если src пустой -> null
// - если начинается с http -> как есть
// - если начинается с '/' -> как есть
// - иначе добавляет leading slash
export function normalizeImageSrc(src) {
  if (!src) return null;

  const apiBase = (process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:8002').replace(/\/$/, '');

  // data url (base64) - return as is
  if (src.startsWith('data:')) return src;

  // already absolute
  if (/^https?:\/\//i.test(src)) return src;

  // starts with slash -> treat as absolute path on current origin
  if (src.startsWith('/')) {
    // Backend static files are served from the API origin, not the frontend origin.
    if (src.startsWith('/static/')) {
      return `${apiBase}${src}`;
    }
    return `${window.location.origin}${src}`;
  }

  // public folder asset (relative path like images/...)
  try {
    const publicUrl = process.env.PUBLIC_URL || '';
    return `${publicUrl}/${src}`.replace(/([^:]\/)\/+/g, '$1');
  } catch (e) {
    return src;
  }
}

export default normalizeImageSrc;