// ssr support
export const inBrowser = typeof window !== 'undefined';
export const ua = (inBrowser && navigator.userAgent && navigator.userAgent.toLowerCase()) || '';
const regWeiXin = ua.match(/micromessenger/i);
const regWxWork = ua.match(/wxwork/i);
const regH5plus = ua.match(/html5plus/i);
// const regMiniprogram = ua.match(/miniprogram/i)
export const iswxwork = () => {
  return regWeiXin && regWeiXin[0] === 'micromessenger' && regWxWork && regWxWork[0] === 'wxwork';
};
export const isWx = () => {
  return regWxWork != null && regWeiXin[0] === 'micromessenger';
};

export const isH5plus = () => {
  return regH5plus && regH5plus[0] === 'html5plus';
};

export const isMiniProgram = () => {
  return window.__wxjs_environment === 'miniprogram';
};
// process env
export const mainUrl = process.env.VUE_APP_MAIN_URL;
export const gatewayUrl = process.env.VUE_APP_GATEWAY_UR;
export const uCenterUrl = process.env.VUE_APP_UCENTER_URL;
export const eipDomainUrl = process.env.VUE_APP_EIP_DOMAIN_URL;
export const authCenterUrl = process.env.VUE_APP_AUTHCENTER_URL;
export const clientId = process.env.VUE_APP_CLIENT_ID;
export const clientSecret = process.env.VUE_APP_CLIENT_SECRET;
export const appName = process.env.VUE_APP_APP_NAME;
export const AppCode = process.env.VUE_APP_APP_CODE;
export const SubAppCode = process.env.VUE_APP_SUB_APP_CODE;
export const UC_APP_TYPE = process.env.VUE_APP_UC_APPTYPE;
export const envType = process.env.VUE_APP_ENV;
export const TOKEN = 'Oauth2-AccessToken';

// oss\url
export const coverPic =
  '?x-oss-process=image/resize,m_lfit,w_600,h_400,limit_0/auto-orient,0/quality,Q_100/format,jpg';
export const videoSnapshot = '?x-oss-process=video/snapshot,t_1000,f_jpg,w_0,h_0,m_fast';
const clientUrl = location.origin;
export const loginParams = `${authCenterUrl}/oauth/authorize?response_type=token&scope=read,write
  &AppCode=${AppCode}
  &SubAppCode=${SubAppCode}
  &client_secret=${clientSecret}
  &client_id=${clientId}
  &redirect_uri=${
    process.env.NODE_ENV === 'production' ? mainUrl : clientUrl
  }/workflow&client_redirect_uri=${encodeURIComponent(location.href.replace(`http:`, `https:`))}`;
// 枚举
export const DicType = {
  ROOT_market_classify: 'ROOT_market_classify',
  ROOT_brand: 'ROOT_brand',
  ROOT_category: 'ROOT_category'
};

// options
export const booleanOptions = [
  { label: '是', value: true },
  { label: '否', value: false }
];

export const $env = {
  mainUrl,
  gatewayUrl,
  uCenterUrl,
  eipDomainUrl,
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
  isWx: isWx(),
  isWxWork: iswxwork(),
  isH5plus: isH5plus(),
  isMiniProgram: isMiniProgram(),
  // enum
  DicType,
  booleanOptions,
  // const
  TOKEN,
  envType
};

export default {
  install(_Vue) {
    _Vue.prototype.$env = $env;
  }
};
