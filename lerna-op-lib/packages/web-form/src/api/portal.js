import Ajax from '@/request/convertors/ajax-config'
import { request } from '@/request/index'
const ajax = config => new Ajax(config)
const GET_BY_TYPE_KEY_FOR_COMBO = ajax().get(
  '/sys/dataDict/v1/getByTypeKeyForComBo'
)
const GET_OSS_TOKEN = ajax().get('/attachment/attachment/ossToken')
export default {
  //获取阿里云token
  getOssToken(data) {
    return new Promise(resolve => {
      request(GET_OSS_TOKEN, data).then(res => {
        resolve(res)
      })
    })
  },
  //附件下载
  downloadFile(id) {
    document.location.href = `${portal}/system/file/v1/downloadFile?fileId=${id}`
  },
  getByTypeKeyForComBo(dicKey) {
    return new Promise(resolve => {
      request(GET_BY_TYPE_KEY_FOR_COMBO, {
        typeKey: dicKey,
      }).then(res => {
        resolve(res.data)
      })
    })
  },
}
