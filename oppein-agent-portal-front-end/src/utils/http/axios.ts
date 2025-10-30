import axios from 'axios'
import CURRENT_ENV_PATH from './baseUrl'

import requestWithToken from './interceptors/request-with-token'
import responseHandleNewsso from './interceptors/response-handle-newsso'
import requestWidthAppcode from './interceptors/request-width-appcode'
import responseCode from './interceptors/response-code'
import cancelRequest from './interceptors/cancel-request'
// baseURL
const BASE_URL = CURRENT_ENV_PATH.apigateway

const instance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 1000 * 60 * 2,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
  },
})

// @ts-ignore
instance.interceptors.request.use(...cancelRequest)
// @ts-ignore
instance.interceptors.request.use(...requestWithToken)
// @ts-ignore
instance.interceptors.request.use(...requestWidthAppcode)
// @ts-ignore
instance.interceptors.response.use(...responseHandleNewsso)
// @ts-ignore
instance.interceptors.response.use(...responseCode)

export { instance }
