import { TOKEN } from './env';
import { getHashObject, getQueryObject } from './url';
import { getCookie } from './cookieExpand';

export const storage = window.sessionStorage;

export function cacheToken(token) {
  if (token) {
    storage.setItem(TOKEN, token);
  }
  const _token = token || getHashObject()[TOKEN] || getQueryObject().token || getCookie(TOKEN);
  if (!storage.getItem(TOKEN) && _token) {
    storage.setItem(TOKEN, _token);
  }
}

export function getToken() {
  return (
    getHashObject()[TOKEN] || getQueryObject().token || storage.getItem(TOKEN) || getCookie(TOKEN)
  );
}

export function removeCacheToken() {
  storage.removeItem(TOKEN);
}
