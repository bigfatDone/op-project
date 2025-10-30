import axios from 'axios'
import responseHandleNewsso from './interceptors/response-handle-newsso'
import requestWithToken from './interceptors/request-with-token'
import {
  // handleRequestCancel,
  handleResponseCancel,
} from './interceptors/cancel-the-same-request'
import setAppCode from './interceptors/set-app-code'
import retryWhenTimeout from './interceptors/retry-when-timeout'
import CURRENT_ENV_PATH from './baseUrl'

axios.defaults.timeout = 1000 * 60 * 2
axios.defaults.withCredentials = true
axios.defaults.retry = 3
axios.defaults.retryDelay = 500
axios.defaults.headers = {
  'X-Requested-With': 'XMLHttpRequest',
}

const Axios = axios.create({
  baseURL: CURRENT_ENV_PATH.apigateway,
})
// 请求拦截（配置发送请求的信息
Axios.interceptors.request.use(...requestWithToken)
Axios.interceptors.request.use(...setAppCode)
// Axios.interceptors.request.use(...handleRequestCancel);
Axios.interceptors.request.use(
  (config) => {
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截（配置请求回来的信息）
Axios.interceptors.response.use(...responseHandleNewsso)
Axios.interceptors.response.use(...handleResponseCancel)
Axios.interceptors.response.use(...retryWhenTimeout)
Axios.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error)
  }
)
export { Axios }
export default axios
