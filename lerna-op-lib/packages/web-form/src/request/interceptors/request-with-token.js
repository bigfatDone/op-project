import { getToken } from '../utils'
export default [
  config => {
    const token = getToken()
    if (token) {
      config.headers['Oauth2-AccessToken'] = token
    }
    return config
  },
  error => Promise.reject(error),
]
