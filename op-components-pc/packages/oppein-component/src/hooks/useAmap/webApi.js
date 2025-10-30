import axios from 'axios'
const defaultHeaders = {
  common: {
    Accept: 'application/json, text/plain, */*'
  },
  delete: {},
  get: {},
  head: {},
  post: {
    'Content-Type': 'application/x-www-form-urlencoded'
  },
  put: {
    'Content-Type': 'application/x-www-form-urlencoded'
  },
  patch: {
    'Content-Type': 'application/x-www-form-urlencoded'
  }
}

// 高德地图开发手册
// https://developer.amap.com/api/webservice/gettingstarted

// 电商企业版key
const key = '3c795988673006361073d4899d373583'

const api = {
  // IP定位
  ip: 'https://restapi.amap.com/v3/ip',

  // 地理编码 具体地址 => 地理位置对象
  geo: 'https://restapi.amap.com/v3/geocode/geo',

  // 地理编码 地理位置对象=>具体地址
  regeo: 'https://restapi.amap.com/v3/geocode/regeo',

  // 行政区域查询
  district: 'https://restapi.amap.com/v3/config/district',

  // 搜索POI 2.0
  // 关键字搜索
  keywordsSearch: 'https://restapi.amap.com/v5/place/text',
  // 周边搜索
  aroundSearch: 'https://restapi.amap.com/v5/place/around'
}

// 统一创建
const createFn = (url) => {
  return (params, config = {}) => {
    axios.defaults.headers = defaultHeaders
    return axios
      .get(url, {
        ...config,
        params: {
          ...params,
          key
        }
      })
      .then((rs) => rs.data)
  }
}

const fn = {}

Object.keys(api).forEach((key) => {
  fn[key] = createFn(api[key])
})

export default fn
