import { cacheToken, getToken, $env } from '../../helper';
import {isWXWork} from "@/helper/env";
import {storage} from "@/helper/token";
import {__request} from "@/helper/request";
import {Uc} from "@/api";
import store from '@/store'

const { TOKEN, loginParams } = $env;

export default (to, from, next) => {
  // eslint-disable-next-line no-restricted-globals
  const tokenStr = location.hash || location.search;
  const accessToken = storage.getItem(TOKEN);
  if (accessToken) {
    next();
  } else if (!accessToken && (tokenStr.indexOf(TOKEN) !== -1 || tokenStr.indexOf('token') !== -1)) {
    const tokenMap = new Map();
    const tokenArray = tokenStr.substr(2).split('&');
    tokenArray.forEach((str) => {
      const strArr = str.split('=');
      tokenMap.set(strArr[0], strArr[1]);
    });
    const token = to.query[TOKEN] || tokenMap.get(TOKEN) || to.query['token'] || tokenMap.get('token');
    cacheToken(token);
    // 获取用户信息
    __request().get(Uc.getCurrentUser, { platformType: '' }).then( async (resp) => {
      await store.dispatch('updateUserInfo', resp.data)
      await next();
    })
  } else if (!accessToken && (tokenStr.indexOf(TOKEN) == -1 || tokenStr.indexOf('token')  == -1)) {
    if (isWXWork()) {
      next()
    } else {
      window.location.href = loginParams;
    }
  }
};
