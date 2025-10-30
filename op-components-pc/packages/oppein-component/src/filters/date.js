import dayjs from 'dayjs'
import Vue from 'vue'
/**
 * 格式化时间格式
 * @param {*} dataStr 时间字符串
 * @param {*} pattern 匹配正则
 * @returns
 */
const dataFilter = (dataStr, pattern = 'YYYY-MM-DD HH:mm:ss') => {
  if (dataStr) {
    return dayjs(Number(dataStr)).format(pattern)
  } else {
    return ''
  }
}
Vue.filter('dateFormat', dataFilter)
export { dataFilter }
