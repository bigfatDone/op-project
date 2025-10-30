import axios from './axios';

export const __request = () => new Request();

const request = {
  install(_Vue, option) {
    _Vue.prototype.$request = __request;
  }
};

export class Request {
  baseURL = process.env.VUE_APP_GATEWAY_URL;
  timeout = 15000;
  header = {};

  constructor(baseURL='https://apigatewaysit.oppein.com') {
    this.baseURL = baseURL
    return this;
  }

  __request = (method, url, params, data) => {
    return axios.request(url, {
      baseURL: this.getBaseURL(),
      timeout: this.getTimeout(),
      method,
      params,
      data,
      headers: this.getHeader()
    });
  };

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
  setHeader(header) {
    this.header = header;
    return this;
  }
  getHeader() {
    return this.header;
  }
}
export default request;
