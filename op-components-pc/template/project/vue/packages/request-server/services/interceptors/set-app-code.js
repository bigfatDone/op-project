/**
 * 设置appCode
 */
let cacheSubAppCode = ''
export default [
  (config) => {
    let _subAppCode = ''
    if (cacheSubAppCode) {
      _subAppCode = cacheSubAppCode
    } else {
      _subAppCode = cacheSubAppCode = sessionStorage.getItem('__PLUGIN_SUB_APPCODE__')
    }
    if (!config.headers) {
      config.headers = {}
    }
    if (_subAppCode) {
      config.headers['AppCode'] = _subAppCode.slice(0, 4)
      config.headers['SubAppCode'] = _subAppCode
    }
    return config
  },
  (error) => Promise.reject(error)
]
