import axios from 'axios'
import responseHandleNewsso from './interceptors/response-handle-newsso'
import handleSetAppCode from './interceptors/set-app-code'
import requestWithToken from './interceptors/request-with-token'
import retryWhenTimeout from './interceptors/retry-when-timeout'
axios.defaults.timeout = 1000 * 60 * 2
axios.defaults.retry = 3
axios.defaults.retryDelay = 500
const Axios = axios.create({
  withCredentials: true,
  'X-Requested-With': 'XMLHttpRequest',
})
// 请求拦截（配置发送请求的信息
Axios.interceptors.request.use(...handleSetAppCode)
Axios.interceptors.request.use(...requestWithToken)
// Axios.interceptors.request.use(...handleRequestCancel);
Axios.interceptors.request.use(
  config => config,
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截（配置请求回来的信息）
Axios.interceptors.response.use(...responseHandleNewsso)
// Axios.interceptors.response.use(...handleResponseCancel);
Axios.interceptors.response.use(...retryWhenTimeout)
axios.interceptors.response.use(
  response => response,
  error => {
    return Promise.reject(error)
  }
)
const AxiosWebApi = axios.create()
AxiosWebApi.interceptors.request.use(...handleSetAppCode)
AxiosWebApi.interceptors.request.use(...requestWithToken)
AxiosWebApi.interceptors.request.use(
  config => config,
  error => {
    return Promise.reject(error)
  }
)
export { Axios, AxiosWebApi }
