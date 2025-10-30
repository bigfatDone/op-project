import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services/index'
const ajax = (config) => new Ajax(config)

const IMPORT_EXCEL = ajax().post('/dynamicform/func/translateExcel').format('form')

export default {
  importExcel(file) {
    return new Promise((resolve, reject) => {
      request(IMPORT_EXCEL, {
        file: file,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
}
