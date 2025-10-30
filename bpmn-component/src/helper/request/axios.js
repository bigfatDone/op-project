import axios from 'axios';
import { loginParams, AppCode, SubAppCode, TOKEN } from '@/helper/env';
import { __Error } from '@/helper/show';
import { cacheToken, getToken, removeCacheToken, storage } from '@/helper/token';

axios.interceptors.request.use(
  config => {
    const accessToken = getToken();
    if (accessToken && !storage.getItem(TOKEN)) {
      cacheToken(accessToken);
    }
    // TODO TEST
    if (!accessToken) {
      config.headers = {
        'Oauth2-AccessToken': accessToken || '8ee11ceeffdbcafab342ccf7bd2eeac5s',
        'Content-Type': 'application/json'
      };
    }
    config.headers = Object.assign(config.headers, {
      AppCode,
      SubAppCode
    });
    return config;
  },
  error => error
);

axios.interceptors.response.use(
  response => {
    if (response && ['110001', '110013', '110016'].join(',').indexOf(response.data.code) !== -1) {
      removeCacheToken();
      window.location.href = loginParams;
    } else if (!response.data.code || response.status != '200') {
      console.log(response.status);
      console.log(response.data.code);
      let message =
        response.data.message ||
        response.data.msg ||
        response.data.exception ||
        response.data.errMsg ||
        '未知异常';
      __Error(message);
    }
    return response.data;
  },
  error => error.data
);

export default axios;
