// Build a browser-safe URL for backend-served media.
// Relative paths keep the app working behind both the Vite dev proxy and the
// production nginx proxy (see frontend/nginx.conf).
const getImageUrl = (path) => {
  if (!path) return '';

  // Already absolute (external CDN, data URI, or full URL from the API).
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:')) {
    return path;
  }

  const clean = path.startsWith('/') ? path : `/${path}`;

  // Already carries a known media root.
  if (/^\/(uploads|images|categories)\//i.test(clean)) {
    return clean;
  }

  // Backend stores product photos as bare filenames under uploads/products.
  return `/uploads/products${clean}`;
};

export default getImageUrl;
