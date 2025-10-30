import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services/index'
const ajax = (config) => new Ajax(config)

const GET_ORDER_LIST = ajax().post('/bsplatform/order/pageCriteriaQuery')
export default {
  getOrderList(params) {
    return new Promise((resolve, reject) => {
      request(GET_ORDER_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
}
