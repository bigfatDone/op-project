import {__GET} from "../service/request";
import queryString from "query-string";

export function checkWorkTime() {
  return __GET(`/assp-portal-eureka/assp/workTimeAdjustConf/v1/workDay?timestamp=${new Date().valueOf()}`)
    .then(res => res.data)
    .catch(() => true) // TODO 接口异常认为是工作日, 不展示提示
}

export function parseUrl(url) {
  const _URLSearchParams = url.split("?")[1];
  return  queryString.parse(_URLSearchParams);
}
