import { getCookie } from '@/helper/cookieExpand'
export default [
  (config) => {
    const token = getCookie('Oauth2-AccessToken')
    if (token) {
      config.headers['Oauth2-AccessToken'] = token
    }
    return config
  },
  (error) => Promise.reject(error)
]
