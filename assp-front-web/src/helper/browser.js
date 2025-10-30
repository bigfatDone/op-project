export const inBrowser = typeof window !== "undefined";
export const ua = inBrowser && navigator.userAgent.toLowerCase();
export const isAndroid = ua && ua.indexOf("android") > 0;

export const isFirefox = function() {
  return inBrowser && !!window.navigator.userAgent.match(/firefox/i);
};
