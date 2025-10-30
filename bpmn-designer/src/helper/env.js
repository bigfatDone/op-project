// ssr support

export const inBrowser = typeof window !== 'undefined';
export const ua = (inBrowser && navigator.userAgent && navigator.userAgent.toLowerCase()) || '';
let ENV; let
  prefix;
try {
  ENV = process.env;
  if (ENV) prefix = 'VUE_APP_';
} catch (_) {
}
try {
  // ENV = import.meta.env
  // if (ENV) prefix = 'VITE_APP_'
} catch (_) {}
const getValue = (key) => ENV[`${prefix}${key}`];
// process env
export const mainUrl = `${getValue('MAIN_URL')}`;
export const gatewayUrl = getValue('GATEWAY_URL');
export const authCenterUrl = getValue('AUTHCENTER_URL');
export const clientId = getValue('CLIENT_ID');
export const clientSecret = getValue('CLIENT_SECRET');
export const appName = getValue('APP_NAME');
export const AppCode = getValue('APP_CODE');
export const SubAppCode = getValue('SUB_APP_CODE');
export const UC_APP_TYPE = getValue('UC_APPTYPE');
export const AUTH_PAGE = getValue('AUTH_PAGE');
export const envType = getValue('ENV');
export const TOKEN = 'Oauth2-AccessToken';

// oss\url
export const coverPic = '?x-oss-process=image/resize,m_lfit,w_600,h_400,limit_0/auto-orient,0/quality,Q_100/format,jpg';
export const videoSnapshot = '?x-oss-process=video/snapshot,t_1000,f_jpg,w_0,h_0,m_fast';
const clientUrl = location.origin;
// TODO 暂时仅仅在本demo调试启用
export const loginParams = `${AUTH_PAGE}?response_type=token&scope=read,write
  &AppCode=${AppCode}
  &SubAppCode=${SubAppCode}
  &client_secret=${clientSecret}
  &client_id=${clientId}
  &state=${clientId}
  &redirect_uri=${
  process.env.NODE_ENV === 'production' ? mainUrl : clientUrl
}&client_redirect_uri=${encodeURIComponent(location.href.replace('http:', 'https:'))}`;
// 枚举
export const DicType = {
  ROOT_market_classify: 'ROOT_market_classify',
  ROOT_brand: 'ROOT_brand',
  ROOT_category: 'ROOT_category',
};

// options
export const booleanOptions = [
  { label: '是', value: true },
  { label: '否', value: false },
];

export const $env = {
  mainUrl,
  gatewayUrl,
  authCenterUrl,
  clientId,
  clientSecret,
  appName,
  AppCode,
  SubAppCode,
  UC_APP_TYPE,
  // oss config
  coverPic,
  videoSnapshot,
  loginParams,
  // client type
  inBrowser,
  ua,
  // enum
  DicType,
  booleanOptions,
  // const
  TOKEN,
  envType,
};

export default {
  install(_Vue) {
    _Vue.prototype.$env = $env;
  },
};

export const isPCWidth = () => {
  const { clientWidth } = document.body;
  return clientWidth > 800;
};

export const isWXWork = function () {
  console.log(ua)
  console.log('ua.indexOf(\'WXWORK\') !== -1', ua.indexOf('wxwork'.toLowerCase()) !== -1)
  console.log('ua.indexOf(\'WXWORK\') !== -1', ua.indexOf('wechatdevtools'.toLowerCase()) !== -1)
  return ua.indexOf('wxwork') !== -1 || ua.indexOf('wechatdevtools'.toLowerCase()) !== -1
}

export const getClientType = () => (isPCWidth() ? 'PC' : 'H5');
