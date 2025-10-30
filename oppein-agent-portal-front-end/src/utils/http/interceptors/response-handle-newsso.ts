import { AxiosResponse } from 'axios'
import { APP_CODE, SUB_APP_CODE } from '@/constant/system'
import { cacheToken, getToken, removeCacheToken } from '@/utils/browser'
import { oauthLogout } from '@/api/login'
import { cancelTokenSource } from './cancel-request'

export default [
  (response: AxiosResponse) => {
    if (response && ['110001', '110013'].join(',').indexOf(response.data.code) !== -1) {
      cancelTokenSource.cancel('cancel all request')
      if (getToken()) {
        oauthLogout().then()
      } else {
        window.location.href = `${
          import.meta.env.VITE_AUTH_URL
        }?AppCode=${APP_CODE}&SubAppCode=${SUB_APP_CODE}&client_redirect_uri=${encodeURIComponent(
          location.href
        )}`
      }
    } else if (response && ['110016'].join(',').indexOf(response.data.code) !== -1) {
      removeCacheToken()
      window.location.href = `${
        import.meta.env.VITE_AUTH_URL
      }?AppCode=${APP_CODE}&SubAppCode=${SUB_APP_CODE}&client_redirect_uri=${encodeURIComponent(
        location.href
      )}`
    } else if (
      response.data.code &&
      (response.data.code === '200' || response.data.code === '100000')
    ) {
      cacheToken()
    }
    return response
  },
  (error: Error) => {
    Promise.reject(error)
  },
]
