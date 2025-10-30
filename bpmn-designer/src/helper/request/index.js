import axios from 'axios';
import {
  cacheToken, getToken, removeCacheToken, storage,
} from '../token';
import {$env, AppCode, SubAppCode, TOKEN} from '../env';

export const __request = (baseURL=$env.gatewayUrl, token = getToken(), appCode, SubAppCode) => new Request(baseURL, token, appCode, SubAppCode);

const request = {
  install(_Vue, option) {
    _Vue.prototype.$request = __request;
  },
};
window.bpmnAxios = null;

export class Request {
  baseURL = 'https://apigatewaysit.oppein.com';

  timeout = 30000;

  interceptorRequestConfig = null;

  interceptorResponseConfig = null;

  header = {
    'Content-Type': 'application/json',
  };

  constructor(baseURL = '', token = '', appCode=AppCode, subAppCode=SubAppCode, interceptorRequestConfig = null, interceptorResponseConfig = null) {
    if (!window.bpmnAxios) this.initAxios(axios);

    this.interceptorRequestConfig = interceptorRequestConfig || null;
    this.interceptorResponseConfig = interceptorResponseConfig || null;
    this.appCode = appCode || null;
    this.subAppCode = subAppCode || null;

    if (baseURL) this.baseURL = baseURL;

    if (token) this.setHeader({ 'Oauth2-AccessToken': token || getToken() });
    return this;
  }

  initAxios() {
    if (!window.bpmnAxios) {
      window.bpmnAxios = axios;
      window.bpmnAxios.interceptors.request.use(
        (config) => {
          const accessToken = getToken();
          if (accessToken && !storage.getItem(TOKEN)) {
            cacheToken(accessToken);
          }
          // TODO TEST
          if (accessToken) {
            config.headers = {
              'Oauth2-AccessToken': accessToken,
              'Content-Type': 'application/json',
            };
          }
          config.headers = Object.assign({
            AppCode: this.appCode,
            SubAppCode: this.subAppCode
          }, config.headers);
          if (this.interceptorRequestConfig && typeof this.interceptorRequestConfig === 'function') {
            config = this.interceptorRequestConfig(config);
          }
          return config;
        },
        (error) => error,
      );
      window.bpmnAxios.interceptors.response.use(
        (response) => {
          if (this.interceptorRequestConfig && typeof this.interceptorRequestConfig === 'function') {
            response = this.interceptorResponseConfig(response);
          }
          if (response && ['110001', '110013', '110016'].join(',').indexOf(response.data.code) !== -1) {
            removeCacheToken();
            // window.location.href = loginParams;
            throw Error('token失效了！！！！');
          } else if (response.data.code != '100000' || response.status != '200') {
            // console.log(response.status);
            // console.log(response.data);
            const message = response.data.message
                  || response.data.msg
                  || response.data.exception
                  || response.data.errMsg
                  || '未知异常';
              // __Error(message);
          }
          return response.data;
        },
        (error) => {
          if (!error.data) error.data = {}
          error.data.status = false;
          return error.data;
        },
      );
    }
  }

  __request = (method, url, params, data) => window.bpmnAxios.request(url, {
    baseURL: this.getBaseURL(),
    timeout: this.getTimeout(),
    method,
    params,
    data,
    headers: this.getHeader(),
  });

  get(url, params, data) {
    return this.__request('get', url, params, data);
  }

  post(url, data, params) {
    return this.__request('POST', url, params, data);
  }

  put(url, data, params) {
    return this.__request('PUT', url, params, data);
  }

  delete(url, data, params) {
    return this.__request('DELETE', url, params, data);
  }

  setBaseURL(baseURL) {
    this.baseURL = baseURL;
    return this;
  }

  getBaseURL() {
    return this.baseURL;
  }

  setTimeout(timeout) {
    this.timeout = timeout;
    return this;
  }

  getTimeout() {
    return this.timeout;
  }

  setHeader(header = {}) {
    this.header = Object.assign(this.header || {}, header);
    return this;
  }

  getHeader() {
    return this.header;
  }
}
