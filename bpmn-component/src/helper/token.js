import { isMiniProgram, TOKEN } from '@/helper/env';
import { getHashObject, getQueryObject } from '@/helper/url';
import { getCookie } from '@/helper/cookieExpand';

export const storage = isMiniProgram() ? window.localStorage : window.sessionStorage;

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
