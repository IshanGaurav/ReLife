import { API_ORIGIN } from '../api/client';

export const getImageUrl = (url) => {
  if (!url) return 'https://via.placeholder.com/150';

  // Normalize previously stored localhost or legacy prod URLs to the active API origin
  if (url.startsWith('http://localhost:5000')) {
    url = url.replace('http://localhost:5000', API_ORIGIN);
  } else if (import.meta.env.PROD && url.startsWith('https://api.secondlife-api.xyz')) {
    url = url.replace('https://api.secondlife-api.xyz', API_ORIGIN);
  }

  if (url.startsWith(API_ORIGIN)) return url;
  if (url.startsWith('/api/v2/images')) return `${API_ORIGIN}${url}`;
  if (url.startsWith('/api/images')) return `${API_ORIGIN}/api/v2/images${url.replace('/api/images', '')}`;
  return url;
};
