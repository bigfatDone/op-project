import { getToken, cacheToken } from '../utils'
export default [
  (config) => {
    const token = getToken()
    if (token && !sessionStorage.getItem('Oauth2-AccessToken')) {
      cacheToken(token)
    }
    if (token) {
      config.headers['Oauth2-AccessToken'] = token
    }
    return config
  },
  (error) => Promise.reject(error),
]
